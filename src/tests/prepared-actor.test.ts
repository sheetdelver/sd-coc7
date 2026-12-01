import { strict as assert } from 'node:assert';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { ActorPreparationContext, FoundryActor } from '@sheet-delver/sdk';
import { Coc7Adapter } from '../logic/adapter';

const context: Readonly<ActorPreparationContext> = Object.freeze({
    worldEpoch: 1,
    sourceRevision: 1,
    systemId: 'CoC7',
    systemVersion: '9.2',
    moduleId: 'coc7',
    moduleVersion: '0.0.1',
});

export function run(): void {
    const source = {
        _id: 'investigator',
        name: 'Placeholder Investigator',
        type: 'character',
        img: 'icons/investigator.webp',
        system: {
            characteristics: { str: { value: 40 } },
            attribs: { hp: { value: 8, max: 12 } },
        },
        items: [
            { _id: 'note', name: 'Pocket notebook', type: 'item', system: {} },
        ],
        effects: [],
        _stats: { systemId: 'CoC7' },
    } as unknown as FoundryActor;

    const adapter = new Coc7Adapter();
    assert.equal(adapter.systemId, 'CoC7');
    assert.equal(adapter.match(source), true);
    assert.equal(adapter.match({ ...source, _stats: { systemId: 'coc7' } } as FoundryActor), false);

    const prepared = adapter.prepareActorData(source, context);
    assert.equal(prepared._id, 'investigator');
    assert.equal(prepared.id, 'investigator');
    assert.equal(prepared.name, 'Placeholder Investigator');
    assert.equal((prepared.system as { characteristics: { str: { value: number } } }).characteristics.str.value, 40);
    const rules = prepared.derived.rules as { characteristics: { key: string; value: number | null; half: number | null }[] };
    assert.equal(rules.characteristics.find((row) => row.key === 'str')?.value, 40);
    assert.equal(rules.characteristics.find((row) => row.key === 'str')?.half, 20);
    assert.equal(adapter.getRollData(prepared, 'characteristic', 'str')?.formula, '1d100');
    assert.deepEqual(prepared.categorizedItems?.all.map(item => item.name), ['Pocket notebook']);
    assert.equal(source.items[0].name, 'Pocket notebook');

    console.log('coc7 prepared Actor placeholder: PASS');
}

const entry = process.argv[1];
if (entry && fs.realpathSync(fileURLToPath(import.meta.url)) === fs.realpathSync(entry)) run();
