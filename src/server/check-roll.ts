import type { ModuleServerRequest } from '@sheet-delver/sdk/server';
import type { ChatCardResult, RecordedDieAppearance } from '@sheet-delver/sdk';
import { error, json } from '@sheet-delver/sdk/server';
import { evaluateInvestigator } from '../rules/evaluate';
import type { Difficulty, PercentileGrade } from '../rules/model';
import { gradePercentile } from '../rules/shared/checks';
import { gradeImprovement } from '../rules/shared/development';
import { describePool, digitFromFace, netTensDice, pairValue, selectPercentile } from '../rules/shared/percentile-pool';
import { checkTarget } from '../rules/shared/targets';
import { checkDice } from './check-dice';

interface CheckBody {
    actorId?: unknown;
    type?: unknown;
    key?: unknown;
    difficulty?: unknown;
    bonus?: unknown;
    penalty?: unknown;
    manual?: unknown;
    rollMode?: unknown;
}

const MODES = ['publicroll', 'gmroll', 'blindroll', 'selfroll'] as const;
const DIFFICULTIES = ['regular', 'hard', 'extreme'] as const;

function difficultyOf(value: unknown): Difficulty | null {
    return DIFFICULTIES.includes(value as Difficulty) ? value as Difficulty : null;
}

function countOf(value: unknown): number | null {
    if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2) return value;
    if (typeof value === 'string' && /^[012]$/.test(value)) return Number(value);
    return null;
}

/** Roll one shared units die and the tens dice, then keep the CoC7 pair. */
export async function rollCheck(request: ModuleServerRequest) {
    if (request.method !== 'POST') return error('validation', 'Checks require POST.');
    const body = await request.json<CheckBody>().catch(() => ({} as CheckBody));
    if (!body || typeof body !== 'object') return error('validation', 'Invalid check.');
    const actorId = typeof body.actorId === 'string' ? body.actorId : '';
    const type = typeof body.type === 'string' ? body.type : '';
    const key = typeof body.key === 'string' ? body.key : '';
    const rollMode = MODES.includes(body.rollMode as typeof MODES[number]) ? body.rollMode as typeof MODES[number] : null;
    const difficulty = difficultyOf(body.difficulty);
    const bonus = countOf(body.bonus);
    const penalty = countOf(body.penalty);
    if (!actorId || !type || !key || !rollMode || !difficulty || bonus === null || penalty === null) {
        return error('validation', 'The check options are not valid.');
    }
    if (body.manual !== undefined && (typeof body.manual !== 'number' || !Number.isInteger(body.manual)
        || body.manual < 1 || body.manual > 100)) return error('validation', 'A manual percentile must be an integer from 1 to 100.');
    const actor = await request.runtime.documents.get('Actor', actorId);
    if (!actor) return error('not_found', 'Actor not found');
    const rules = evaluateInvestigator(actor);
    const target = checkTarget(rules, type, key);
    if (!target) return error('validation', 'That check is not available.');
    const net = target.upward ? 0 : netTensDice(bonus, penalty);
    let total = typeof body.manual === 'number' ? body.manual : null;
    let recorded: string[] | undefined;
    let diceAppearance: RecordedDieAppearance[] | undefined;
    let breakdown: ChatCardResult['breakdown'];
    if (total === null) {
        const count = net === 0 ? 1 : Math.abs(net) + 2;
        const sides = net === 0 ? 100 : 10;
        const rolled = await request.runtime.rolls.roll(`${count}d${sides}`, target.label, { displayChat: false });
        const faces = checkDice(rolled, count, sides);
        if (!faces) return error('internal', 'The recorded check dice are unavailable.');
        recorded = rolled.rolls;
        if (net === 0) total = faces[0];
        else {
            const [units, ...tens] = faces.map(face => digitFromFace(face)!);
            total = selectPercentile(tens.map(digit => digit * 10), units, net < 0 ? 'high' : 'low');
            const candidates = tens.map(digit => pairValue(digit * 10, units));
            const kept = candidates.indexOf(total);
            breakdown = candidates.map((value, index) => ({ label: `Candidate ${index + 1}`,
                value: `${tens[index]}0 + ${units} = ${value}`, state: index === kept ? 'kept' : 'dropped' }));
            diceAppearance = faces.map((_, dieIndex) => ({ rollIndex: 0, dieIndex,
                kind: dieIndex === 0 ? 'percentile-units' : 'percentile-tens', zeroFace: 1 }));
        }
    }
    let outcome: string;
    let success: boolean;
    let degree: string;
    let grade: PercentileGrade | undefined;
    let improved: boolean | undefined;
    if (target.upward) {
        const graded = gradeImprovement(target.value, total);
        if (!graded.ok) return error('validation', graded.reason);
        success = graded.improved;
        improved = graded.improved;
        degree = success ? 'improves' : 'does not improve';
        outcome = success ? 'Improves' : 'Does not improve';
    } else {
        const graded = gradePercentile(target.value, total, difficulty);
        if (!graded.ok) return error('validation', graded.reason);
        success = graded.success;
        grade = graded;
        degree = graded.degree;
        const name = graded.degree[0].toUpperCase() + graded.degree.slice(1);
        outcome = graded.success ? `${name} success` : graded.degree === 'failure' || graded.degree === 'fumble'
            ? name : `${name} — below ${difficulty} difficulty`;
    }
    const flavor = `${target.upward ? 'Development' : difficulty} · target ${target.value} · ${describePool(net)}`;
    const speaker = { actor: actorId, alias: typeof actor.name === 'string' ? actor.name : target.label };
    await request.runtime.chat.card({
        title: target.label,
        flavor,
        content: '',
        result: { label: target.label.trim().slice(0, 160) || 'Check', total,
            outcome: { label: outcome, tone: success ? 'success' : 'failure' }, ...(breakdown ? { breakdown } : {}) },
        ...(recorded ? { evaluatedRolls: recorded } : {}),
        ...(diceAppearance ? { diceAppearance } : {}),
    }, { rollMode, speaker });
    // Chat visibility is enforced by Core. Do not leak a blind result through this separate response.
    if (rollMode === 'blindroll' && !request.getAccessContext().isGM) return json({ ok: true, hidden: true });
    return json({ ok: true, total, degree, passed: success, target: target.value, grade, improved });
}
