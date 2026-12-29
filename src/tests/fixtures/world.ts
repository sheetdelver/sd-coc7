import type { ModuleWorldSnapshot } from '@sheet-delver/sdk';

export function worldFixture(phase = true, marking = true): ModuleWorldSnapshot {
    return { identity: { instanceId: 'fixture', worldId: 'fixture', systemId: 'CoC7', systemVersion: '9.2',
        foundryGeneration: 14, foundryBuild: '371', runtimeEpoch: 1, contextRevision: 1 },
        settings: { 'CoC7.developmentEnabled': { status: 'world', value: phase }, 'CoC7.xpEnabled': { status: 'world', value: marking } } };
}
