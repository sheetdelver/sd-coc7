import type { PercentileGrade } from '../model';
import { gradePercentile } from './checks';

export type LuckSpend = {
    ok: true;
    spent: number;
    remaining: number;
    adjustedRoll: number;
    grade: PercentileGrade;
} | {
    ok: false;
    reason: string;
};

/**
 * Spend luck to lower a percentile roll, one point per point of luck.
 * Luck cannot change a luck roll, and it is not spent on a roll that was already pushed.
 */
export function spendLuck(grade: PercentileGrade, luck: number | null, allow: boolean): LuckSpend {
    if (!grade.ok) return { ok: false, reason: grade.reason };
    if (grade.degree === 'fumble') return { ok: false, reason: 'Luck cannot change a fumble.' };
    if (!allow) return { ok: false, reason: 'Luck cannot change this roll.' };
    if (grade.pushed) return { ok: false, reason: 'Luck is not spent on a pushed roll.' };
    if (luck === null || !Number.isInteger(luck) || luck < 0) return { ok: false, reason: 'Luck is not a stored whole number.' };
    if (grade.success) return { ok: true, spent: 0, remaining: luck, adjustedRoll: grade.roll, grade };
    const goal = Math.min(grade.roll, Math.max(grade.target, 1));
    const needed = grade.roll - goal;
    if (needed > luck) return { ok: false, reason: `This needs ${needed} luck and only ${luck} is stored.` };
    const adjustedRoll = grade.roll - needed;
    const next = gradePercentile(grade.full, adjustedRoll, grade.difficulty, false);
    return { ok: true, spent: needed, remaining: luck - needed, adjustedRoll, grade: next };
}
