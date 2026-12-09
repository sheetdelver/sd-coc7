import type { PercentileGrade, TrackedNumber } from '../model';
import { gradePercentile } from './checks';
import { asRecord, finiteNumber, text } from './source';
import type { SkillScore } from './skills';

const MYTHOS_ID = 'i.skill.cthulhu-mythos';

export function mythosTotal(items: unknown, skills: readonly SkillScore[]): number {
    if (!Array.isArray(items)) return 0;
    for (const item of items) {
        const record = asRecord(item);
        const flag = asRecord(asRecord(asRecord(record?.flags)?.CoC7)?.cocidFlag);
        if (text(flag?.id) !== MYTHOS_ID) continue;
        const id = text(record?._id);
        return skills.find((skill) => skill.id === id)?.total ?? 0;
    }
    return 0;
}

/** When maximum Sanity is absent, use 99 minus a stored mythos skill total. */
export function sanityMaximum(storedMax: number | null, auto: boolean | null, mythos: number): TrackedNumber {
    if (storedMax !== null) return { value: storedMax, state: 'source', note: null };
    if (auto === false) return { value: null, state: 'missing', note: 'Automatic Sanity is turned off and no maximum is stored.' };
    const max = Math.max(0, 99 - Math.max(0, mythos));
    return {
        value: max,
        state: 'calculated',
        note: mythos > 0 ? 'Calculated as 99 minus the stored mythos skill because no maximum was stored.' : 'Calculated as 99 because no maximum was stored.',
    };
}

export function gradeSanity(current: number | null, roll: number): PercentileGrade {
    if (current === null) return { ok: false, reason: 'Current Sanity is not stored.' };
    return gradePercentile(current, roll, 'regular');
}

export type SanityLoss = {
    ok: true;
    san: number;
    dailyLoss: number;
    applied: number;
    capped: boolean;
} | {
    ok: false;
    reason: string;
};

/**
 * Apply a whole-number Sanity loss. A daily limit above zero caps the loss
 * at the room left today. A limit of zero means no cap is stored.
 */
export function applySanityLoss(current: number | null, dailyLoss: number | null, dailyLimit: number | null, amount: number): SanityLoss {
    if (current === null) return { ok: false, reason: 'Current Sanity is not stored.' };
    if (!Number.isInteger(amount) || amount < 0) return { ok: false, reason: 'Sanity loss is a whole number of zero or more.' };
    const spent = dailyLoss ?? 0;
    const limit = dailyLimit ?? 0;
    const room = limit > 0 ? Math.max(0, limit - spent) : amount;
    const applied = Math.min(amount, room);
    return {
        ok: true,
        san: Math.max(0, current - applied),
        dailyLoss: spent + applied,
        applied,
        capped: limit > 0 && applied < amount,
    };
}

export function readSanityAuto(system: unknown): boolean | null {
    const auto = asRecord(asRecord(asRecord(system)?.attribs)?.san)?.auto;
    return typeof auto === 'boolean' ? auto : null;
}

export interface SanityEvent {
    label: string | null;
    loss: number | null;
    immunity: boolean;
}

export function readSanityEvents(system: unknown): SanityEvent[] {
    const events = asRecord(system)?.sanityLossEvents;
    if (!Array.isArray(events)) return [];
    return events.flatMap((entry) => {
        const row = asRecord(entry);
        if (!row) return [];
        return [{ label: text(row.type), loss: finiteNumber(row.totalLoss), immunity: row.immunity === true }];
    });
}

export function readMythosFlags(system: unknown): { hardened: boolean; experienced: boolean } {
    const flags = asRecord(asRecord(system)?.flags);
    return { hardened: flags?.mythosHardened === true, experienced: flags?.mythosInsanityExperienced === true };
}

export function readSanityNumbers(system: unknown): { value: number | null; max: number | null; dailyLoss: number | null; dailyLimit: number | null } {
    const san = asRecord(asRecord(asRecord(system)?.attribs)?.san);
    return {
        value: finiteNumber(san?.value),
        max: finiteNumber(san?.max),
        dailyLoss: finiteNumber(san?.dailyLoss),
        dailyLimit: finiteNumber(san?.dailyLimit),
    };
}
