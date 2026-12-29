/** Native investigator Luck cannot exceed 99. Keep source reads unchanged. */
export const LUCK_MAXIMUM = 99;

/** Write a current vital, capped by its resource maximum. */
export function nextVital(current: number | null, maximum: number | null, proposal: number): number | null {
    if (!Number.isInteger(proposal)) return null;
    const raised = Math.max(0, proposal);
    if (maximum === null) return raised;
    if (!Number.isInteger(maximum) || maximum < 0) return null;
    return Math.min(maximum, raised);
}

export const VITALS = [
    { id: 'hp', label: 'Hit points', path: 'system.attribs.hp.value' },
    { id: 'san', label: 'Sanity', path: 'system.attribs.san.value' },
    { id: 'luck', label: 'Luck', path: 'system.attribs.lck.value' },
    { id: 'mp', label: 'Magic points', path: 'system.attribs.mp.value' },
] as const;

export const STATUS_KEYS = ['criticalWounds', 'tempoInsane', 'indefInsane', 'unconscious', 'dying'] as const;
