import { asRecord, finiteNumber, text } from './source';
import type { SkillScore } from './skills';

export interface WeaponScore {
    id: string;
    name: string;
    skillName: string | null;
    skillTotal: number | null;
    malfunction: number | null;
    ammo: number | null;
    damage: { normal: string | null; long: string | null; extreme: string | null };
    damageBonus: 'full' | 'half' | 'none';
    halfBonusNote: string | null;
}

export function halfBonus(formula: string | null): { text: string | null; note: string | null } {
    if (!formula || formula === '0') return { text: null, note: null };
    if (/^[+-]?\d+$/.test(formula)) {
        const half = Math.trunc(Number(formula) / 2);
        if (half === 0) return { text: null, note: null };
        return { text: half > 0 ? `+${half}` : String(half), note: null };
    }
    return { text: null, note: 'Half damage bonus is not applied to a dice bonus in this version.' };
}

export function damageLine(base: string | null, mode: WeaponScore['damageBonus'], bonus: string | null): string | null {
    if (!base) return null;
    if (mode === 'none' || !bonus || bonus === '0') return base;
    if (mode === 'full') return `${base} ${bonus}`;
    const half = halfBonus(bonus);
    return half.text ? `${base} ${half.text}` : base;
}

export function readWeapons(items: unknown, skills: readonly SkillScore[], bonus: string | null): WeaponScore[] {
    if (!Array.isArray(items)) return [];
    const weapons: WeaponScore[] = [];
    for (const item of items) {
        const record = asRecord(item);
        if (!record || record.type !== 'weapon') continue;
        const system = asRecord(record.system);
        const skill = asRecord(asRecord(system?.skill)?.main);
        const skillId = text(skill?.id);
        const skillName = text(skill?.name);
        const matched = skills.find((entry) => entry.id === skillId || entry.name === skillName) ?? null;
        const properties = asRecord(system?.properties);
        const mode = properties?.addb === true ? 'full' : properties?.ahdb === true ? 'half' : 'none';
        const range = asRecord(system?.range);
        const band = (key: string) => text(asRecord(range?.[key])?.damage);
        const half = mode === 'half' ? halfBonus(bonus) : { text: null, note: null };
        weapons.push({
            id: text(record._id) ?? text(record.name) ?? 'weapon',
            name: text(record.name) ?? 'Weapon',
            skillName: matched?.name ?? skillName,
            skillTotal: matched?.total ?? null,
            malfunction: finiteNumber(system?.malfunction),
            ammo: finiteNumber(system?.ammo),
            damage: { normal: band('normal'), long: band('long'), extreme: band('extreme') },
            damageBonus: mode,
            halfBonusNote: half.note,
        });
    }
    return weapons;
}

export function weaponMalfunction(roll: number, malfunction: number | null): boolean {
    return malfunction !== null && Number.isInteger(roll) && roll >= malfunction;
}
