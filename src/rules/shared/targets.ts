import type { InvestigatorModel } from '../model';

export interface CheckTarget {
    label: string;
    value: number;
    /** Development compares upward. Every other percentile check uses the success ladder. */
    upward: boolean;
}

export function checkTarget(rules: InvestigatorModel, type: string, key: string): CheckTarget | null {
    if (type === 'characteristic') {
        const row = rules.characteristics.find((entry) => entry.key === key);
        return row && row.value !== null ? { label: row.label, value: row.value, upward: false } : null;
    }
    if (type === 'skill' || type === 'improvement') {
        const row = rules.skills.find((entry) => entry.id === key);
        return row && row.total !== null ? { label: row.name, value: row.total, upward: type === 'improvement' } : null;
    }
    if (type === 'weapon') {
        const weapon = rules.weapons.find((entry) => entry.id === key);
        return weapon && weapon.skillTotal !== null ? { label: weapon.skillName ?? weapon.name, value: weapon.skillTotal, upward: false } : null;
    }
    if (type === 'luck') {
        const value = rules.resources.luck.value;
        return value === null ? null : { label: 'Luck', value, upward: false };
    }
    if (type === 'sanity') {
        const value = rules.resources.san.value.value;
        return value === null ? null : { label: 'Sanity', value, upward: false };
    }
    return null;
}
