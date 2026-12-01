import type { ActorSheetProps } from '@sheet-delver/sdk/react';
import { useSDK } from '@sheet-delver/sdk/react';
import type { InvestigatorModel } from '../rules/model';
import { InvestigatorSheet } from './InvestigatorSheet';

export default function Sheet({ actor, isOwner, onRoll, onUpdate }: ActorSheetProps) {
    const { assetUrl, resolveImageUrl } = useSDK();
    const portrait = actor.img ? resolveImageUrl(actor.img) : assetUrl('icon.svg');
    const model = actor.derived?.rules;
    return (
        <InvestigatorSheet
            name={actor.name}
            portrait={portrait}
            isOwner={isOwner}
            model={isInvestigatorModel(model) ? model : null}
            onRoll={(type, key) => onRoll(type, key)}
            onUpdate={onUpdate}
        />
    );
}

function isInvestigatorModel(value: unknown): value is InvestigatorModel {
    return !!value && typeof value === 'object' && (value as InvestigatorModel).schema === 1 && Array.isArray((value as InvestigatorModel).characteristics);
}
