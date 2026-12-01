import type { Difficulty, PercentileGrade } from '../model';

export function fumbleAt(full: number): number {
    return full < 50 ? 96 : 100;
}

/**
 * Grade one d100 against a full percentile score.
 * 01 is a critical success. 100 is a fumble, and 96–100 is a fumble when the
 * score is below 50. Hard and extreme use half and one fifth, rounded down.
 * The requested difficulty decides success; the degree is how well the roll
 * matched the full score.
 */
export function gradePercentile(full: number, roll: number, difficulty: Difficulty, pushed = false): PercentileGrade {
    if (!Number.isInteger(full)) {
        return { ok: false, reason: 'This check has no whole-number score.' };
    }
    if (!Number.isInteger(roll) || roll < 1 || roll > 100) {
        return { ok: false, reason: 'A percentile roll is an integer from 1 to 100.' };
    }
    const half = Math.floor(full / 2);
    const fifth = Math.floor(full / 5);
    const target = difficulty === 'extreme' ? fifth : difficulty === 'hard' ? half : full;
    const fumble = roll >= fumbleAt(full);
    const critical = roll === 1;
    const degree = fumble ? 'fumble'
        : critical ? 'critical'
            : roll <= fifth ? 'extreme'
                : roll <= half ? 'hard'
                    : roll <= full ? 'regular'
                        : 'failure';
    const success = !fumble && (critical || roll <= target);
    return { ok: true, roll, difficulty, degree, success, target, full, half, fifth, pushed };
}

/** A failed check can be pushed. A fumble, a success, or a closed skill cannot. */
export function canPush(grade: PercentileGrade, pushable: boolean): boolean {
    return grade.ok === true && pushable && !grade.pushed && !grade.success && grade.degree !== 'fumble';
}
