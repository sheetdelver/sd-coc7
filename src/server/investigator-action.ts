import { withInvestigatorWorld } from './investigator-queue';
import { error, json, type ModuleServerRequest } from '@sheet-delver/sdk/server';
import type { RollResult } from '@sheet-delver/sdk/server';
import { evaluateInvestigator } from '../rules/evaluate';
import { actionState, type InvestigatorAction } from '../rules/shared/actions';
import { nextVital, VITALS, LUCK_MAXIMUM } from '../rules/shared/vitals';
import { applyDamage } from '../rules/shared/conditions';
import { applySanityLoss } from '../rules/shared/sanity';
import { gradeImprovement } from '../rules/shared/development';
import { gradePercentile } from '../rules/shared/checks';
import { checkTarget } from '../rules/shared/targets';
import { weaponMalfunction } from '../rules/shared/weapons';
import { spendLuck } from '../rules/shared/luck';
import { checkDice } from './check-dice';
import { developmentSettings } from '../rules/shared/world-settings';

const owner = { minOwnership: 'owner' as const };
const whole = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;

/** Caller-owned updates; dedicated embedded-item writes preserve siblings. No retries. */
export function investigatorAction(request: ModuleServerRequest) {
    return withInvestigatorWorld(request, () => performInvestigatorAction(request));
}

async function performInvestigatorAction(request: ModuleServerRequest) {
    if (request.method !== 'POST') return error('validation', 'Actions require POST.');
    const body = await request.json<{ actorId?: unknown; expected?: unknown; action?: InvestigatorAction }>().catch(() => ({} as { actorId?: unknown; expected?: unknown; action?: InvestigatorAction }));
    if (!body || typeof body !== 'object' || typeof body.actorId !== 'string' || !body.actorId || !body.action || typeof body.action !== 'object') return error('validation', 'Invalid investigator action.');
    const actorId = body.actorId;
    const actor = await request.runtime.documents.get('Actor', actorId, owner);
    if (!actor) return error('not_found', 'Investigator not found or not owned.');
    if (actor.type !== 'character') return error('validation', 'This action requires an investigator.');
    const model = evaluateInvestigator(actor);
    const baseline = JSON.stringify(actionState(model));
    if (JSON.stringify(body.expected) !== baseline) return error('conflict', 'The investigator changed. Refresh and try again.');
    const action = body.action;
    const world = request.runtime.world?.snapshot();
    const settings = developmentSettings(world);
    if (action.kind === 'develop' && settings.phase !== true) {
        return error('validation', settings.phase === false ? 'The Keeper has not opened the development phase.' : 'Development phase settings are unavailable.');
    }
    if (action.kind === 'mark' && settings.marking !== true && !request.getAccessContext().isGM) {
        return error('permission_denied', settings.marking === false ? 'Skill marking is disabled by the Keeper.' : 'Skill marking settings are unavailable.');
    }
    const updates: Record<string, unknown> = {};
    let itemUpdate: { id: string; updates: Record<string, unknown> } | undefined;
    let message = 'Saved.';
    let adjustedGrade;
    let development: { total: number; gain: number; sanity: number; name: string; rolls: string[] } | undefined;
    const roll = async (formula: string, count: number, sides: number): Promise<RollResult> => {
        const result = await request.runtime.rolls.roll(formula, 'Development', { displayChat: false });
        if (!checkDice(result, count, sides)) throw Error('Recorded development dice unavailable.');
        return result;
    };
    switch (action.kind) {
        case 'vital': {
            const vital = VITALS.find(entry => entry.id === action.key);
            if (!vital || !whole(action.value)) return error('validation', 'Invalid resource value.');
            const pool = action.key === 'luck' ? { value: model.resources.luck, max: { value: LUCK_MAXIMUM } } : model.resources[action.key];
            const value = nextVital(pool.value.value, pool.max.value, action.value);
            if (value === null) return error('validation', 'Resource maximum unavailable.');
            updates[vital.path] = value;
            break;
        }
        case 'condition':
            if (!model.conditions.some(row => row.key === action.key) || typeof action.value !== 'boolean') return error('validation', 'Invalid condition.');
            updates[`system.conditions.${action.key}.value`] = action.value;
            break;
        case 'mark': {
            const skill = model.skills.find(row => row.id === action.key);
            if (!skill?.canImprove || typeof action.value !== 'boolean') return error('validation', 'That skill cannot be marked.');
            itemUpdate = { id: skill.id, updates: { 'system.flags.developement': action.value } };
            break;
        }
        case 'sanity-loss': {
            const san = model.resources.san;
            const result = applySanityLoss(san.value.value, san.dailyLoss.value, san.dailyLimit.value, action.amount);
            if (!result.ok) return error('validation', result.reason);
            updates['system.attribs.san.value'] = result.san;
            updates['system.attribs.san.dailyLoss'] = result.dailyLoss;
            if (result.thresholdReached) updates['system.conditions.indefInsane.value'] = true;
            message = `Lost ${result.applied} Sanity.${result.thresholdReached ? ' Daily insanity threshold reached.' : ''}${result.singleLossCheck ? ' Resolve the single-loss insanity check with the Keeper.' : ''}`;
            break;
        }
        case 'damage': {
            const result = applyDamage(model.resources.hp.value.value, model.resources.hp.max.value, action.amount,
                model.conditions.some(row => row.key === 'criticalWounds' && row.value));
            if (!result.ok) return error('validation', result.reason);
            updates['system.attribs.hp.value'] = result.hp;
            for (const [key, value] of [['criticalWounds', result.majorWound], ['unconscious', result.unconscious], ['dying', result.dying], ['dead', result.dead]] as const) {
                if (value) updates[`system.conditions.${key}.value`] = true;
            }
            message = `Hit points ${result.hp}.${result.dead ? ' Dead.' : result.dying ? ' Dying.' : result.majorWound ? ' Major wound.' : ''}`;
            break;
        }
        case 'luck': {
            if (!['skill', 'characteristic', 'weapon'].includes(action.type) || !['regular', 'hard', 'extreme'].includes(action.difficulty) || action.pushed !== false) return error('validation', 'Luck cannot change this check.');
            if (action.type === 'weapon') {
                const weapon = model.weapons.find(row => row.id === action.key);
                if (weapon && weaponMalfunction(action.roll, weapon.malfunction)) return error('validation', 'Luck cannot change a weapon malfunction.');
            }
            const target = checkTarget(model, action.type, action.key);
            if (!target) return error('validation', 'Check unavailable.');
            const result = spendLuck(gradePercentile(target.value, action.roll, action.difficulty), model.resources.luck.value, true);
            if (!result.ok) return error('validation', result.reason);
            updates['system.attribs.lck.value'] = result.remaining;
            adjustedGrade = result.grade;
            message = result.spent ? `Spent ${result.spent} Luck.` : 'No Luck required.';
            break;
        }
        case 'develop': {
            if (!['publicroll', 'gmroll', 'selfroll'].includes(action.rollMode)) return error('validation', 'Development requires a visible roll result.');
            const skill = model.skills.find(row => row.id === action.key);
            if (!skill?.improvement || !skill.canImprove || skill.total === null || skill.experience === null) return error('validation', 'Mark a skill with a stored experience value before development.');
            const check = await roll('1d100', 1, 100);
            const graded = gradeImprovement(skill.total, check.total);
            if (!graded.ok) return error('validation', graded.reason);
            const gain = graded.improved ? await roll('1d10', 1, 10) : null;
            const mastery = gain && skill.total < 90 && skill.total + gain.total >= 90 ? await roll('2d6', 2, 6) : null;
            if (mastery && model.resources.san.value.value === null) return error('validation', 'Current Sanity is required for a mastery gain. No changes saved.');
            itemUpdate = { id: skill.id, updates: { 'system.flags.developement': false,
                ...(gain ? { 'system.adjustments.experience': skill.experience + gain.total } : {}) } };
            if (mastery) updates['system.attribs.san.value'] = nextVital(model.resources.san.value.value, model.resources.san.max.value, model.resources.san.value.value! + mastery.total);
            development = { total: check.total, gain: gain?.total ?? 0, sanity: mastery?.total ?? 0, name: skill.name,
                rolls: [check, gain, mastery].flatMap(value => value?.rolls ?? []) };
            message = gain ? `${skill.name} gains ${gain.total}.${mastery ? ` Sanity gain ${mastery.total}, limited by maximum.` : ''}` : `${skill.name} does not improve. Mark cleared.`;
            break;
        }
        default: return error('validation', 'Unknown investigator action.');
    }
    // Revalidate after asynchronous rolls. Core also rejects retired contexts and lost ownership.
    const current = await request.runtime.documents.get('Actor', actorId, owner);
    if (!current || JSON.stringify(actionState(evaluateInvestigator(current))) !== baseline) return error('conflict', 'The investigator changed. No changes saved.');
    if ((action.kind === 'develop' || action.kind === 'mark') && world) request.runtime.world!.assertRevision(world.identity.contextRevision);
    let partial = false;
    if (itemUpdate) {
        await request.runtime.documents.items.update({ type: 'Actor', id: actorId }, itemUpdate.id, itemUpdate.updates, owner);
        if (Object.keys(updates).length) {
            // Mastery is a second document write. Never rerun development after its skill commit.
            try {
                const latest = await request.runtime.documents.get('Actor', actorId, owner);
                if (!latest || JSON.stringify(evaluateInvestigator(latest).resources.san) !== JSON.stringify(model.resources.san)) throw Error('Sanity changed');
                await request.runtime.documents.patch('Actor', actorId, updates, owner);
            } catch {
                partial = true;
                message = `${development?.name ?? 'Skill'} development saved. Mastery Sanity gain ${development?.sanity ?? 0} was not confirmed; refresh and check Sanity before correcting it.`;
            }
        }
    } else await request.runtime.documents.patch('Actor', actorId, updates, owner);
    // A failed chat post must not make an already committed development look retryable.
    let chatWarning = false;
    if (development && action.kind === 'develop') {
        try {
            await request.runtime.chat.card({ title: `${development.name} development`, content: '',
                result: { total: development.total, label: 'Development', outcome: { label: message.slice(0, 160), tone: development.gain ? 'success' : 'neutral' } },
                evaluatedRolls: development.rolls,
            }, { rollMode: action.rollMode, speaker: { actor: actorId, alias: String(actor.name ?? 'Investigator') } });
        } catch { chatWarning = true; }
    }
    return json({ ok: true, message, grade: adjustedGrade, chatWarning, partial });
}
