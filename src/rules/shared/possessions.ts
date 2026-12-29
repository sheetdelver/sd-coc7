import { asRecord, finiteNumber, text } from './source';

export interface Money {
    cash: string | null;
    assets: string | null;
    spendingLevel: string | null;
}

export interface CreditBand {
    name: string | null;
    min: number | null;
    max: number | null;
}

export interface Possession {
    id: string;
    kind: 'item' | 'armor' | 'spell' | 'talent' | 'status' | 'book';
    name: string;
    detail: string | null;
}

const KINDS = ['item', 'armor', 'spell', 'talent', 'status', 'book'] as const;

function bandNumber(value: unknown): number | null {
    return finiteNumber(value) ?? (typeof value === 'string' && /^-?\d+$/.test(value.trim()) ? Number(value.trim()) : null);
}

/** Stored credit-rating rows only. No default ladder is invented. */
export function readCreditBands(system: unknown): CreditBand[] {
    const values = asRecord(asRecord(system)?.monetary)?.values;
    if (!Array.isArray(values)) return [];
    return values.flatMap((entry) => {
        const row = asRecord(entry);
        if (!row) return [];
        return [{ name: text(row.name), min: bandNumber(row.min), max: bandNumber(row.max) }];
    });
}

export function readMoney(system: unknown): Money {
    const monetary = asRecord(asRecord(system)?.monetary);
    return {
        cash: text(monetary?.cash),
        assets: text(monetary?.assets),
        spendingLevel: text(monetary?.spendingLevel),
    };
}

/** Names and stored quantities only. Description html is not copied onto the sheet. */
export function readPossessions(items: unknown): Possession[] {
    if (!Array.isArray(items)) return [];
    const rows: Possession[] = [];
    for (const item of items) {
        const record = asRecord(item);
        const kind = KINDS.find((entry) => entry === record?.type);
        if (!record || !kind) continue;
        const system = asRecord(record.system);
        const quantity = finiteNumber(system?.quantity);
        const flags = asRecord(system?.flags);
        const marks = [
            flags?.phobia === true ? 'phobia' : null,
            flags?.mania === true ? 'mania' : null,
        ].filter((entry): entry is string => entry !== null);
        const detail = quantity !== null ? `Quantity ${quantity}` : marks.length > 0 ? marks.join(', ') : null;
        rows.push({
            id: text(record._id) ?? text(record.name) ?? kind,
            kind,
            name: text(record.name) ?? kind,
            detail,
        });
    }
    return rows;
}
