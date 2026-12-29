import { resolveImage } from '@sheet-delver/sdk';
import type { ActorSheetProps, PageHeaderTheme } from '@sheet-delver/sdk/react';
import { useSDK, useSDKComponents } from '@sheet-delver/sdk/react';
import type { InvestigatorModel } from '../rules/model';
import { InvestigatorSheet, type SheetNote } from './InvestigatorSheet';

/** Paper tokens only. Core owns the header structure and the dashboard link. */
const headerTheme: PageHeaderTheme = {
    background: '#f4ead8',
    foreground: '#3a2e22',
    muted: '#6e5b48',
    border: '#d9cbb6',
    accent: '#6b5344',
    fontFamily: 'var(--font-crimson), Georgia, Palatino, serif',
    headingFontFamily: 'var(--font-imfell), Georgia, Palatino, serif',
};

/** Core's empty-image stand-in. A Foundry portrait is never this path. */
function usableImage(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const path = value.trim();
    if (!path || path === '/placeholder.png' || path.endsWith('/placeholder.png')) return null;
    return path;
}

function tokenImage(actor: { prototypeToken?: unknown }): string | null {
    const token = actor.prototypeToken;
    if (!token || typeof token !== 'object') return null;
    const texture = (token as { texture?: { src?: unknown } }).texture;
    return usableImage(texture?.src);
}

/**
 * Same helper dnd5e uses (`resolveImage` plus the sheet's Foundry base).
 * `useSDK().resolveImageUrl` only prefixes a base after Core's config context
 * is set, so a relative `actor.img` was requested from SheetDelver and the
 * slot fell through to the module icon.
 */
export function portraitUrl(actor: { img?: string | null; prototypeToken?: unknown }, foundryUrl?: string): string {
    const path = usableImage(actor.img) ?? tokenImage(actor) ?? 'icons/svg/mystery-man.svg';
    return resolveImage(path, foundryUrl);
}

export default function Sheet({ actor, isOwner, foundryUrl, onUpdate }: ActorSheetProps) {
    const { foundryUrl: sdkFoundryUrl } = useSDK();
    const { PageHeader } = useSDKComponents();
    const portrait = portraitUrl(actor, foundryUrl || sdkFoundryUrl);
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
                actorId={actor.id}
                worldRevision={typeof actor.worldContextRevision === 'number' ? actor.worldContextRevision : null}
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
