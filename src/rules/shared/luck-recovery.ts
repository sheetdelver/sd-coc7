import type { ModuleWorldSnapshot } from '@sheet-delver/sdk';

export interface RecoveryRound { id: string; revision: string; open: boolean; parentRevision?: string | null }
export interface RecoveryAttempt {
    id: string; roundId: string;
    phase: 'checking' | 'ready' | 'recovering' | 'applying' | 'complete';
    startingLuck: number; check?: number; gain?: number; before?: number; after?: number;
}
export interface RecoveryView {
    contextRevision?: number;
    roundReason?: string | null;
    investigators?: { id: string; name: string }[]; page?: number; total?: number;
    enabled: boolean; reason: string | null; keeper: boolean;
    round: RecoveryRound | null; attempt: RecoveryAttempt | null;
}
export function luckRecoverySettings(world?: Readonly<ModuleWorldSnapshot>) {
    const read = (key: string) => {
        const entry = world?.identity.systemId === 'CoC7' ? world.settings[`CoC7.${key}`] : null;
        return entry && entry.status !== 'unavailable' && typeof entry.value === 'boolean' ? entry.value : null;
    };
    return { enabled: read('developmentRollForLuck'), pulp: read('pulpRuleDevelopmentRollLuck') };
}
