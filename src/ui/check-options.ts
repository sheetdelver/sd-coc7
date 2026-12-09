import type { ConfiguredRollInput, RollInputField } from '@sheet-delver/sdk/react';
import type { Difficulty } from '../rules/model';

export function checkFields(difficulty: Difficulty, damage = false): RollInputField[] {
    if (damage) return [];
    return [
        { kind: 'select', id: 'difficulty', label: 'Difficulty', defaultValue: difficulty,
            options: ['regular', 'hard', 'extreme'].map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) })) },
        { kind: 'choice', id: 'pool', label: 'Tens dice', defaultValue: 'normal',
            help: 'This integration currently supports one extra tens die.',
            options: [{ value: 'normal', label: 'Normal' }, { value: 'bonus', label: 'One bonus die' }, { value: 'penalty', label: 'One penalty die' }] },
    ];
}

/** Map UI choices onto the existing, independently tested module mechanics. */
export function checkOptions(input: ConfiguredRollInput, fallback: Difficulty, damage = false) {
    if (!['publicroll', 'gmroll', 'blindroll', 'selfroll'].includes(input.rollingMode)) throw Error('Invalid visibility');
    const difficulty = damage ? fallback : input.values.difficulty;
    const pool = damage ? 'normal' : input.values.pool;
    if (!['regular', 'hard', 'extreme'].includes(String(difficulty)) || !['normal', 'bonus', 'penalty'].includes(String(pool))) throw Error('Invalid check options');
    if (input.kind === 'manual' && (damage || !Number.isInteger(input.total) || input.total < 1 || input.total > 100)) throw Error('Invalid manual percentile');
    return {
        rollingMode: input.rollingMode,
        advantageMode: (pool === 'bonus' ? 'advantage' : pool === 'penalty' ? 'disadvantage' : 'normal') as 'normal' | 'advantage' | 'disadvantage',
        difficulty: difficulty as Difficulty,
        ...(input.kind === 'manual' ? { manualValue: input.total } : {}),
    };
}
