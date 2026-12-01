/** Read source documents without inventing missing numbers. */

export function asRecord(value: unknown): Record<string, unknown> | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    return value as Record<string, unknown>;
}

export function finiteNumber(value: unknown): number | null {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** A plain integer string. Formulas and blanks stay unresolved. */
export function integerString(value: unknown): number | null {
    if (typeof value !== 'string' || !/^[+-]?\d+$/.test(value.trim())) return null;
    return Number(value.trim());
}

export function text(value: unknown): string | null {
    return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

export function flag(value: unknown): boolean | null {
    return typeof value === 'boolean' ? value : null;
}
