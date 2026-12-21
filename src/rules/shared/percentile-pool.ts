/** Tens-die pools. One units die is shared. Bonus keeps the lower tens; penalty keeps the higher. */

export type TensPool = 'normal' | 'bonus' | 'penalty';

/** `coc7/apps/dice-pool.js` maxDiceBonus and maxDicePenalty. */
export const MAX_TENS_DICE = 2;

const TENS = '(1d10-1)*10';
const UNITS = '(1d10-1)';

function clampCount(value: number): number {
    if (!Number.isInteger(value)) return 0;
    return Math.max(-MAX_TENS_DICE, Math.min(MAX_TENS_DICE, value));
}

/**
 * Bonus and penalty dice cancel one for one. The pool keeps one signed
 * `currentPoolModifier`, from -2 through 2.
 */
export function netTensDice(bonus: number, penalty: number): number {
    const clean = (value: number) => Number.isInteger(value) ? Math.max(0, Math.min(MAX_TENS_DICE, value)) : 0;
    return clampCount(clean(bonus) - clean(penalty));
}

/**
 * A normal check is one tens die plus one units die, written as `1d100`
 * because that is the same 1–100 range. Each extra tens die is kept with
 * `min` (bonus, lower result) or `max` (penalty, higher result), then the
 * one units die is added. A tens face of 10 is stored as 0. Units 0–9 come
 * from `1d10-1`. A string pool means one die; a number is the signed count.
 */
export function percentileFormula(pool: TensPool | number): string {
    const count = clampCount(typeof pool === 'number' ? pool : pool === 'bonus' ? 1 : pool === 'penalty' ? -1 : 0);
    if (count === 0) return '1d100';
    let chosen = TENS;
    const op = count > 0 ? 'min' : 'max';
    for (let extra = 0; extra < Math.abs(count); extra += 1) chosen = `${op}(${chosen},${TENS})`;
    return `${chosen}+${UNITS}`;
}

export function poolForAdvantage(mode: unknown): TensPool {
    if (mode === 'advantage') return 'bonus';
    if (mode === 'disadvantage') return 'penalty';
    return 'normal';
}

/**
 * One tens contribution (0, 10, 20, … 90) plus one units digit (0–9).
 * Tens 0 and units 0 is 100, and that 100 is the value used by min/max.
 * A shared roller cannot do this inside `min()` because it has no conditional
 * and each die mention is a new roll.
 */
export function pairValue(tens: number, units: number): number {
    if (tens === 0 && units === 0) return 100;
    return tens + units;
}

/** Bonus keeps the lowest pair. Penalty keeps the highest. The units digit is shared. */
export function selectPercentile(tens: readonly number[], units: number, direction: 'low' | 'high'): number {
    const values = (tens.length > 0 ? tens : [0]).map((entry) => pairValue(entry, units));
    return direction === 'low' ? Math.min(...values) : Math.max(...values);
}

/** A rolled `1d10` face, 1–10, becomes the digit 0–9. */
export function digitFromFace(face: number): number | null {
    if (!Number.isInteger(face) || face < 1 || face > 10) return null;
    return face - 1;
}

/**
 * The shared roller has no conditional. A raw tens-plus-units total of 0 is the
 * 100 result when that arithmetic was used. Selection above does not need this.
 */
export function percentileFace(total: number): number {
    return total === 0 ? 100 : total;
}

/** A typed percentile, posted as a constant so the roller does not throw dice. */
export function manualPercentileFormula(value: unknown): string | null {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 100) return null;
    return String(value);
}

/**
 * A net of zero is one `1d100`, or a typed constant. Core's actor roll posts
 * that evaluated roll, and the player shell animates recorded faces.
 * A nonzero pool cannot use that formula, because `min` and `max` see tens 0
 * plus units 0 as 0.
 */
export function usesActorPercentileRoll(net: number): boolean {
    return clampCount(net) === 0;
}

/** A typed result is a constant. Core draws no dice for a constant roll. */
export function attachesRecordedDice(manual: boolean): boolean {
    return !manual;
}

export function describePool(net: number): string {
    const count = clampCount(net);
    if (count === 0) return 'no bonus or penalty dice';
    const size = Math.abs(count);
    const name = count > 0 ? 'bonus' : 'penalty';
    return `${size} ${name} ${size === 1 ? 'die' : 'dice'}`;
}

/** Damage text the shared roller can evaluate. Anything else stays unread. */
export function rollableDamage(formula: string | null): string | null {
    if (!formula) return null;
    const compact = formula.replace(/\s+/g, '').replace(/D/g, 'd');
    if (!/^(\d+d\d+|[+-]?\d+)([+-](\d+d\d+|\d+))*$/.test(compact)) return null;
    return compact;
}
