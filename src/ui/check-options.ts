import type { ConfiguredRollInput, RollInputField } from '@sheet-delver/sdk/react';
import type { Difficulty } from '../rules/model';

export function checkFields(difficulty: Difficulty, kind: 'percentile' | 'damage' | 'improvement' = 'percentile'): RollInputField[] {
    if (kind !== 'percentile') return [];
    return [
        { kind: 'select', id: 'difficulty', label: 'Difficulty', defaultValue: difficulty,
            options: ['regular', 'hard', 'extreme'].map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) })) },
        { kind: 'choice', id: 'bonus', label: 'Bonus dice', defaultValue: '0',
            help: 'The lower tens digit is kept. Penalty dice cancel these one for one.',
            options: [{ value: '0', label: '0' }, { value: '1', label: '1' }, { value: '2', label: '2' }] },
        { kind: 'choice', id: 'penalty', label: 'Penalty dice', defaultValue: '0',
            help: 'The higher tens digit is kept.',
            options: [{ value: '0', label: '0' }, { value: '1', label: '1' }, { value: '2', label: '2' }] },
    ];
}

function whole(value: unknown): number | null {
    if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2) return value;
    if (typeof value === 'string' && /^[012]$/.test(value)) return Number(value);
    return null;
}

/** Map UI choices onto the existing, independently tested module mechanics. */
export function checkOptions(input: ConfiguredRollInput, fallback: Difficulty, kind: 'percentile' | 'damage' | 'improvement' = 'percentile') {
    if (!['publicroll', 'gmroll', 'blindroll', 'selfroll'].includes(input.rollingMode)) throw Error('Invalid visibility');
    const difficulty = kind === 'percentile' ? input.values.difficulty : fallback;
    const bonus = kind === 'percentile' ? whole(input.values.bonus) : 0;
    const penalty = kind === 'percentile' ? whole(input.values.penalty) : 0;
    if (!['regular', 'hard', 'extreme'].includes(String(difficulty)) || bonus === null || penalty === null) throw Error('Invalid check options');
    if (input.kind === 'manual' && (kind === 'damage' || !Number.isInteger(input.total) || input.total < 1 || input.total > 100)) throw Error('Invalid manual percentile');
    const net = bonus - penalty;
    return {
        rollingMode: input.rollingMode,
        advantageMode: (net > 0 ? 'advantage' : net < 0 ? 'disadvantage' : 'normal') as 'normal' | 'advantage' | 'disadvantage',
        bonusDice: bonus,
        penaltyDice: penalty,
        difficulty: difficulty as Difficulty,
        ...(input.kind === 'manual' ? { manualValue: input.total } : {}),
    };
}
