import assert from 'node:assert/strict';
import { createMockModuleRuntime } from '@sheet-delver/sdk/testing';
import type { ModuleServerRequest } from '@sheet-delver/sdk/server';
import { investigatorAction } from '../server/investigator-action';
import { evaluateInvestigator } from '../rules/evaluate';
import { actionState } from '../rules/shared/actions';
import { worldFixture } from './fixtures/world';

const source = { _id: 'ada', name: 'Ada', type: 'character', system: {
    characteristics: { str: { value: 50 } },
    attribs: { hp: { value: 13, max: 13 }, san: { value: 40, max: 99, dailyLoss: 2, dailyLimit: 5 }, lck: { value: 20 } },
    conditions: { criticalWounds: { value: false } },
}, items: [{ _id: 'skill', name: 'Practice', type: 'skill', system: { adjustments: { base: 88, experience: 0 }, flags: { developement: true } } }] };
function fixture(action: Record<string, unknown>, dice = [95, 5, 8]) {
    const actor = structuredClone(source);
    const runtime = createMockModuleRuntime({ moduleId: 'coc7', world: worldFixture() });
    const calls: { reads: unknown[]; writes: Record<string, unknown>[]; itemWrites: unknown[]; rolls: string[]; chats: unknown[] } = { reads: [], writes: [], itemWrites: [], rolls: [], chats: [] };
    runtime.documents.get = async (_type, _id, opts) => { calls.reads.push(opts); return actor; };
    runtime.documents.patch = async (_type, _id, updates, opts) => { assert.equal(opts?.minOwnership, 'owner'); calls.writes.push(updates); return actor; };
    runtime.documents.items.update = async (parent, id, updates, opts) => { assert.equal(parent.id, 'ada'); assert.equal(opts?.minOwnership, 'owner'); calls.itemWrites.push({ id, updates }); return {}; };
    runtime.rolls.roll = async (formula) => {
        calls.rolls.push(formula);
        const total = dice.shift()!;
        const [count, faces] = formula.split('d').map(Number);
        const values = count === 1 ? [total] : [Math.floor(total / 2), Math.ceil(total / 2)];
        return { formula, total, rolls: [JSON.stringify({ class: 'Roll', formula, evaluated: true, total, terms: [{ class: 'Die', number: count, faces, evaluated: true, results: values.map(result => ({ result, active: true })) }] })] };
    };
    runtime.chat.card = async card => { calls.chats.push(card); return {}; };
    const body = { actorId: 'ada', expected: actionState(evaluateInvestigator(actor)), action };
    const request: ModuleServerRequest = { method: 'POST', url: '/', headers: {}, json: async <T>() => body as T, runtime, getAccessContext: () => ({ userId: 'player', role: 1, isGM: false, moduleId: 'coc7' }) };
    return { actor, runtime, body, request, calls };
}
const loss = fixture({ kind: 'sanity-loss', amount: 10 });
assert.equal((await investigatorAction(loss.request)).status, 200);
assert.deepEqual(loss.calls.writes, [{ 'system.attribs.san.value': 30, 'system.attribs.san.dailyLoss': 12, 'system.conditions.indefInsane.value': true }]);
assert.ok(loss.calls.reads.every((opts: any) => opts.minOwnership === 'owner'));
const wound = fixture({ kind: 'damage', amount: 6 });
await investigatorAction(wound.request);
assert.deepEqual(wound.calls.writes, [{ 'system.attribs.hp.value': 7 }]);
const develop = fixture({ kind: 'develop', key: 'skill', rollMode: 'gmroll' });
assert.equal((await investigatorAction(develop.request)).status, 200);
assert.deepEqual(develop.calls.rolls, ['1d100', '1d10', '2d6']);
assert.deepEqual(develop.calls.writes, [{ 'system.attribs.san.value': 48 }]);
assert.deepEqual(develop.calls.itemWrites, [{ id: 'skill', updates: { 'system.flags.developement': false, 'system.adjustments.experience': 5 } }], 'embedded update never replaces sibling items');
assert.equal(develop.calls.chats.length, 1);
assert.equal(source.items[0].system.adjustments.experience, 0, 'planning preserves source');
const failed = fixture({ kind: 'develop', key: 'skill', rollMode: 'selfroll' }, [20]);
await investigatorAction(failed.request);
assert.deepEqual(failed.calls.rolls, ['1d100']);
assert.deepEqual(failed.calls.writes, []);
assert.deepEqual(failed.calls.itemWrites, [{ id: 'skill', updates: { 'system.flags.developement': false } }]);
for (const action of [
    { kind: 'develop', key: 'absent', rollMode: 'publicroll' }, { kind: 'develop', key: 'skill', rollMode: 'blindroll' },
    { kind: 'vital', key: 'hp', value: -1 }, { kind: 'vital', key: '__proto__', value: 2 },
    { kind: 'condition', key: 'ownership.default', value: true }, { kind: 'damage', amount: '10' },
    { kind: 'luck', type: 'sanity', key: 'san', roll: 60, difficulty: 'regular', pushed: false },
    { kind: 'luck', type: 'characteristic', key: 'str', roll: 60, difficulty: 'regular', pushed: true },
    { kind: 'patch', updates: { ownership: { default: 3 } } },
]) {
    const test = fixture(action);
    assert.equal((await investigatorAction(test.request)).status, 400);
    assert.equal(test.calls.writes.length, 0);
    assert.equal(test.calls.rolls.length, 0);
}
const stale = fixture({ kind: 'vital', key: 'hp', value: 12 });
stale.actor.system.attribs.hp.value = 10;
assert.equal((await investigatorAction(stale.request)).status, 409);
assert.equal(stale.calls.writes.length, 0);
const retired = fixture({ kind: 'develop', key: 'skill', rollMode: 'publicroll' });
const draw = retired.runtime.rolls.roll;
retired.runtime.rolls.roll = async (...args) => { const result = await draw(...args); retired.actor.system.attribs.hp.value = 10; return result; };
assert.equal((await investigatorAction(retired.request)).status, 409);
assert.equal(retired.calls.writes.length, 0);
assert.equal(retired.calls.chats.length, 0);
const denied = fixture({ kind: 'develop', key: 'skill', rollMode: 'publicroll' });
denied.runtime.documents.get = async () => null;
assert.equal((await investigatorAction(denied.request)).status, 404);
assert.equal(denied.calls.rolls.length, 0);
const writeFailed = fixture({ kind: 'develop', key: 'skill', rollMode: 'publicroll' });
writeFailed.runtime.documents.items.update = async () => { throw Error('write failed'); };
await assert.rejects(investigatorAction(writeFailed.request), /write failed/);
assert.equal(writeFailed.calls.chats.length, 0, 'no success card for failed writes');
const chatFailed = fixture({ kind: 'develop', key: 'skill', rollMode: 'publicroll' });
chatFailed.runtime.chat.card = async () => { throw Error('chat failed'); };
const acknowledged = await (await investigatorAction(chatFailed.request)).json() as { ok: boolean; chatWarning: boolean };
assert.equal(acknowledged.ok, true);
assert.equal(acknowledged.chatWarning, true);
assert.equal(chatFailed.calls.writes.length, 1);
console.log('coc7 investigator action: PASS');

const partial = fixture({ kind: 'develop', key: 'skill', rollMode: 'publicroll' });
partial.runtime.documents.patch = async () => { throw Error('Sanity write failed'); };
const partialResponse = await (await investigatorAction(partial.request)).json() as { ok: boolean; partial: boolean; message: string };
assert.equal(partialResponse.ok, true);
assert.equal(partialResponse.partial, true);
assert.match(partialResponse.message, /development saved/);
assert.equal(partial.calls.itemWrites.length, 1, 'committed development is never replayed');

for (const phase of [false, null]) {
    const test = fixture({ kind: 'develop', key: 'skill', rollMode: 'publicroll' });
    const world = worldFixture(false);
    if (phase === null) world.settings = {};
    test.runtime.world = createMockModuleRuntime({ world }).world;
    assert.equal((await investigatorAction(test.request)).status, 400);
    assert.deepEqual(test.calls.rolls, [], 'closed or unknown phase never rolls or writes');
    assert.deepEqual(test.calls.itemWrites, []);
}
for (const isGM of [false, true]) {
    const test = fixture({ kind: 'mark', key: 'skill', value: false });
    test.runtime.world = createMockModuleRuntime({ world: worldFixture(false, false) }).world;
    test.request.getAccessContext = () => ({ userId: 'player', role: isGM ? 4 : 1, isGM, moduleId: 'coc7' });
    assert.equal((await investigatorAction(test.request)).status, isGM ? 200 : 403, 'manual Keeper override retains owner-bound writes');
    assert.equal(test.calls.itemWrites.length, isGM ? 1 : 0);
}
const changedPhase = fixture({ kind: 'develop', key: 'skill', rollMode: 'publicroll' });
changedPhase.runtime.world!.assertRevision = () => { throw Error('World context changed'); };
await assert.rejects(investigatorAction(changedPhase.request), /World context changed/);
assert.deepEqual(changedPhase.calls.itemWrites, [], 'phase changes during rolls prevent mutation');


// Luck corrections share native setLuck's maximum without modifying source reads.
for (const [value, saved] of [[98, 98], [99, 99], [100, 99], [120, 99]]) {
    const test = fixture({ kind: 'vital', key: 'luck', value });
    assert.equal((await investigatorAction(test.request)).status, 200);
    assert.deepEqual(test.calls.writes, [{ 'system.attribs.lck.value': saved }]);
}
for (const [roll, malfunction, expected] of [[95, 90, 400], [90, 90, 400], [89, 90, 200], [100, 90, 400]]) {
    const test = fixture({ kind: 'luck', type: 'weapon', key: 'gun', roll, difficulty: 'regular', pushed: false });
    test.actor.items[0].system.adjustments.base = 80;
    test.actor.items.push({ _id: 'gun', name: 'Test gun', type: 'weapon', system: { skill: { main: { id: 'skill' } }, malfunction } } as unknown as (typeof source.items)[number]);
    test.body.expected = actionState(evaluateInvestigator(test.actor));
    assert.equal((await investigatorAction(test.request)).status, expected);
    assert.deepEqual(test.calls.writes, expected === 200 ? [{ 'system.attribs.lck.value': 11 }] : [], 'malfunctions/fumbles cannot consume Luck');
}
