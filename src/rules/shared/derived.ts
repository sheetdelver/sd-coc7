import { characteristicValue, type CharacteristicScore } from './characteristics';
import { asRecord, finiteNumber, integerString, text } from './source';
import type { DamageBonus, TrackedNumber } from '../model';

function storedNumber(value: unknown, auto: boolean | null, computed: number | null, calculatedNote: string): TrackedNumber {
    if (finiteNumber(value) !== null) return { value: finiteNumber(value), state: 'source', note: null };
    if (auto === false) return { value: null, state: 'missing', note: 'Automatic calculation is turned off and no number is stored.' };
    if (computed === null) return { value: null, state: 'missing', note: 'A required characteristic is not stored.' };
    return { value: computed, state: 'calculated', note: calculatedNote };
}

/** Investigator hit points from Constitution and Size. Other actor types keep the stored number. */
export function hitPointMaximum(typeName: string, scores: readonly CharacteristicScore[]): number | null {
    if (typeName !== 'character') return null;
    const con = characteristicValue(scores, 'con');
    const siz = characteristicValue(scores, 'siz');
    if (con === null || siz === null) return null;
    return Math.floor((con + siz) / 10);
}

export function magicPointMaximum(scores: readonly CharacteristicScore[]): number | null {
    const pow = characteristicValue(scores, 'pow');
    return pow === null ? null : Math.floor(pow / 5);
}

export function movementRate(scores: readonly CharacteristicScore[], age: number | null): number | null {
    const str = characteristicValue(scores, 'str');
    const dex = characteristicValue(scores, 'dex');
    const siz = characteristicValue(scores, 'siz');
    if (str === null || dex === null || siz === null) return null;
    let mov = str >= siz && dex >= siz ? 9 : str < siz && dex < siz ? 7 : 8;
    if (age !== null) {
        if (age >= 80) mov -= 5;
        else if (age >= 70) mov -= 4;
        else if (age >= 60) mov -= 3;
        else if (age >= 50) mov -= 2;
        else if (age >= 40) mov -= 1;
    }
    return Math.max(1, mov);
}

/** Build and damage bonus from Strength plus Size. Reimplemented bands, not copied tables of prose. */
export function buildAndBonus(scores: readonly CharacteristicScore[]): { build: number; bonus: string } | null {
    const str = characteristicValue(scores, 'str');
    const siz = characteristicValue(scores, 'siz');
    if (str === null || siz === null) return null;
    const sum = str + siz;
    if (sum <= 64) return { build: -2, bonus: '-2' };
    if (sum <= 84) return { build: -1, bonus: '-1' };
    if (sum <= 124) return { build: 0, bonus: '0' };
    if (sum <= 164) return { build: 1, bonus: '+1d4' };
    if (sum <= 204) return { build: 2, bonus: '+1d6' };
    const steps = Math.floor((sum - 205) / 80);
    return { build: 3 + steps, bonus: `+${2 + steps}d6` };
}

export function readAge(system: unknown): number | null {
    return integerString(asRecord(asRecord(system)?.infos)?.age);
}

export function readResources(actor: { type?: unknown; system?: unknown }, scores: readonly CharacteristicScore[]) {
    const system = asRecord(actor.system);
    const attribs = asRecord(system?.attribs);
    const typeName = typeof actor.type === 'string' ? actor.type : '';
    const hp = asRecord(attribs?.hp);
    const mp = asRecord(attribs?.mp);
    const san = asRecord(attribs?.san);
    const mov = asRecord(attribs?.mov);
    const db = asRecord(attribs?.db);
    const build = asRecord(attribs?.build);
    const pair = buildAndBonus(scores);
    const hpMax = hitPointMaximum(typeName, scores);
    const bonus = storedText(db?.value, flagAuto(db?.auto), pair?.bonus ?? null, 'Calculated from Strength and Size because no damage bonus was stored.');
    return {
        hp: refreshPool(
            hp?.value,
            hp?.max,
            flagAuto(hp?.auto),
            typeName === 'character' ? hpMax : null,
            'Calculated from Constitution and Size because no maximum was stored.',
        ),
        mp: refreshPool(
            mp?.value,
            mp?.max,
            flagAuto(mp?.auto),
            magicPointMaximum(scores),
            'Calculated from Power because no maximum was stored.',
        ),
        luck: storedNumber(asRecord(attribs?.lck)?.value, false, null, ''),
        san: {
            value: storedNumber(san?.value, flagAuto(san?.auto), null, ''),
            max: storedNumber(san?.max, flagAuto(san?.auto), null, ''),
            dailyLoss: storedNumber(san?.dailyLoss, false, null, ''),
            dailyLimit: storedNumber(san?.dailyLimit, false, null, ''),
        },
        movement: storedNumber(mov?.value, flagAuto(mov?.auto), movementRate(scores, readAge(system)), 'Calculated from Strength, Dexterity, Size, and age because no movement was stored.'),
        damageBonus: bonus,
        build: storedNumber(build?.value, flagAuto(build?.auto), pair?.build ?? null, 'Calculated from Strength and Size because no build was stored.'),
    };
}

/**
 * Match CoC7ModelsActorGlobalSystem.prepareBaseData: when automatic refresh is on and the
 * stored current already equals the stored maximum (including both unset), the current
 * becomes the maximum. A missing current with a different stored maximum stays missing.
 * A current above the maximum is lowered to it, as prepareDerivedData does.
 */
function refreshPool(storedValue: unknown, storedMax: unknown, auto: boolean | null, computed: number | null, maxNote: string): { value: TrackedNumber; max: TrackedNumber } {
    const max = storedNumber(storedMax, auto, computed, maxNote);
    const storedCurrent = finiteNumber(storedValue);
    if (storedCurrent !== null) {
        if (max.value !== null && storedCurrent > max.value) {
            return { value: { value: max.value, state: 'calculated', note: 'Lowered to the maximum.' }, max };
        }
        return { value: { value: storedCurrent, state: 'source', note: null }, max };
    }
    if (auto !== false && storedValue === storedMax && max.value !== null) {
        return {
            value: { value: max.value, state: 'calculated', note: 'Set to the maximum because the stored current matched the stored maximum.' },
            max,
        };
    }
    return { value: { value: null, state: 'missing', note: null }, max };
}

function flagAuto(value: unknown): boolean | null {
    return typeof value === 'boolean' ? value : null;
}

function storedText(value: unknown, auto: boolean | null, computed: string | null, note: string): DamageBonus {
    const stored = text(value);
    if (stored !== null) return { value: finiteNumber(stored), state: 'source', note: null, formula: stored };
    if (auto === false) return { value: null, state: 'missing', note: 'Automatic calculation is turned off and no damage bonus is stored.', formula: null };
    if (computed === null) return { value: null, state: 'missing', note: 'Strength or Size is not stored.', formula: null };
    return { value: finiteNumber(computed), state: 'calculated', note, formula: computed };
}
