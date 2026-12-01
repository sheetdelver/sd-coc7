import {
    BaseSystemAdapter,
    type ActorPreparationContext,
    type FoundryActor,
    type PreparedActorData,
} from '@sheet-delver/sdk';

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
        return super.prepareActorData(actor, context);
    }
}
