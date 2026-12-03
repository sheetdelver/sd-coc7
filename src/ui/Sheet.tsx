import type { ActorSheetProps, PageHeaderTheme } from '@sheet-delver/sdk/react';
import { useSDK, useSDKComponents } from '@sheet-delver/sdk/react';
import type { InvestigatorModel } from '../rules/model';
import { InvestigatorSheet, type SheetNote } from './InvestigatorSheet';

/** Paper tokens only. Core owns the header structure and the dashboard link. */
const headerTheme: PageHeaderTheme = {
    background: '#f7f1e6',
    foreground: '#2c241c',
    muted: '#6e6458',
    border: '#e4d9c8',
    accent: '#6b5344',
    fontFamily: 'Georgia, "Iowan Old Style", Palatino, serif',
    headingFontFamily: 'Georgia, "Iowan Old Style", Palatino, serif',
};

export default function Sheet({ actor, isOwner, onRoll, onUpdate }: ActorSheetProps) {
    const { assetUrl, resolveImageUrl } = useSDK();
    const { PageHeader } = useSDKComponents();
    const portrait = actor.img ? resolveImageUrl(actor.img) : assetUrl('icon.svg');
    const model = actor.derived?.rules;
    return (
        <>
            <PageHeader context={actor.name} theme={headerTheme} />
            <InvestigatorSheet
                name={actor.name}
                portrait={portrait}
                isOwner={isOwner}
                notes={readNotes(actor.system)}
                model={isInvestigatorModel(model) ? model : null}
                onRoll={(type, key) => onRoll(type, key)}
                onUpdate={onUpdate}
            />
        </>
    );
}

function isInvestigatorModel(value: unknown): value is InvestigatorModel {
    return !!value && typeof value === 'object' && (value as InvestigatorModel).schema === 1 && Array.isArray((value as InvestigatorModel).characteristics);
}

function readNotes(system: unknown): SheetNote[] {
    if (!system || typeof system !== 'object') return [];
    const record = system as Record<string, unknown>;
    const infos = record.infos && typeof record.infos === 'object' ? record.infos as Record<string, unknown> : null;
    const notes: SheetNote[] = [];
    for (const [key, label] of [['residence', 'Residence'], ['birthplace', 'Birthplace'], ['organization', 'Organization']] as const) {
        const value = plain(infos?.[key]);
        if (value) notes.push({ label, text: value });
    }
    const story = plain(record.backstory);
    if (story) notes.push({ label: 'Backstory', text: story });
    if (Array.isArray(record.biography)) {
        for (const entry of record.biography) {
            if (!entry || typeof entry !== 'object') continue;
            const row = entry as Record<string, unknown>;
            const text = plain(row.value);
            if (text) notes.push({ label: plain(row.title) ?? 'Note', text });
        }
    }
    return notes;
}

function plain(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const text = value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
    return text || null;
}
