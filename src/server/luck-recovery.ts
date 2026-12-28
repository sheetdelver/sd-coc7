import { withInvestigatorWorld } from './investigator-queue';
import { createHash, randomUUID } from 'node:crypto';
import { error, json, type ModuleServerRequest } from '@sheet-delver/sdk/server';
import { evaluateInvestigator } from '../rules/evaluate';
import { luckRecoverySettings, type RecoveryRound, type RecoveryAttempt, type RecoveryView } from '../rules/shared/luck-recovery';
import { checkDice } from './check-dice';

const owner = { minOwnership: 'owner' as const };
const receiptPath = 'flags.sheetdelver.coc7LuckRecovery';
const int = (value: unknown, min: number, max: number): value is number => typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
const object = (value: unknown): Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
const token = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

/** One module process, one world queue. Durable intents fence interrupted steps.
 * Does not coordinate other SheetDelver instances or native Actor edits. */
export class LuckRecoveryService {
    async handle(request: ModuleServerRequest, management = false) {
        if (request.method !== 'POST') return error('validation', 'Recovery requires POST.');
        const body = object(await request.json().catch(() => null));
        if (management && !request.getAccessContext().isGM) return error('permission_denied', 'Only the Keeper can manage recovery rounds.');
        const actions = management ? ['status', 'open', 'close'] : ['status', 'check', 'recover'];
        if (!actions.includes(String(body.action)) || (body.actorId !== undefined && !token(body.actorId))
            || (!management && !token(body.actorId))) return error('validation', 'Invalid recovery action.');
        if (management && body.page !== undefined && !int(body.page, 1, 100000)) return error('validation', 'Invalid investigator page.');
        const world = request.runtime.world?.snapshot();
        if (!world || !world.identity.instanceId || !world.identity.worldId || world.identity.systemId !== 'CoC7') return error('not_ready', 'Recovery world unavailable.');
        if (management && body.action !== 'status' && body.contextRevision !== world.identity.contextRevision) return error('conflict', 'The world context changed. Refresh Keeper tools.');
        const key = 'luck-round-' + hash([world.identity.instanceId, world.identity.worldId]);
        return withInvestigatorWorld(request, () => this.execute(request, body, key, world.identity.contextRevision, management));
    }

    private async execute(request: ModuleServerRequest, body: Record<string, unknown>, key: string, revision: number, management: boolean) {
        const rt = request.runtime;
        const fence = () => rt.world!.assertRevision(revision);
        fence();
        const actorId = body.actorId as string;
        const keeper = request.getAccessContext().isGM;

        const load = async <T>(storeKey: string): Promise<T | null> => {
            const value = await rt.dataStore.get<T>(storeKey);
            if (value === null && await rt.dataStore.has(storeKey)) throw Error('Recovery storage unreadable');
            return value;
        };
        const save = async (storeKey: string, value: unknown) => {
            fence();
            await rt.dataStore.set(storeKey, value);
            if (JSON.stringify(await rt.dataStore.get(storeKey)) !== JSON.stringify(value)) throw Error('Recovery storage not confirmed');
        };
        const globalRound = await load<RecoveryRound>(key);
        const personalKey = actorId ? 'luck-personal-' + hash([key, actorId]) : null;
        const personal = personalKey ? await load<RecoveryRound>(personalKey) : null;
        const validRound = (value: RecoveryRound | null) => !value || token(value.id) && token(value.revision) && typeof value.open === 'boolean';
        if (!validRound(globalRound) || !validRound(personal)
            || personal && personal.parentRevision !== null && !token(personal.parentRevision)) return error('not_ready', 'Recovery round needs administrator inspection.');
        // An individual round overrides the shared round until the Keeper next opens
        // or closes recovery for everyone. Closing it never revives an older grant.
        let round = personal && personal.parentRevision === (globalRound?.revision ?? null) ? personal : globalRound;
        const settings = luckRecoverySettings(rt.world!.snapshot());
        const roundReason = settings.enabled !== true ? settings.enabled === false ? 'Enable Recoverable Luck points in Foundry to open recovery.' : 'Luck recovery settings are unavailable.'
            : settings.pulp !== false ? 'Pulp Luck recovery is not supported here; use Foundry.' : null;
        const page = typeof body.page === 'number' ? body.page : 1;
        const roster = management ? await rt.documents.list('Actor', { filter: { type: 'character' }, sort: 'name', page: page - 1, pageSize: 50 }, owner) : null;
        const actor = actorId ? await rt.documents.get('Actor', actorId, owner) : null;
        const customRecovery = object(object(actor?.system).config).luckRecovery;
        const reason = actorId && (!actor || actor.type !== 'character') ? 'This investigator is unavailable. Choose another investigator.'
            : roundReason ?? (customRecovery !== undefined && customRecovery !== null && (typeof customRecovery !== 'string' || customRecovery.trim() !== '') ? 'This investigator has a custom recovery formula; use Foundry.' : null);
        const baseView = () => ({ enabled: settings.enabled === true, keeper, round, contextRevision: revision,
            ...(roster ? { roundReason, investigators: roster.rows.filter(a => a.type === 'character').map(a => ({ id: String(a.id ?? a._id), name: String(a.name ?? 'Investigator') })), page, total: roster.total } : {}) });
        if (actorId && (!actor || actor.type !== 'character')) {
            if (management && body.action === 'status') { fence(); return json({ ...baseView(), reason, attempt: null }); }
            return error('permission_denied', 'An owned investigator is required.');
        }
        if (management && ['open', 'close'].includes(String(body.action))) {
            if (reason && body.action === 'open') return error('validation', reason);
            if (body.roundRevision !== (round?.revision ?? null)) return error('conflict', 'The recovery round changed.');
            round = { id: body.action === 'open' ? randomUUID() : round?.id ?? randomUUID(), revision: randomUUID(), open: body.action === 'open',
                ...(actorId ? { parentRevision: globalRound?.revision ?? null } : {}) };
            await save(personalKey ?? key, round);
            return json({ ...baseView(), reason, attempt: null });
        }
        if (management && !actorId) { fence(); return json({ ...baseView(), reason, attempt: null }); }
        if (!actor) return error('permission_denied', 'An owned investigator is required.');
        const attemptKey = 'luck-attempt-' + hash([key, actorId]);
        let attempt = await load<RecoveryAttempt>(attemptKey);
        if (attempt && (!token(attempt.id) || !token(attempt.roundId) || !['checking', 'ready', 'recovering', 'applying', 'complete'].includes(attempt.phase)
            || !int(attempt.startingLuck, 0, 99)
            || attempt.check !== undefined && !int(attempt.check, 1, 100)
            || attempt.gain !== undefined && !int(attempt.gain, 1, 10)
            || ['ready','recovering','applying'].includes(attempt.phase) && !(typeof attempt.check === 'number' && attempt.check > attempt.startingLuck)
            || attempt.phase === 'complete' && attempt.roundId !== 'reset' && !int(attempt.check, 1, 100)
            || attempt.gain !== undefined && (!int(attempt.before, 0, 99) || !int(attempt.after, 0, 99) || attempt.after !== Math.min(99, attempt.before + attempt.gain))
            || attempt.phase === 'applying' && (!int(attempt.before, 0, 99) || !int(attempt.after, 0, 99) || !int(attempt.gain, 1, 10)))) return error('not_ready', 'Recovery record needs administrator inspection.');
        if (attempt?.roundId !== round?.id) attempt = null;
        const receipt = object(object(object(actor.flags).sheetdelver).coc7LuckRecovery);
        // Receipt and Luck were one Actor patch. A missing receipt is never permission to replay.
        if (attempt?.phase === 'applying' && receipt.id === attempt.id && receipt.roundId === attempt.roundId && receipt.after === attempt.after && receipt.gain === attempt.gain) attempt = { ...attempt, phase: 'complete' };
        const view = (): RecoveryView => ({ ...baseView(), reason, attempt });
        fence();
        if (body.action === 'status') return json(view());
        if (reason) return error('validation', reason);
        if (body.roundRevision !== (round?.revision ?? null)) return error('conflict', 'The recovery round changed.');
        if (!round?.open) return error('validation', 'The Keeper has not opened a recovery round.');
        if (body.attemptId !== (attempt?.id ?? null)) return error('conflict', 'Recovery progress changed.');
        const luck = evaluateInvestigator(actor).resources.luck.value;
        if (!int(luck, 0, 99)) return error('validation', 'Correct the investigator Luck to 0–99 first.');
        if (!['publicroll','gmroll','selfroll'].includes(String(body.rollMode))) return error('validation', 'Choose a visible recovery roll mode.');
        const sides = body.action === 'check' ? 100 : 10;
        if (body.manual !== undefined && !int(body.manual, 1, sides)) return error('validation', `Enter a result from 1 to ${sides}.`);
        if (body.action === 'check' && attempt) return json(view());
        if (body.action === 'recover' && attempt?.phase !== 'ready') return json(view());
        attempt = body.action === 'check' ? { id: randomUUID(), roundId: round.id, startingLuck: luck, phase: 'checking' }
            : { ...attempt!, phase: 'recovering' };
        await save(attemptKey, attempt); // Persist before any random evaluation.
        fence();
        const rolled = body.manual === undefined ? await rt.rolls.roll(`1d${sides}`, 'Luck recovery', { displayChat: false }) : null;
        if (rolled && !checkDice(rolled, 1, sides)) throw Error('Recovery dice unavailable');
        const total = (rolled?.total ?? body.manual) as number;
        fence();
        const latest = await rt.documents.get('Actor', actorId, owner);
        if (!latest || evaluateInvestigator(latest).resources.luck.value !== luck) return error('conflict', 'Luck changed during recovery. Ask the Keeper to review this attempt.');
        if (body.action === 'check') {
            attempt = { ...attempt, check: total, phase: total > luck ? 'ready' : 'complete' };
            await save(attemptKey, attempt);
        } else {
            attempt = { ...attempt, gain: total, before: luck, after: Math.min(99, luck + total), phase: 'applying' };
            await save(attemptKey, attempt); // Unknown patch outcomes cannot be blindly replayed.
            fence();
            await rt.documents.patch('Actor', actorId, {
                'system.attribs.lck.value': attempt.after,
                [receiptPath]: { id: attempt.id, roundId: attempt.roundId, gain: total, after: attempt.after },
            }, owner);
            attempt = { ...attempt, phase: 'complete' };
            await save(attemptKey, attempt);
        }
        let chatWarning = false;
        try {
            await rt.chat.card({ title: 'Luck recovery', content: '', result: { total, label: sides === 100 ? 'Recovery check' : 'Recovery amount',
                outcome: { label: sides === 100 ? attempt.phase === 'ready' ? 'Roll 1d10 to recover Luck' : 'No Luck recovered'
                    : `Recovered ${attempt.after! - attempt.before!} Luck · ${attempt.after} / 99`, tone: attempt.phase === 'ready' || sides === 10 ? 'success' : 'neutral' } },
                ...(rolled ? { evaluatedRolls: rolled.rolls } : {}) }, { rollMode: body.rollMode as 'publicroll' | 'gmroll' | 'selfroll', speaker: { actor: actorId, alias: String(actor.name ?? 'Investigator') } });
        } catch { chatWarning = true; }
        return json({ ...view(), chatWarning });
    }
}
const service = new LuckRecoveryService();
export const luckRecovery = (request: ModuleServerRequest) => service.handle(request);

export const keeperRecovery = (request: ModuleServerRequest) => service.handle(request, true);
