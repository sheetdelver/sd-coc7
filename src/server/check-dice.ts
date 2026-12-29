import type { RollResult } from '@sheet-delver/sdk/server';

function object(value: unknown): Record<string, unknown> | null {
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

/** Read the single unmodified Die requested by this route. Never draw replacement dice. */
export function checkDice(rolled: RollResult, count: number, sides: number): number[] | null {
    if (rolled.rolls?.length !== 1) return null;
    try {
        const roll = object(JSON.parse(rolled.rolls[0]));
        const formula = `${count}d${sides}`;
        if (!roll || roll.class !== 'Roll' || roll.evaluated !== true || roll.formula !== formula
            || rolled.formula !== formula || !Array.isArray(roll.terms) || roll.terms.length !== 1
            || (roll.dice !== undefined && (!Array.isArray(roll.dice) || roll.dice.length !== 0))) return null;
        const die = object(roll.terms[0]);
        if (!die || die.class !== 'Die' || die.faces !== sides || die.number !== count
            || (die.modifiers !== undefined && (!Array.isArray(die.modifiers) || die.modifiers.length !== 0))
            || !Array.isArray(die.results) || die.results.length !== count) return null;
        const values: number[] = [];
        for (const entry of die.results) {
            const result = object(entry);
            if (!result || typeof result.result !== 'number' || !Number.isInteger(result.result)
                || result.result < 1 || result.result > sides || result.active === false
                || result.discarded === true || result.rerolled === true) return null;
            values.push(result.result);
        }
        const total = values.reduce((sum, value) => sum + value, 0);
        return total === rolled.total && total === roll.total ? values : null;
    } catch { return null; }
}
