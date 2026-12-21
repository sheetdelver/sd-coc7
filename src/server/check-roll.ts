import type { ModuleServerRequest } from '@sheet-delver/sdk/server';
import { error, json } from '@sheet-delver/sdk/server';
import { evaluateInvestigator } from '../rules/evaluate';
import type { Difficulty } from '../rules/model';
import { gradePercentile } from '../rules/shared/checks';
import { gradeImprovement } from '../rules/shared/development';
import { attachesRecordedDice, describePool, digitFromFace, netTensDice, selectPercentile } from '../rules/shared/percentile-pool';
import { checkTarget } from '../rules/shared/targets';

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

async function oneDie(request: ModuleServerRequest, recorded: string[]): Promise<number | null> {
    const rolled = await request.runtime.rolls.roll('1d10');
    if (rolled.rolls) recorded.push(...rolled.rolls);
    return digitFromFace(rolled.total);
}

/** Roll one shared units die and the tens dice, then keep the CoC7 pair. */
export async function rollCheck(request: ModuleServerRequest) {
    const body = await request.json<CheckBody>().catch(() => ({} as CheckBody));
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
    const actor = await request.runtime.documents.get('Actor', actorId);
    if (!actor) return error('not_found', 'Actor not found');
    const rules = evaluateInvestigator(actor);
    const target = checkTarget(rules, type, key);
    if (!target) return error('validation', 'That check is not available.');
    const net = target.upward ? 0 : netTensDice(bonus, penalty);
    const manual = typeof body.manual === 'number' && Number.isInteger(body.manual) ? body.manual : null;
    let total = manual;
    const recorded: string[] = [];
    if (total === null) {
        const tens: number[] = [];
        for (let index = 0; index < Math.abs(net) + 1; index += 1) {
            const digit = await oneDie(request, recorded);
            if (digit === null) return error('internal', 'The tens die did not resolve.');
            tens.push(digit * 10);
        }
        const units = await oneDie(request, recorded);
        if (units === null) return error('internal', 'The units die did not resolve.');
        total = selectPercentile(tens, units, net < 0 ? 'high' : 'low');
    }
    let outcome: string;
    let success: boolean;
    let degree: string;
    if (target.upward) {
        const graded = gradeImprovement(target.value, total);
        if (!graded.ok) return error('validation', graded.reason);
        success = graded.improved;
        degree = success ? 'improves' : 'does not improve';
        outcome = degree;
    } else {
        const graded = gradePercentile(target.value, total, difficulty);
        if (!graded.ok) return error('validation', graded.reason);
        success = graded.success;
        degree = graded.degree;
        outcome = `${graded.degree}${graded.success ? ', success' : ', no success'}`;
    }
    const flavor = `${target.label} · ${difficulty} · target ${target.value} · ${describePool(net)} · ${total}, ${outcome}`;
    const speaker = { actor: actorId, alias: typeof actor.name === 'string' ? actor.name : target.label };
    // Display summaries cannot animate. Recorded rolls drive Core's 3D dice.
    // Native roll totals take display precedence, so the flavor carries the
    // selected percentile when the recorded dice are the tens and units faces.
    const animate = attachesRecordedDice(manual !== null) && recorded.length > 0;
    await request.runtime.chat.card({
        title: target.label,
        flavor,
        content: flavor,
        rolls: [{ formula: describePool(net), total }],
        ...(animate ? { evaluatedRolls: recorded } : {}),
    }, { rollMode, speaker });
    return json({ ok: true, total, degree, passed: success, target: target.value, flavor });
}
