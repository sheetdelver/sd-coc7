import {
    BaseSystemAdapter,
    type ActorPreparationContext,
    type FoundryActor,
    type PreparedActorData,
    type RollData,
} from '@sheet-delver/sdk';
import { evaluateInvestigator } from '../rules/evaluate';
import type { InvestigatorModel } from '../rules/model';

/** Native Foundry system id. The SheetDelver module id remains `coc7`. */
const NATIVE_SYSTEM_ID = 'CoC7';

export class Coc7Adapter extends BaseSystemAdapter {
    systemId = NATIVE_SYSTEM_ID;

    match(actor: FoundryActor): boolean {
        return actor._stats?.systemId === this.systemId;
    }

    prepareActorData(
        actor: FoundryActor,
        context: Readonly<ActorPreparationContext>,
    ): PreparedActorData {
        const prepared = super.prepareActorData(actor, context);
        prepared.derived = { ...prepared.derived, rules: evaluateInvestigator(actor) };
        return prepared;
    }

    getRollData(actor: PreparedActorData, type: string, key: string): RollData | null {
        const rules = actor.derived?.rules as InvestigatorModel | undefined;
        if (!rules) return null;
        if (type === 'characteristic') {
            const row = rules.characteristics.find((entry) => entry.key === key);
            if (!row || row.value === null) return null;
            return { formula: '1d100', label: `${row.label} (${row.value})`, isAutomated: false };
        }
        if (type === 'skill') {
            const row = rules.skills.find((entry) => entry.id === key);
            if (!row || row.total === null) return null;
            return { formula: '1d100', label: `${row.name} (${row.total})`, isAutomated: false };
        }
        return null;
    }
}
