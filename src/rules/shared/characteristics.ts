import { asRecord, finiteNumber } from './source';

export const CHARACTERISTICS = [
    { key: 'str', label: 'Strength', abbr: 'STR' },
    { key: 'con', label: 'Constitution', abbr: 'CON' },
    { key: 'siz', label: 'Size', abbr: 'SIZ' },
    { key: 'dex', label: 'Dexterity', abbr: 'DEX' },
    { key: 'app', label: 'Appearance', abbr: 'APP' },
    { key: 'int', label: 'Intelligence', abbr: 'INT' },
    { key: 'pow', label: 'Power', abbr: 'POW' },
    { key: 'edu', label: 'Education', abbr: 'EDU' },
] as const;

export type CharacteristicKey = (typeof CHARACTERISTICS)[number]['key'];

export interface CharacteristicScore {
    key: CharacteristicKey;
    label: string;
    abbr: string;
    value: number | null;
    half: number | null;
    fifth: number | null;
    state: 'source' | 'missing';
}

export function linesOf(value: number): { half: number; fifth: number } {
    return { half: Math.floor(value / 2), fifth: Math.floor(value / 5) };
}

export function readCharacteristics(system: unknown): CharacteristicScore[] {
    const block = asRecord(asRecord(system)?.characteristics);
    return CHARACTERISTICS.map((entry) => {
        const value = finiteNumber(asRecord(block?.[entry.key])?.value);
        const lines = value === null ? null : linesOf(value);
        return {
            ...entry,
            value,
            half: lines?.half ?? null,
            fifth: lines?.fifth ?? null,
            state: value === null ? 'missing' : 'source',
        };
    });
}

export function characteristicValue(scores: readonly CharacteristicScore[], key: CharacteristicKey): number | null {
    return scores.find((score) => score.key === key)?.value ?? null;
}
