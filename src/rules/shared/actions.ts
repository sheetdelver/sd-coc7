import type { InvestigatorModel } from '../model';

/** Relevant source-derived values only. This is a stale-draft guard, not authorization. */
export function actionState(model: InvestigatorModel) {
    return { type: model.type, resources: model.resources, skills: model.skills,
        characteristics: model.characteristics, weapons: model.weapons, conditions: model.conditions };
}

export type InvestigatorAction =
    | { kind: 'vital'; key: 'hp' | 'mp' | 'san' | 'luck'; value: number }
    | { kind: 'condition'; key: string; value: boolean }
    | { kind: 'mark'; key: string; value: boolean }
    | { kind: 'sanity-loss' | 'damage'; amount: number }
    | { kind: 'luck'; type: string; key: string; roll: number; difficulty: 'regular' | 'hard' | 'extreme'; pushed: boolean }
    | { kind: 'develop'; key: string; rollMode: 'publicroll' | 'gmroll' | 'selfroll' };
