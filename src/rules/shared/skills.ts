import { asRecord, finiteNumber, text } from './source';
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
    /** Stored `system.flags.developement`. The spelling is the document's. */
    improvement: boolean;
    /** False when the stored skill refuses an improvement mark. */
    canImprove: boolean;
    experience: number | null;
    state: 'calculated' | 'missing' | 'pending';
    note: string | null;
}

/**
 * Skill value is the sum of the stored adjustment buckets only.
 * The base string is not added. A numeric base is already stored in the base bucket.
 */
export function skillTotal(system: unknown): { total: number | null } {
    const adjustments = asRecord(asRecord(system)?.adjustments);
    if (!adjustments) return { total: null };
    let sum = 0;
    for (const key of ADJUSTMENT_KEYS) {
        const value = finiteNumber(adjustments[key]);
        if (value !== null) sum += value;
    }
    return { total: sum };
}

export function readSkills(items: unknown): SkillScore[] {
    if (!Array.isArray(items)) return [];
    const skills: SkillScore[] = [];
    for (const item of items) {
        const record = asRecord(item);
        if (!record || record.type !== 'skill') continue;
        const system = asRecord(record.system);
        const properties = asRecord(system?.properties);
        const flags = asRecord(system?.flags);
        const { total } = skillTotal(system);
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
            improvement: flags?.developement === true,
            canImprove: properties?.noxpgain !== true,
            experience: finiteNumber(asRecord(system?.adjustments)?.experience),
            state: total === null ? 'missing' : 'calculated',
            note: null,
        });
    }
    return skills;
}
