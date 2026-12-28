/** Development-only integration with the selected Core checkout, never a runtime import. */
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createMockModuleRuntime } from '@sheet-delver/sdk/testing';
import { parseRollResult } from '@sheet-delver/sdk';
import type { ModuleServerRequest } from '@sheet-delver/sdk/server';
import { rollCheck } from '../src/server/check-roll';

const core = process.env.SD_CORE_ROOT ?? process.cwd();
const { Roll } = await import(pathToFileURL(resolve(core, 'src/server/core/foundry/Roll.ts')).href);
const runtime = createMockModuleRuntime({ moduleId: 'coc7', documents: { Actor: { investigator: {
    _id: 'investigator', name: 'Fixture Investigator', type: 'character',
    system: { characteristics: { str: { value: 60 } } }, items: [],
} } } });
let evaluations = 0;
runtime.rolls.roll = async (formula, _label, options) => {
    assert.equal(options?.displayChat, false);
    evaluations++;
    const roll = await new Roll(formula).evaluate({ maximize: true });
    return parseRollResult({ rolls: [JSON.stringify(roll.toJSON())] }, formula);
};
let body = { actorId: 'investigator', type: 'characteristic', key: 'str', difficulty: 'regular', bonus: 0, penalty: 0, rollMode: 'publicroll' };
const request: ModuleServerRequest = { method: 'POST', url: '/checks/roll', headers: {},
    json: async <T>() => body as T, runtime, getAccessContext: () => ({ userId: 'player', role: 1, isGM: false, moduleId: 'coc7' }) };
for (const bonus of [0, 1, 2]) {
    body = { ...body, bonus };
    const result = await (await rollCheck(request)).json() as { total: number };
    assert.equal(result.total, bonus === 0 ? 100 : 99, 'actual Core recordings are accepted without rerolling');
}
assert.equal(evaluations, 3);
// Reproducible faces for visual/3D acceptance. The module route supplies all presentation metadata.
body = { ...body, bonus: 2 };
runtime.rolls.roll = async formula => ({ formula, total: 26, rolls: [JSON.stringify({ class: 'Roll',
    formula, evaluated: true, total: 26, dice: [], terms: [{ class: 'Die', number: 4, faces: 10,
        results: [7, 5, 8, 6].map(result => ({ result, active: true })) }] })] });
const result = await (await rollCheck(request)).json() as { total: number };
assert.equal(result.total, 46);
const rows = (await runtime.documents.list('ChatMessage')).rows;
const message = rows.at(-1)!;
const destination = process.argv[2];
assert.ok(destination, 'Pass an isolated output JSON path.');
writeFileSync(destination, JSON.stringify({ ...message, _id: 'percentile', author: 'player', user: 'Investigator',
    isRoll: true, isContentVisible: true, rolls: (message.rolls as string[]).map(roll => JSON.parse(roll)) }));
process.stdout.write('Actual Core evaluator and CoC7 route passed; visual message: ' + destination + '\n');
