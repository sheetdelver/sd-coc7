import { asRecord, finiteNumber, text } from './source';
import type { SkillScore } from './skills';

export interface WeaponScore {
    id: string;
    name: string;
    skillName: string | null;
    skillId: string | null;
    skillTotal: number | null;
    malfunction: number | null;
    ammo: number | null;
    bullets: number | null;
    attacks: string | null;
    range: { normal: string | null; long: string | null; extreme: string | null };
    damage: { normal: string | null; long: string | null; extreme: string | null };
    damageBonus: 'full' | 'half' | 'none';
    halfBonusNote: string | null;
}

/**
 * Halve a damage bonus. Positive numbers and die faces round down; negative
 * ones round up. The dice count stays. The result always has a leading sign.
 */
export function halfBonus(formula: string | null): { text: string; note: string | null } {
    const compact = (formula ?? '').trim().replace(/\s+/g, '');
    let signed = compact === '' ? '0' : compact;
    if (!signed.startsWith('-')) signed = `+${signed.replace(/^\+/, '')}`;
    let text = '';
    let cursor = 0;
    for (const match of signed.matchAll(/([+-])(\d+)(?:d(\d+))?/gi)) {
        const index = match.index ?? 0;
        text += signed.slice(cursor, index);
        const sign = match[1];
        const amount = Number(match[2]);
        const faces = match[3];
        const halved = sign === '-' ? Math.ceil(amount / 2) : Math.floor(amount / 2);
        text += faces === undefined ? `${sign}${halved}` : `${sign}${amount}D${sign === '-' ? Math.ceil(Number(faces) / 2) : Math.floor(Number(faces) / 2)}`;
        cursor = index + match[0].length;
    }
    text += signed.slice(cursor);
    return { text, note: null };
}

function signedBonus(bonus: string | null): string {
    const compact = (bonus ?? '').trim().replace(/\s+/g, '');
    const body = compact === '' ? '0' : compact;
    return body.startsWith('-') ? body : `+${body.replace(/^\+/, '')}`;
}

export function damageLine(base: string | null, mode: WeaponScore['damageBonus'], bonus: string | null): string | null {
    if (!base && mode === 'none') return null;
    const damage = (base ?? '').trim() === '' ? '0' : (base ?? '').trim();
    if (mode === 'none') return damage;
    if (mode === 'full') return damage + signedBonus(bonus);
    return damage + halfBonus(bonus).text;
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
        // An explicit link is authoritative, including when stale. Legacy name-only
        // documents can be read only when the name identifies one skill.
        const named = skillId === null ? skills.filter(entry => entry.name === skillName) : [];
        const matched = skillId !== null ? skills.find(entry => entry.id === skillId) ?? null
            : named.length === 1 ? named[0] : null;
        const properties = asRecord(system?.properties);
        const mode = properties?.addb === true ? 'full' : properties?.ahdb === true ? 'half' : 'none';
        const range = asRecord(system?.range);
        const band = (key: string) => text(asRecord(range?.[key])?.damage);
        const reach = (key: string) => text(asRecord(range?.[key])?.value);
        const uses = asRecord(system?.usesPerRound);
        const half = mode === 'half' ? halfBonus(bonus) : { text: null, note: null };
        weapons.push({
            id: text(record._id) ?? text(record.name) ?? 'weapon',
            name: text(record.name) ?? 'Weapon',
            skillName: matched?.name ?? skillName,
            skillId: skillId !== null ? matched?.id ?? null : null,
            skillTotal: matched?.total ?? null,
            malfunction: finiteNumber(system?.malfunction),
            ammo: finiteNumber(system?.ammo),
            bullets: finiteNumber(system?.bullets),
            attacks: text(uses?.normal),
            range: { normal: reach('normal'), long: reach('long'), extreme: reach('extreme') },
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
