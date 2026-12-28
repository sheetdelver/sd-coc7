/**
 * A development check succeeds when the d100 is greater than the current skill or at least 95 (community CoC7 9.2).
 * The gain that follows is a separate 1d10. This is not a success-level check.
 */
export function gradeImprovement(skill: number, roll: number): { ok: true; improved: boolean; roll: number } | { ok: false; reason: string } {
    if (!Number.isInteger(skill) || skill < 0) return { ok: false, reason: 'That skill has no whole-number total.' };
    if (!Number.isInteger(roll) || roll < 1 || roll > 100) return { ok: false, reason: 'A development roll is an integer from 1 to 100.' };
    return { ok: true, improved: roll > skill || roll >= 95, roll };
}
