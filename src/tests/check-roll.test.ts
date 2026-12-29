import assert from 'node:assert/strict';
import { createMockModuleRuntime } from '@sheet-delver/sdk/testing';
import type { ChatCard } from '@sheet-delver/sdk';
import type { ModuleServerRequest, ChatPostOptions, RollResult } from '@sheet-delver/sdk/server';
import { rollCheck } from '../server/check-roll';
import { worldFixture } from './fixtures/world';

const actor = { _id: 'investigator', name: 'Fixture Investigator', type: 'character',
    system: { characteristics: { str: { value: 60 } } },
    items: [{ _id: 'practice', name: 'Fixture skill', type: 'skill', system: { adjustments: { base: 40 } } }] };
const originalActor = structuredClone(actor);
const body = { actorId: 'investigator', type: 'characteristic', key: 'str', difficulty: 'regular', bonus: 0, penalty: 0, rollMode: 'publicroll' };
function draw(formula: string, faces: number, values: number[]): RollResult {
    const total = values.reduce((a, b) => a + b, 0);
    return { formula, total, rolls: [JSON.stringify({ class: 'Roll', formula, evaluated: true, total,
        dice: [], terms: [{ class: 'Die', faces, number: values.length, evaluated: true,
            results: values.map(result => ({ result, active: true })) }] })] };
}
function fixture(overrides: Record<string, unknown> = {}, isGM = false) {
    const runtime = createMockModuleRuntime({ moduleId: 'coc7', world: worldFixture(), documents: { Actor: { investigator: actor } } });
    const marks: unknown[] = [];
    runtime.documents.items.update = async (parent, id, updates, options) => { marks.push({ parent, id, updates, options }); return {}; };
    const posts: { card: ChatCard; options?: ChatPostOptions }[] = [];
    const evaluations: string[] = [];
    const result = { current: draw('1d100', 100, [45]) };
    const serialize = runtime.chat.card;
    runtime.chat.card = async (card, options) => { await serialize(card, options); posts.push({ card, options }); return {}; };
    runtime.rolls.roll = async (formula, _label, options) => {
        assert.equal(options?.displayChat, false);
        evaluations.push(formula);
        return result.current;
    };
    const request: ModuleServerRequest = { method: 'POST', url: '/checks/roll', headers: {},
        json: async <T>() => ({ ...body, ...overrides }) as T, runtime,
        getAccessContext: () => ({ userId: 'player', role: isGM ? 4 : 1, isGM, moduleId: 'coc7' }) };
    return { request, runtime, posts, evaluations, result, marks };
}

const normal = fixture();
const normalResponse = await rollCheck(normal.request);
assert.equal(normalResponse.status, 200);
assert.equal((await normalResponse.json() as { total: number }).total, normal.posts[0].card.result?.total,
    'HTTP feedback and the posted card share the same evaluated total');
assert.equal(normal.posts[0].card.result?.total, 45, 'one computed total must accompany the recorded dice');
assert.equal(normal.posts[0].card.result?.outcome?.label, 'Regular success');
assert.deepEqual(normal.evaluations, ['1d100']);
assert.equal(normal.posts.length, 1);
assert.equal(normal.posts[0].card.evaluatedRolls?.length, 1);
assert.equal(normal.posts[0].card.diceAppearance, undefined);
assert.deepEqual(normal.posts[0].options, { rollMode: 'publicroll', speaker: { actor: 'investigator', alias: 'Fixture Investigator' } });


for (const [value, degree, success] of [[1, 'critical', true], [10, 'extreme', true],
    [20, 'hard', true], [45, 'regular', true], [80, 'failure', false], [100, 'fumble', false]] as const) {
    const test = fixture();
    test.result.current = draw('1d100', 100, [value]);
    const response = await (await rollCheck(test.request)).json() as { total: number; grade: { degree: string; success: boolean } };
    assert.equal(response.total, value);
    assert.equal(response.grade.degree, degree);
    assert.equal(response.grade.success, success);
    assert.equal(test.posts[0].card.result?.outcome?.tone, success ? 'success' : 'failure');
    assert.deepEqual(test.evaluations, ['1d100']);
}
const hard = fixture({ difficulty: 'hard' });
await rollCheck(hard.request);
assert.equal(hard.posts[0].card.result?.outcome?.label, 'Regular — below hard difficulty');
assert.equal(hard.posts[0].card.result?.outcome?.tone, 'failure');
const cancelled = fixture({ bonus: 2, penalty: 2 });
await rollCheck(cancelled.request);
assert.deepEqual(cancelled.evaluations, ['1d100']);
for (const [bonus, penalty, faces, expected, kept] of [
    [1, 0, [1, 1, 5], 40, 1], [0, 1, [1, 1, 5], 100, 0],
    [1, 0, [1, 1, 1], 100, 0], [2, 0, [7, 5, 8, 6], 46, 0],
    [0, 2, [7, 5, 8, 6], 76, 1], [2, 1, [10, 10, 1], 9, 1],
] as const) {
    const test = fixture({ bonus, penalty });
    const formula = `${faces.length}d10`;
    test.result.current = draw(formula, 10, [...faces]);
    const original = structuredClone(test.result.current);
    const response = await (await rollCheck(test.request)).json() as { total: number };
    assert.equal(response.total, expected);
    assert.deepEqual(test.evaluations, [formula], 'one evaluation per check');
    assert.equal(test.posts.length, 1, 'one chat post per check');
    const card = test.posts[0].card;
    assert.equal(card.result?.total, expected);
    assert.equal(card.result?.breakdown?.findIndex(row => row.state === 'kept'), kept);
    assert.equal(card.result?.breakdown?.filter(row => row.state === 'kept').length, 1);
    assert.deepEqual(card.evaluatedRolls, original.rolls, 'recorded dice remain untouched');
    assert.deepEqual(test.result.current, original);
    assert.deepEqual(card.diceAppearance, faces.map((_, dieIndex) => ({ rollIndex: 0, dieIndex,
        kind: dieIndex === 0 ? 'percentile-units' : 'percentile-tens', zeroFace: 1 })));
    assert.equal(card.rolls, undefined, 'no separate native-total summaries');
}
for (const rollMode of ['publicroll', 'gmroll', 'blindroll', 'selfroll']) for (const isGM of [false, true]) {
    const test = fixture({ rollMode }, isGM);
    const response = await (await rollCheck(test.request)).json();
    assert.equal(test.posts[0].options?.rollMode, rollMode);
    if (rollMode === 'blindroll' && !isGM) assert.deepEqual(response, { ok: true, hidden: true });
    else assert.equal((response as { total: number }).total, 45);
}
for (const manual of [1, 46, 100]) {
    const test = fixture({ manual, bonus: 2 });
    await rollCheck(test.request);
    assert.deepEqual(test.evaluations, []);
    assert.equal(test.posts[0].card.result?.total, manual);
    assert.equal(test.posts[0].card.evaluatedRolls, undefined);
    assert.equal(test.posts[0].card.diceAppearance, undefined);
    assert.equal(test.posts[0].card.result?.breakdown, undefined, 'do not invent manually entered dice');
}
for (const overrides of [
    ...[null, '46', 0, 101, 1.5, NaN].map(manual => ({ manual })),
    { bonus: 3 }, { penalty: -1 }, { difficulty: 'impossible' }, { rollMode: 'everyone' },
    { key: 'missing' }, { type: 'damage' }, { actorId: '' }, { type: '' },
]) {
    const test = fixture(overrides);
    assert.notEqual((await rollCheck(test.request)).status, 200);
    assert.deepEqual(test.evaluations, []);
    assert.equal(test.posts.length, 0);
}
const get = fixture(); get.request.method = 'GET';
assert.notEqual((await rollCheck(get.request)).status, 200);
assert.deepEqual(get.evaluations, []);
const missing = fixture({ actorId: 'missing' });
assert.equal((await rollCheck(missing.request)).status, 404);
assert.deepEqual(missing.evaluations, []);
const denied = fixture();
denied.runtime.documents.get = async () => { throw Error('Access denied'); };
await assert.rejects(rollCheck(denied.request), /Access denied/);
assert.deepEqual(denied.evaluations, []);
assert.equal(denied.posts.length, 0);
for (const corrupt of [
    (roll: Record<string, any>) => { roll.terms[0].results[0].result = 101; },
    (roll: Record<string, any>) => { roll.terms[0].results[0].active = false; },
    (roll: Record<string, any>) => { roll.terms[0].results[0].discarded = true; },
    (roll: Record<string, any>) => { roll.terms[0].number = 2; },
    (roll: Record<string, any>) => { roll.terms[0].modifiers = ['kh']; },
    (roll: Record<string, any>) => { roll.terms[0].results.push({ result: 45 }); },
    (roll: Record<string, any>) => { roll.total = 50; },
    (roll: Record<string, any>) => { roll.evaluated = false; },
    (roll: Record<string, any>) => { roll.dice = [roll.terms[0]]; },
]) {
    const test = fixture();
    const raw = JSON.parse(test.result.current.rolls![0]); corrupt(raw);
    test.result.current.rolls = [JSON.stringify(raw)];
    assert.equal((await rollCheck(test.request)).status, 500);
    assert.equal(test.posts.length, 0);
    assert.equal(test.evaluations.length, 1, 'never reroll corrupt recordings');
}
for (const rolls of [undefined, [], ['not json'], ['{}'], [normal.result.current.rolls![0], normal.result.current.rolls![0]]]) {
    const test = fixture(); test.result.current.rolls = rolls;
    assert.equal((await rollCheck(test.request)).status, 500);
    assert.equal(test.posts.length, 0);
}
const retired = fixture(); let attempts = 0;
retired.runtime.chat.card = async () => { attempts++; throw Error('World context changed'); };
await assert.rejects(rollCheck(retired.request), /World context changed/);
assert.equal(attempts, 1); assert.equal(retired.evaluations.length, 1);
const development = fixture({ type: 'improvement', key: 'practice' });
assert.equal((await rollCheck(development.request)).status, 400, 'generic checks cannot bypass the development phase');
assert.deepEqual(development.evaluations, []);
const spoofed = fixture({ total: 1, target: 999, grade: 'critical', isGM: true, rollMode: 'blindroll' });
assert.deepEqual(await (await rollCheck(spoofed.request)).json(), { ok: true, hidden: true });
assert.equal(spoofed.posts[0].card.result?.total, 45);
assert.equal(spoofed.posts[0].card.result?.outcome?.label, 'Regular success');
assert.deepEqual(actor, originalActor, 'check evaluation does not mutate the Actor');
console.log('CoC7 structured check route: PASS (grades, pools, manual, visibility, failures)');

for (const [roll, difficulty, mode, expected] of [
    [20, 'regular', 'publicroll', 1], [20, 'hard', 'gmroll', 1], [30, 'hard', 'publicroll', 0],
    [90, 'regular', 'publicroll', 0], [20, 'regular', 'blindroll', 0],
] as const) {
    const test = fixture({ type: 'skill', key: 'practice', difficulty, rollMode: mode });
    test.result.current = draw('1d100', 100, [roll]);
    assert.equal((await rollCheck(test.request)).status, 200);
    assert.equal(test.marks.length, expected);
    if (expected) assert.deepEqual(test.marks[0], { parent: { type: 'Actor', id: 'investigator' }, id: 'practice',
        updates: { 'system.flags.developement': true }, options: { minOwnership: 'owner' } });
    assert.equal(test.posts.length, 1); assert.equal(test.evaluations.length, 1);
}
for (const scenario of ['disabled', 'unknown', 'unowned', 'already-marked', 'noxpgain', 'write-failure', 'phase-change']) {
    const test = fixture({ type: 'skill', key: 'practice', manual: 20 });
    if (scenario === 'disabled') test.runtime.world = createMockModuleRuntime({ world: worldFixture(false, false) }).world;
    if (scenario === 'unknown') test.runtime.world = undefined;
    const read = test.runtime.documents.get;
    test.runtime.documents.get = async (...args) => {
        if (scenario === 'unowned' && args[2]?.minOwnership === 'owner') return null;
        const source = await read(...args) as typeof actor;
        if (scenario === 'already-marked' || scenario === 'noxpgain') Object.assign(source.items[0].system,
            scenario === 'already-marked' ? { flags: { developement: true } } : { properties: { noxpgain: true } });
        return source;
    };
    if (scenario === 'write-failure') test.runtime.documents.items.update = async () => { throw Error('write failed'); };
    if (scenario === 'phase-change') test.runtime.world!.assertRevision = () => { throw Error('World context changed'); };
    const result = await (await rollCheck(test.request)).json() as { ok: boolean; developmentMark: string };
    assert.equal(result.ok, true, scenario);
    assert.equal(result.developmentMark, ['write-failure', 'phase-change'].includes(scenario) ? 'warning' : 'unchanged');
    assert.deepEqual(test.marks, []);
    assert.equal(test.posts.length, 1, 'marking failure does not repeat or discard the roll');
}
for (const exactId of [true, false]) {
    const test = fixture({ type: 'weapon', key: 'weapon', manual: 20 });
    const read = test.runtime.documents.get;
    test.runtime.documents.get = async (...args) => {
        const source = await read(...args) as Record<string, unknown>;
        source.items = [...source.items as unknown[], { _id: 'weapon', type: 'weapon', name: 'Fixture weapon',
            system: { skill: { main: { id: exactId ? 'practice' : 'absent', name: 'Fixture skill' } } } }];
        return source;
    };
    assert.equal((await rollCheck(test.request)).status, exactId ? 200 : 400);
    assert.equal(test.posts.length, exactId ? 1 : 0, 'stale weapon link cannot roll against a name substitute');
    assert.equal(test.marks.length, exactId ? 1 : 0, 'automatic weapon marking requires an exact linked Skill ID');
}
