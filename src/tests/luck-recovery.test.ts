import assert from 'node:assert/strict';
import { createMockModuleRuntime } from '@sheet-delver/sdk/testing';
import type { ModuleServerRequest } from '@sheet-delver/sdk/server';
import type { RecoveryView } from '../rules/shared/luck-recovery';
import { investigatorAction } from '../server/investigator-action';
import { actionState } from '../rules/shared/actions';
import { evaluateInvestigator } from '../rules/evaluate';
import { LuckRecoveryService } from '../server/luck-recovery';
import { worldFixture } from './fixtures/world';

function fixture() {
    const world = worldFixture(false);
    world.settings = { ...world.settings, 'CoC7.developmentRollForLuck': { status: 'world', value: true }, 'CoC7.pulpRuleDevelopmentRollLuck': { status: 'world', value: false } };
    let actor: Record<string, unknown> = { _id: 'actor', name: 'Fixture', type: 'character', system: { attribs: { lck: { value: 40 } } } };
    const runtime = createMockModuleRuntime({ moduleId: 'coc7', world });
    runtime.world!.snapshot = () => world;
    let service = new LuckRecoveryService();
    const writes: Record<string, unknown>[] = [];
    const rolls: string[] = [];
    const cards: unknown[] = [];
    const totals = [65, 7];
    const store = new Map<string, unknown>();
    runtime.dataStore = { get: async <T>(key: string) => structuredClone(store.get(key) ?? null) as T | null,
        set: async (key, value) => { store.set(key, structuredClone(value)); }, has: async key => store.has(key),
        delete: async key => { store.delete(key); }, keys: async () => [...store.keys()] };
    runtime.documents.get = async (_type, _id, options) => { assert.equal(options?.minOwnership, 'owner'); return structuredClone(actor); };
    runtime.documents.patch = async (_type, _id, updates, options) => {
        assert.equal(options?.minOwnership, 'owner'); writes.push(structuredClone(updates));
        for (const [path, value] of Object.entries(updates)) {
            const keys = path.split('.'); let node = actor;
            for (const key of keys.slice(0,-1)) node = (node[key] ??= {}) as Record<string,unknown>;
            node[keys.at(-1)!] = value;
        }
        return structuredClone(actor);
    };
    runtime.rolls.roll = async (formula, _label, options) => {
        assert.equal(options?.displayChat, false); rolls.push(formula);
        const total = totals.shift()!; const sides = Number(formula.slice(2));
        return { formula, total, rolls: [JSON.stringify({ class: 'Roll', formula, total, evaluated: true,
            terms: [{ class: 'Die', faces: sides, number: 1, results: [{ result: total, active: true }] }] })] };
    };
    runtime.chat.card = async card => { cards.push(card); };
    const call = async (body: Record<string, unknown>, keeper = false, management = ['open','close'].includes(String(body.action))) => {
        const req: ModuleServerRequest = { method: 'POST', url: '/luck/recovery', headers: {}, runtime,
            json: async <T>() => ({ ...(management ? {} : { actorId: 'actor' }), contextRevision: world.identity.contextRevision, ...body }) as T,
            getAccessContext: () => ({ userId: keeper ? 'gm' : 'player', role: keeper ? 4 : 1, isGM: keeper, moduleId: 'coc7' }) };
        return service.handle(req, management);
    };
    const state = async () => await (await call({ action: 'status' })).json() as RecoveryView;
    const command = async (action: string, extra: Record<string,unknown> = {}, keeper = false) => {
        const management = ['open','close'].includes(action);
        const v = management ? await (await call({action:'status',actorId:extra.actorId},keeper,true)).json() as RecoveryView : await state(); return call({ action, roundRevision: v.round?.revision ?? null, attemptId: v.attempt?.id ?? null, rollMode: 'selfroll', ...extra }, keeper);
    };
    return { world, runtime, writes, rolls, cards, store, call, state, command, totals,
        restart: () => { service = new LuckRecoveryService(); }, actor: () => actor,
        luck: (value: number) => { (actor.system as { attribs: { lck: { value: number } } }).attribs.lck.value = value; } };
}
const f = fixture();
assert.equal((await f.command('open')).status, 403);
assert.equal((await f.command('open', {}, true)).status, 200);
assert.equal((await f.command('open', {}, true)).status, 200, 'a Keeper may explicitly grant a new round');
assert.equal((await f.command('check')).status, 200);
assert.equal((await f.state()).attempt?.phase, 'ready');
f.restart(); // persisted qualifying result, independent of development phase
assert.equal((await f.state()).attempt?.check, 65);
assert.equal((await f.command('check')).status, 200);
assert.deepEqual(f.rolls, ['1d100']);
assert.equal((await f.command('recover')).status, 200);
assert.equal((await f.state()).attempt?.after, 47);
assert.equal(f.writes.length, 1);
assert.equal(f.cards.length, 2);
f.restart(); await f.command('recover');
assert.equal(f.writes.length, 1, 'completed retry never writes or rerolls');
assert.deepEqual(f.rolls, ['1d100','1d10']);
assert.equal((await f.call({action:'open',actorId:'actor'},false,true)).status,403);
assert.equal((await f.call({action:'reset',actorId:'actor'},true,true)).status,400,'reset is no longer a command');
assert.equal((await f.command('open', {actorId:'actor'}, true)).status,200);
assert.equal((await f.state()).attempt,null,'a personal round is a new opportunity');
assert.equal(f.writes.length,1,'opening a round never undoes or reapplies Luck');
await f.command('check', { manual: 47 });
assert.equal((await f.state()).attempt?.phase, 'complete', 'equal Luck fails');
assert.deepEqual(f.rolls, ['1d100','1d10'], 'manual dice never animate replacement dice');
await f.command('close', {}, true);
assert.equal((await f.command('check', { manual: 99 })).status, 400);
await f.command('open', {}, true);
assert.equal((await f.state()).attempt, null, 'new round permits another attempt');
f.luck(98); await f.command('check', { manual: 100 }); await f.command('recover', { manual: 10 });
assert.equal((await f.state()).attempt?.after, 99);
assert.equal((await f.state()).attempt?.gain, 10);

for (const [manual, mode] of [[0,'selfroll'],[101,'selfroll'],[2.5,'selfroll'],[65,'blindroll']] as const) {
    const t=fixture();await t.command('open',{},true);
    assert.equal((await t.command('check',{manual,rollMode:mode})).status,400);
    assert.equal((await t.state()).attempt,null);assert.equal(t.rolls.length,0);
}
const concurrent=fixture();await concurrent.command('open',{},true);
const initial=await concurrent.state();
const payload={action:'check',roundRevision:initial.round!.revision,attemptId:null,rollMode:'publicroll'};
const results=await Promise.all([concurrent.call(payload),concurrent.call(payload)]);
assert.deepEqual(results.map(r=>r.status),[200,409]);assert.equal(concurrent.rolls.length,1);
const ready=await concurrent.state();
const recovery={action:'recover',roundRevision:ready.round!.revision,attemptId:ready.attempt!.id,rollMode:'publicroll'};
await Promise.all([concurrent.call(recovery),concurrent.call(recovery)]);
assert.equal(concurrent.writes.length,1);assert.equal(concurrent.rolls.length,2);

const lost=fixture();await lost.command('open',{},true);await lost.command('check');
const patch=lost.runtime.documents.patch;
lost.runtime.documents.patch=async (...args)=>{await patch(...args);throw Error('ack lost');};
await assert.rejects(lost.command('recover'),/ack lost/);lost.restart();
assert.equal((await lost.state()).attempt?.phase,'complete','native receipt resolves lost acknowledgement');
await lost.command('recover');assert.equal(lost.writes.length,1);

const interrupted=fixture();await interrupted.command('open',{},true);
interrupted.runtime.rolls.roll=async ()=>{throw Error('disconnected');};
await assert.rejects(interrupted.command('check'),/disconnected/);interrupted.restart();
assert.equal((await interrupted.state()).attempt?.phase,'checking');
assert.equal((await interrupted.command('check')).status,200,'pending result cannot be rerolled');
assert.equal((await interrupted.command('recover')).status,200);assert.equal(interrupted.writes.length,0);
await interrupted.command('open',{actorId:'actor'},true);assert.equal((await interrupted.state()).attempt,null);

const unknown=fixture();await unknown.command('open',{},true);await unknown.command('check');
unknown.runtime.documents.patch=async ()=>{throw Error('unknown');};
await assert.rejects(unknown.command('recover'));unknown.restart();
assert.equal((await unknown.state()).attempt?.phase,'applying');
await unknown.command('recover');assert.equal(unknown.rolls.length,2);

const disk=fixture();await disk.command('open',{},true);
disk.runtime.dataStore.set=async ()=>{throw Error('disk full');};
await assert.rejects(disk.command('check'),/disk full/);assert.equal(disk.rolls.length,0);
const corrupt=fixture();await corrupt.command('open',{},true);
corrupt.runtime.dataStore.get=async ()=>null;
await assert.rejects(corrupt.state(),/unreadable/);

const fenced=fixture();await fenced.command('open',{},true);
const draw=fenced.runtime.rolls.roll;
fenced.runtime.rolls.roll=async (...args)=>{const r=await draw(...args);fenced.runtime.world!.assertRevision=()=>{throw Error('retired');};return r;};
await assert.rejects(fenced.command('check'),/retired/);assert.equal(fenced.writes.length,0);
const denied=fixture();denied.runtime.documents.get=async ()=>null;
assert.equal((await denied.call({action:'status'})).status,403);
for (const name of ['CoC7.developmentRollForLuck','CoC7.pulpRuleDevelopmentRollLuck']) {
    const t=fixture();t.world.settings={...t.world.settings,[name]:{status:'world',value:name.endsWith('pulpRuleDevelopmentRollLuck')}};
    assert.equal((await t.command('open',{},true)).status,400);assert.equal(t.rolls.length,0);
}
const custom=fixture();(custom.actor().system as Record<string,unknown>).config={luckRecovery:'1d6'};
assert.equal((await custom.command('open',{},true)).status,200, 'one custom investigator cannot block recovery for everyone');
assert.equal((await custom.command('check')).status,400);
const scoped=fixture();await scoped.command('open',{},true);scoped.world.identity={...scoped.world.identity,worldId:'other'};
assert.equal((await scoped.state()).round,null,'same actor ID in another world has no round');
const competing = fixture(); await competing.command('open',{},true); await competing.command('check');
let release!: () => void; let started!: () => void;
const start = new Promise<void>(resolve => { started=resolve; });
const gate = new Promise<void>(resolve => { release=resolve; });
const realRoll=competing.runtime.rolls.roll;
competing.runtime.rolls.roll=async (...args)=>{started();await gate;return realRoll(...args);};
const expected=actionState(evaluateInvestigator(competing.actor()));
const recoveryRun=competing.command('recover'); await start;
const ordinaryEdit=investigatorAction({method:'POST',url:'/investigator/action',headers:{},runtime:competing.runtime,
    json:async <T>()=>({actorId:'actor',expected,action:{kind:'vital',key:'luck',value:39}}) as T,
    getAccessContext:()=>({userId:'player',role:1,isGM:false,moduleId:'coc7'})});
release(); assert.equal((await recoveryRun).status,200); assert.equal((await ordinaryEdit).status,409);
assert.equal(competing.writes.length,1,'stale ordinary Luck edit cannot overwrite concurrent recovery');

// World controls work with zero investigators and never require reading an Actor.
const empty=fixture();
empty.runtime.documents.get=async ()=>{throw Error('World controls must not read an Actor');};
empty.runtime.documents.list=async (_type,query,opts)=>{assert.equal(opts?.minOwnership,'owner');assert.equal(query?.pageSize,50);assert.equal(query?.page,0);return {rows:[],total:0};};
const worldState=await (await empty.call({action:'status',actorId:undefined},true,true)).json() as RecoveryView;
assert.deepEqual(worldState.investigators,[]);
assert.equal((await empty.call({action:'open',actorId:undefined,roundRevision:null},true,true)).status,200);
for(const action of ['status','open','close','reset']) {
    assert.equal((await empty.call({action,actorId:undefined},false,true)).status,403,'direct Keeper URL is protected');
}
assert.equal((await empty.call({action:'status',actorId:undefined},true,false)).status,400,'player status still requires an Actor');
assert.equal((await empty.call({action:'open',actorId:undefined},true,false)).status,400,'sheet endpoint cannot manage rounds');
assert.equal((await empty.call({action:'close',actorId:undefined,contextRevision:-1},true,true)).status,409,'stale native context cannot close a round');
const everyone=fixture();await everyone.command('open',{},true);
assert.equal((await everyone.call({action:'status',actorId:'another'})).status,200,'world round is accessible through another owned investigator');
assert.equal(((await (await everyone.call({action:'status',actorId:'another'})).json()) as RecoveryView).round?.open,true);

const deleted=fixture();await deleted.command('open',{},true);
deleted.runtime.documents.get=async ()=>null;
assert.equal((await deleted.call({action:'status',actorId:'actor'},true,true)).status,200,'deleted selection cannot hide world controls');
assert.equal((await deleted.call({action:'open',actorId:'actor',roundRevision:null},true,true)).status,403);

// Personal grants are isolated and cannot revive an older shared opportunity.
const targeted=fixture();
const actorState=async (actorId:string)=>await (await targeted.call({action:'status',actorId})).json() as RecoveryView;
await targeted.command('open',{actorId:'actor'},true);
const firstPersonal=(await targeted.state()).round!;
assert.equal((await actorState('other')).round,null,'granting one investigator gives nobody else a round');
await targeted.command('check',{manual:65});
await targeted.command('open',{actorId:'other'},true);
assert.equal((await targeted.state()).attempt?.phase,'ready','another investigator opening cannot reset this progress');
assert.equal((await targeted.state()).round?.id,firstPersonal.id);
await targeted.command('close',{actorId:'other'},true);
assert.equal((await targeted.state()).round?.open,true,'closing another investigator leaves this round open');
assert.equal((await actorState('other')).round?.open,false);
await targeted.command('close',{},true);
assert.equal((await targeted.state()).round?.open,false,'close everyone also closes personal rounds without a prior shared round');
assert.equal((await targeted.command('recover',{manual:7})).status,400);
await targeted.command('open',{},true);
const shared=(await targeted.state()).round!;
assert.equal((await actorState('other')).round?.id,shared.id);
assert.equal((await targeted.state()).attempt,null);
await targeted.command('check',{manual:65});
const sharedReady=await targeted.state();
await targeted.command('open',{actorId:'other'},true);
assert.equal((await targeted.state()).attempt?.id,sharedReady.attempt?.id,'a personal grant leaves others shared progress intact');
await targeted.command('open',{actorId:'actor'},true);
assert.equal((await targeted.state()).attempt,null);
assert.equal((await targeted.call({action:'recover',roundRevision:shared.revision,attemptId:sharedReady.attempt!.id,manual:7,rollMode:'selfroll'})).status,409,'old pending step cannot be submitted against a new round');
await targeted.command('close',{actorId:'actor'},true);
assert.equal((await targeted.state()).round?.open,false,'closing a personal round cannot fall back to the old shared round');
assert.equal((await actorState('other')).round?.open,true);
targeted.restart();assert.equal((await targeted.state()).round?.open,false,'scope overrides persist across restart');
await targeted.command('open',{},true);
assert.equal((await targeted.state()).round?.open,true,'a new shared round supersedes closed personal overrides');
assert.equal(targeted.writes.length,0,'grant/close/check-only operations never alter Luck');
assert.equal((await custom.command('open',{actorId:'actor'},true)).status,400,'custom formulas block only their personal grant');

console.log('CoC7 Luck recovery: PASS (rounds, steps, ownership, manual, concurrency, interruption, receipts, scope)');
