import { createHash } from 'node:crypto';
import type { ModuleServerRequest } from '@sheet-delver/sdk/server';

// Coordinate module-owned writes and round transitions in this Core process.
// Native clients and other Core instances are outside this queue.
const queues = new Map<string, Promise<void>>();
export async function withInvestigatorWorld<T>(request: ModuleServerRequest, run: () => Promise<T>): Promise<T> {
    const world = request.runtime.world?.snapshot();
    if (!world) return run();
    const key = createHash('sha256').update(JSON.stringify([request.runtime.moduleId, world.identity.instanceId, world.identity.worldId])).digest('hex');
    const prior = queues.get(key) ?? Promise.resolve();
    const work = prior.then(() => { request.runtime.world!.assertRevision(world.identity.contextRevision); return run(); });
    const tail = work.then(() => {}, () => {});
    queues.set(key, tail);
    try { return await work; } finally { if (queues.get(key) === tail) queues.delete(key); }
}
