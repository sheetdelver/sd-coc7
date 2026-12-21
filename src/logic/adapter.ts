import {
    BaseSystemAdapter,
    type ActorPreparationContext,
    type FoundryActor,
    type PreparedActorData,
    type RollData,
    type RollDataOptions,
} from '@sheet-delver/sdk';
import { evaluateInvestigator } from '../rules/evaluate';
import type { InvestigatorModel } from '../rules/model';
import { damageLine } from '../rules/shared/weapons';
import { describePool, manualPercentileFormula, netTensDice, poolForAdvantage, rollableDamage } from '../rules/shared/percentile-pool';
import { checkTarget } from '../rules/shared/targets';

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

    getRollData(actor: PreparedActorData, type: string, key: string, options?: RollDataOptions): RollData | null {
        const rules = actor.derived?.rules as InvestigatorModel | undefined;
        if (!rules) return null;
        const pool = tensCount(options);
        const manual = manualPercentileFormula(options?.manualValue);
        if (type === 'improvement') {
            const row = rules.skills.find((entry) => entry.id === key);
            if (!row || row.total === null) return null;
            return { formula: manual ?? '1d100', label: `${row.name} improvement`, isAutomated: false };
        }
        if (type === 'gain') {
            const row = rules.skills.find((entry) => entry.id === key);
            const typed = typeof options?.manualValue === 'number' && Number.isInteger(options.manualValue) && options.manualValue >= 1 && options.manualValue <= 10
                ? String(options.manualValue) : null;
            if (!row) return null;
            return { formula: typed ?? '1d10', label: `${row.name} gain`, isAutomated: false };
        }
        if (type === 'damage') {
            const weapon = rules.weapons.find((entry) => entry.id === key);
            const line = rollableDamage(damageLine(weapon?.damage.normal ?? null, weapon?.damageBonus ?? 'none', rules.resources.damageBonus.formula));
            const typed = typeof options?.manualValue === 'number' && Number.isInteger(options.manualValue) && options.manualValue >= 0
                ? String(options.manualValue) : null;
            const formula = typed ?? line;
            if (!weapon || !formula) return null;
            return { formula, label: `${weapon.name} damage`, isAutomated: false };
        }
        const score = checkTarget(rules, type, key);
        if (!score || score.upward) return null;
        if (pool !== 0) return null;
        const difficulty = typeof options?.difficulty === 'string' ? options.difficulty : 'regular';
        return {
            formula: manual ?? '1d100',
            label: `${score.label} · ${difficulty} · target ${score.value} · ${describePool(pool)}`,
            isAutomated: false,
        };
    }
}

function counted(value: unknown): number | null {
    return typeof value === 'number' && Number.isInteger(value) ? value : null;
}

/** Prefer an explicit 0–2 pair. Otherwise one die from the legacy advantage flag. */
function tensCount(options?: RollDataOptions): number {
    const bonus = counted(options?.bonusDice);
    const penalty = counted(options?.penaltyDice);
    if (bonus !== null || penalty !== null) return netTensDice(bonus ?? 0, penalty ?? 0);
    const pool = poolForAdvantage(options?.advantageMode);
    return pool === 'bonus' ? 1 : pool === 'penalty' ? -1 : 0;
}

