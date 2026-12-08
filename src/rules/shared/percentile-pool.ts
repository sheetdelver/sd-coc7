/** Tens-die pools. One units die is shared. Bonus keeps the lower tens; penalty keeps the higher. */

export type TensPool = 'normal' | 'bonus' | 'penalty';

const TENS = '(1d10-1)*10';
const UNITS = '(1d10-1)';

/**
 * A normal check is one tens die plus one units die, written as `1d100`
 * because that is the same 1–100 range. Bonus and penalty add one extra tens
 * die and keep the lower or higher tens digit, then add the one units die.
 * A tens face of 10 is stored as 0. Units 0–9 come from `1d10-1`.
 */
export function percentileFormula(pool: TensPool): string {
    if (pool === 'normal') return '1d100';
    const tens = pool === 'bonus' ? `min(${TENS},${TENS})` : `max(${TENS},${TENS})`;
    return `${tens}+${UNITS}`;
}

export function poolForAdvantage(mode: unknown): TensPool {
    if (mode === 'advantage') return 'bonus';
    if (mode === 'disadvantage') return 'penalty';
    return 'normal';
}

/**
 * The shared roller has no conditional. Tens 0 plus units 0 therefore totals 0.
 * That pair is the 100 result.
 */
export function percentileFace(total: number): number {
    return total === 0 ? 100 : total;
}

/** A typed percentile, posted as a constant so the roller does not throw dice. */
export function manualPercentileFormula(value: unknown): string | null {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 100) return null;
    return String(value);
}

/** Damage text the shared roller can evaluate. Anything else stays unread. */
export function rollableDamage(formula: string | null): string | null {
    if (!formula) return null;
    const compact = formula.replace(/\s+/g, '').replace(/D/g, 'd');
    if (!/^(\d+d\d+|[+-]?\d+)([+-](\d+d\d+|\d+))*$/.test(compact)) return null;
    return compact;
}
