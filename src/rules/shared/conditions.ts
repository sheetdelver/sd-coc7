import { asRecord, flag } from './source';

export interface ConditionScore {
    key: string;
    label: string;
    value: boolean;
    detail: string | null;
}

const CONDITIONS: { key: string; label: string; path: string }[] = [
    { key: 'prone', label: 'Prone', path: 'prone' },
    { key: 'unconscious', label: 'Unconscious', path: 'unconscious' },
    { key: 'criticalWounds', label: 'Major wound', path: 'criticalWounds' },
    { key: 'dying', label: 'Dying', path: 'dying' },
    { key: 'dead', label: 'Dead', path: 'dead' },
    { key: 'tempoInsane', label: 'Temporary insanity', path: 'tempoInsane' },
    { key: 'indefInsane', label: 'Indefinite insanity', path: 'indefInsane' },
];

export function readConditions(system: unknown): ConditionScore[] {
    const conditions = asRecord(asRecord(system)?.conditions);
    return CONDITIONS.map((entry) => {
        const block = asRecord(conditions?.[entry.path]);
        const duration = entry.key === 'tempoInsane' && typeof block?.duration === 'number' ? `${block.duration}` : null;
        return {
            key: entry.key,
            label: entry.label,
            value: flag(block?.value) === true,
            detail: duration,
        };
    });
}

export interface WoundResult {
    ok: true;
    hp: number;
    majorWound: boolean;
    unconscious: boolean;
    dying: boolean;
    dead: boolean;
}

/** One hit. A major wound is at least half of maximum hit points. Zero hit points is unconscious. */
export function applyDamage(current: number | null, maximum: number | null, damage: number, existingMajorWound = false): WoundResult | { ok: false; reason: string } {
    if (current === null) return { ok: false, reason: 'Current hit points are not stored.' };
    if (maximum === null || maximum <= 0) return { ok: false, reason: 'Maximum hit points are not stored.' };
    if (!Number.isSafeInteger(damage) || damage < 0) return { ok: false, reason: 'Damage is a whole number of zero or more.' };
    const hp = Math.max(0, current - damage);
    const majorWound = maximum !== null && maximum > 0 && damage >= Math.ceil(maximum / 2) && damage > 0;
    const unconscious = hp === 0 && damage > 0;
    return { ok: true, hp, majorWound, unconscious, dying: unconscious && (majorWound || existingMajorWound), dead: damage >= maximum };
}
