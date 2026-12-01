import type { ActorSheetProps } from '@sheet-delver/sdk/react';
import { useSDK } from '@sheet-delver/sdk/react';

export default function Sheet({ actor, isOwner }: ActorSheetProps) {
    const { assetUrl, resolveImageUrl } = useSDK();
    const portrait = actor.img ? resolveImageUrl(actor.img) : assetUrl('icon.svg');

    return (
        <section className="sheet-root flex items-center gap-4">
            <img className="sheet-portrait" src={portrait} alt="" />
            <div className="flex flex-col gap-1">
                <p className="sheet-kicker text-xs uppercase tracking-wide">Pre-release placeholder</p>
                <h1 className="text-2xl font-bold">{actor.name}</h1>
                <p className="sheet-type">{actor.type}</p>
                <p className="sheet-access">{isOwner ? 'Owner' : 'Observer'}</p>
                <p className="sheet-note">Characteristics, skills, and rolls are not implemented.</p>
            </div>
        </section>
    );
}
