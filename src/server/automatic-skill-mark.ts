import type { ModuleServerRequest } from '@sheet-delver/sdk/server';
import { evaluateInvestigator } from '../rules/evaluate';
import { developmentSettings } from '../rules/shared/world-settings';
import type { InvestigatorModel } from '../rules/model';

/** A posted success may mark its exact owned Skill. Never toggle or repeat the roll. */
export async function automaticSkillMark(request: ModuleServerRequest, actorId: string, model: InvestigatorModel,
    type: string, key: string): Promise<'marked' | 'unchanged' | 'warning'> {
    const skillId = type === 'skill' ? key : type === 'weapon' ? model.weapons.find(row => row.id === key)?.skillId : null;
    const original = model.skills.find(row => row.id === skillId);
    if (model.type !== 'character' || !original?.canImprove || original.improvement) return 'unchanged';
    try {
        const world = request.runtime.world?.snapshot();
        if (developmentSettings(world).marking !== true) return 'unchanged';
        const owner = { minOwnership: 'owner' as const };
        const actor = await request.runtime.documents.get('Actor', actorId, owner);
        if (!actor) return 'unchanged';
        const skill = evaluateInvestigator(actor).skills.find(row => row.id === skillId);
        if (!skill?.canImprove || skill.improvement) return 'unchanged';
        request.runtime.world!.assertRevision(world!.identity.contextRevision);
        await request.runtime.documents.items.update({ type: 'Actor', id: actorId }, skill.id,
            { 'system.flags.developement': true }, owner);
        return 'marked';
    } catch {
        // The chat card already exists. A failed mark must not become a failed
        // roll response inviting another evaluation or duplicate message.
        return 'warning';
    }
}
