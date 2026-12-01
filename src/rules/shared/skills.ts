import { asRecord, finiteNumber, integerString, text } from './source';
import { linesOf } from './characteristics';

/** Stored adjustment buckets. `base` is the numeric starting bucket, not the formula string. */
export const ADJUSTMENT_KEYS = ['base', 'personal', 'occupation', 'archetype', 'experiencePackage', 'experience'] as const;

export interface SkillScore {
    id: string;
    name: string;
    total: number | null;
    half: number | null;
    fifth: number | null;
    pushable: boolean;
    fighting: boolean;
    firearm: boolean;
    ranged: boolean;
    state: 'calculated' | 'missing' | 'pending';
    note: string | null;
}

/**
 * The displayed total is the sum of the stored adjustment buckets.
 * A plain integer in `system.base` is added only when the base bucket is
 * missing or zero, so a starting chance is not dropped and not counted twice.
 * A non-numeric base string is left unresolved.
 */
export function skillTotal(system: unknown): { total: number | null; pendingBase: boolean } {
    const data = asRecord(system);
    const adjustments = asRecord(data?.adjustments);
    let sum = 0;
    let sawBucket = false;
    for (const key of ADJUSTMENT_KEYS) {
        const value = finiteNumber(adjustments?.[key]);
        if (value !== null) {
            sum += value;
            sawBucket = true;
        }
    }
    const baseBucket = finiteNumber(adjustments?.base);
    const baseNumber = integerString(data?.base);
    const basePending = text(data?.base) !== null && baseNumber === null && (baseBucket === null || baseBucket === 0);
    if ((baseBucket === null || baseBucket === 0) && baseNumber !== null) {
        sum += baseNumber;
        sawBucket = true;
    }
    if (!sawBucket) return { total: null, pendingBase: basePending };
    return { total: sum, pendingBase: basePending };
}

export function readSkills(items: unknown): SkillScore[] {
    if (!Array.isArray(items)) return [];
    const skills: SkillScore[] = [];
    for (const item of items) {
        const record = asRecord(item);
        if (!record || record.type !== 'skill') continue;
        const system = asRecord(record.system);
        const properties = asRecord(system?.properties);
        const { total, pendingBase } = skillTotal(system);
        const lines = total === null ? null : linesOf(total);
        const name = text(record.name) ?? text(system?.skillName) ?? 'Skill';
        const specialization = text(system?.specialization);
        skills.push({
            id: text(record._id) ?? name,
            name: specialization && !name.includes(specialization) ? `${name} (${specialization})` : name,
            total,
            half: lines?.half ?? null,
            fifth: lines?.fifth ?? null,
            pushable: properties?.push !== false && properties?.fighting !== true && properties?.firearm !== true && properties?.ranged !== true,
            fighting: properties?.fighting === true,
            firearm: properties?.firearm === true,
            ranged: properties?.ranged === true,
            state: total === null && pendingBase ? 'pending' : total === null ? 'missing' : pendingBase ? 'pending' : 'calculated',
            note: pendingBase ? 'The base chance is not a plain number, so only stored adjustment numbers were summed.' : null,
        });
    }
    return skills;
}
