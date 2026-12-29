import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gradePercentile, canPush } from '../rules/shared/checks';
import { skillTotal } from '../rules/shared/skills';
import { buildAndBonus, hitPointMaximum, magicPointMaximum, movementRate } from '../rules/shared/derived';
import { spendLuck } from '../rules/shared/luck';
import { applySanityLoss, gradeSanity } from '../rules/shared/sanity';
import { damageLine, halfBonus, weaponMalfunction } from '../rules/shared/weapons';
import { applyDamage } from '../rules/shared/conditions';
import { evaluateInvestigator } from '../rules/evaluate';
import { manualPercentileFormula, netTensDice, selectPercentile } from '../rules/shared/percentile-pool';
import { rollableDamage } from '../rules/shared/percentile-pool';
import { gradeImprovement } from '../rules/shared/development';
import { nextVital } from '../rules/shared/vitals';
import { readCharacteristics } from '../rules/shared/characteristics';

const scores = readCharacteristics({
    characteristics: { str: { value: 60 }, con: { value: 50 }, siz: { value: 70 }, dex: { value: 40 }, pow: { value: 55 } },
});

assert.equal(skillTotal({ base: '5', adjustments: { base: 5, personal: 10, occupation: 20, archetype: 0, experiencePackage: 0, experience: 5 } }).total, 40);
assert.equal(skillTotal({ base: '20', adjustments: { base: 0, personal: 10 } }).total, 10);
assert.equal(skillTotal({ base: 'EDU', adjustments: { personal: 10 } }).total, 10);
assert.equal(skillTotal({ base: 'EDU', adjustments: { base: 40, personal: 10 } }).total, 50);

const regular = gradePercentile(50, 40, 'regular');
assert.equal(regular.ok && regular.success && regular.degree === 'regular', true);
const hardFail = gradePercentile(50, 40, 'hard');
assert.equal(hardFail.ok && hardFail.success, false);
assert.equal(hardFail.ok && hardFail.degree, 'regular');
const extreme = gradePercentile(50, 10, 'extreme');
assert.equal(extreme.ok && extreme.success && extreme.degree === 'extreme', true);
const critical = gradePercentile(3, 1, 'extreme');
assert.equal(critical.ok && critical.degree === 'critical' && critical.success, true);
const fumble = gradePercentile(40, 96, 'regular');
assert.equal(fumble.ok && fumble.degree === 'fumble' && fumble.success === false, true);
const high = gradePercentile(99, 96, 'regular');
assert.equal(high.ok && high.degree === 'regular' && high.success, true);
const hardFumble = gradePercentile(80, 96, 'hard');
assert.equal(hardFumble.ok && hardFumble.degree === 'fumble', true);
const hardHigh = gradePercentile(120, 96, 'hard');
assert.equal(hardHigh.ok && hardHigh.degree === 'fumble', false);
assert.equal(hardHigh.ok && hardHigh.success, false);
const hundred = gradePercentile(100, 100, 'regular');
assert.equal(hundred.ok && hundred.degree === 'fumble', true);
assert.equal(canPush(hardFail, true), true);
assert.equal(canPush(fumble, true), false);

assert.equal(hitPointMaximum('character', scores), 12);
assert.equal(hitPointMaximum('npc', scores), null);
assert.equal(magicPointMaximum(scores), 11);
assert.equal(movementRate(scores, null), 7);
assert.equal(movementRate(readCharacteristics({ characteristics: { str: { value: 80 }, dex: { value: 50 }, siz: { value: 70 } } }), null), 8);
assert.equal(movementRate(readCharacteristics({ characteristics: { str: { value: 80 }, dex: { value: 80 }, siz: { value: 70 } } }), null), 9);
assert.equal(movementRate(scores, 45), 6);
assert.deepEqual(buildAndBonus(scores), { build: 1, bonus: '+1d4' });
assert.deepEqual(buildAndBonus(readCharacteristics({ characteristics: { str: { value: 30 }, siz: { value: 20 } } })), { build: -2, bonus: '-2' });
assert.equal(buildAndBonus(readCharacteristics({ characteristics: { str: { value: 200 }, siz: { value: 165 } } }))?.bonus, '+4d6');

const luck = spendLuck(gradePercentile(50, 60, 'regular'), 15, true);
assert.equal(luck.ok && luck.spent === 10 && luck.remaining === 5 && luck.grade.ok && luck.grade.success, true);
assert.equal(spendLuck(gradePercentile(50, 60, 'regular', true), 15, true).ok, false);

const loss = applySanityLoss(40, 2, 5, 10);
assert.deepEqual(loss.ok && { san: loss.san, applied: loss.applied, dailyLoss: loss.dailyLoss, thresholdReached: loss.thresholdReached }, { san: 30, applied: 10, dailyLoss: 12, thresholdReached: true });
const sanityGrade = gradeSanity(40, 20);
assert.equal(sanityGrade.ok && sanityGrade.success, true);

assert.equal(damageLine('1d8', 'full', '+1d4'), '1d8+1d4');
assert.equal(halfBonus('+1d4').text, '+1D2');
assert.equal(halfBonus('2d6').text, '+2D3');
assert.equal(halfBonus('-1').text, '-1');
assert.equal(damageLine('1d6', 'half', '-2'), '1d6-1');
assert.equal(damageLine('1d6', 'half', '1d4'), '1d6+1D2');
assert.equal(weaponMalfunction(96, 96), true);
const wound = applyDamage(8, 12, 6);
assert.equal(wound.ok && wound.hp === 2 && wound.majorWound && !wound.unconscious, true);
const down = applyDamage(4, 12, 6);
assert.equal(down.ok && down.hp === 0 && down.unconscious && down.dying, true);

const before = {
    name: 'Ada',
    type: 'character',
    system: {
        characteristics: { str: { value: 60 }, con: { value: 50 }, siz: { value: 70 }, dex: { value: 80 }, app: { value: 45 }, int: { value: 65 }, pow: { value: 55 }, edu: { value: 70 } },
        attribs: { hp: { value: 6, max: null, auto: true }, mp: { value: null, max: null, auto: true }, lck: { value: 45 }, san: { value: 55, max: null, auto: true, dailyLoss: 0, dailyLimit: 0 } },
        infos: { age: '22', occupation: 'Archivist' },
    },
    items: [
        { _id: 'alley', type: 'skill', name: 'Alley Watch', system: { base: '25', adjustments: { base: 25, personal: 20, occupation: 10 } } },
        { _id: 'cudgel', type: 'weapon', name: 'Oak Cudgel', system: { skill: { main: { id: 'alley', name: 'Alley Watch' } }, range: { normal: { damage: '1d6' } }, properties: { addb: true }, malfunction: null, ammo: 0 } },
    ],
};
const snapshot = JSON.stringify(before);
const model = evaluateInvestigator(before);
assert.equal(JSON.stringify(before), snapshot);
assert.equal(model.characteristics.find((row) => row.key === 'str')?.half, 30);
assert.equal(model.skills[0].total, 55);
assert.equal(model.skills[0].fifth, 11);
assert.equal(model.occupation, 'Archivist');
assert.equal(model.age, '22');
assert.equal(model.resources.hp.max.value, 12);
assert.equal(model.resources.hp.max.state, 'calculated');
assert.equal(model.resources.hp.value.value, 6);
assert.equal(model.resources.mp.max.value, 11);
assert.equal(model.resources.mp.value.value, 11);
assert.equal(model.resources.mp.value.state, 'calculated');

const unset = evaluateInvestigator({
    name: 'Blank',
    type: 'character',
    system: {
        characteristics: { con: { value: 40 }, siz: { value: 70 }, pow: { value: 80 } },
        attribs: { hp: { value: null, max: null, auto: true }, mp: { value: null, max: 16, auto: true } },
    },
});
assert.equal(unset.resources.hp.value.value, 11);
assert.equal(unset.resources.hp.max.value, 11);
assert.equal(unset.resources.mp.value.value, null);
assert.equal(unset.resources.mp.max.value, 16);

const over = evaluateInvestigator({
    name: 'Over',
    type: 'npc',
    system: { attribs: { hp: { value: 20, max: 9, auto: false }, mp: { value: 4, max: 4, auto: false } } },
});
assert.equal(over.resources.hp.value.value, 9);
assert.equal(over.resources.mp.value.value, 4);
assert.equal(model.resources.damageBonus.formula, '+1d4');
assert.equal(model.weapons[0].skillTotal, 55);
assert.equal(model.resources.san.max.value, 99);
assert.equal(netTensDice(2, 1), 1);
assert.equal(netTensDice(2, 2), 0);
assert.equal(nextVital(6, 12, 13), 12);
assert.equal(nextVital(45, null, 46), 46);
assert.equal(nextVital(6, 12, -1), 0);
const gained = gradeImprovement(40, 55);
const held = gradeImprovement(40, 40);
assert.equal(gained.ok && gained.improved, true);
assert.equal(held.ok && held.improved, false);
assert.equal(selectPercentile([0, 40], 0, 'low'), 40);
assert.equal(selectPercentile([0, 40], 0, 'high'), 100);
assert.equal(selectPercentile([0, 0], 0, 'low'), 100);
assert.equal(selectPercentile([0, 0], 0, 'high'), 100);
assert.equal(selectPercentile([0, 40], 5, 'low'), 5);
assert.equal(selectPercentile([0, 40], 5, 'high'), 45);
assert.equal(selectPercentile([0, 20, 40], 0, 'low'), 20);
assert.equal(selectPercentile([0, 20, 40], 0, 'high'), 100);
assert.equal(selectPercentile([0, 20, 40], 5, 'low'), 5);
assert.equal(selectPercentile([0, 20, 40], 5, 'high'), 45);
assert.equal(manualPercentileFormula(40), '40');
assert.equal(manualPercentileFormula(0), null);
assert.equal(rollableDamage('1d6+1d4'), '1d6+1d4');
assert.equal(rollableDamage('1d6+DB'), null);

const carried = evaluateInvestigator({
    name: 'Ada',
    type: 'character',
    system: { infos: { sex: 'she' }, monetary: { cash: '4', assets: 'none', spendingLevel: 'poor' } },
    items: [
        { _id: 'coat', type: 'armor', name: 'Wool Coat', system: {} },
        { _id: 'lamp', type: 'item', name: 'Pocket Lamp', system: { quantity: 1 } },
        { _id: 'watch', type: 'skill', name: 'Alley Watch', system: { adjustments: { base: 40 }, flags: { developement: true }, properties: { noxpgain: false } } },
    ],
});
assert.equal(carried.pronouns, 'she');
assert.equal(carried.money.cash, '4');
assert.equal(carried.money.spendingLevel, 'poor');
assert.equal(carried.possessions.map((row) => row.name).join(','), 'Wool Coat,Pocket Lamp');
assert.equal(carried.skills[0]?.improvement, true);
assert.equal(carried.skills[0]?.canImprove, true);

console.log('coc7 rules coverage: PASS');

const entry = process.argv[1];
if (entry && fs.realpathSync(fileURLToPath(import.meta.url)) === fs.realpathSync(entry)) {
    // Assertions above already ran at import. This branch keeps the file a script.
}


// Explicit weapon links must not depend on item ordering or duplicate names.
const linkedSkill = (id: string, total: number) => ({ _id: id, type: 'skill', name: 'Firearms', system: { adjustments: { base: total } } });
const linkedWeapon = (id?: string) => ({ _id: 'test-gun', type: 'weapon', system: { skill: { main: { id, name: 'Firearms' } } } });
for (const items of [[linkedSkill('other', 20), linkedSkill('exact', 80)], [linkedSkill('exact', 80), linkedSkill('other', 20)]]) {
    const weapon = evaluateInvestigator({ type: 'character', items: [...items, linkedWeapon('exact')] }).weapons[0];
    assert.equal(weapon.skillTotal, 80);
    assert.equal(weapon.skillId, 'exact');
}
assert.equal(evaluateInvestigator({ items: [linkedSkill('other', 20), linkedWeapon('missing')] }).weapons[0].skillTotal, null, 'stale IDs cannot select a same-name substitute');
assert.equal(evaluateInvestigator({ items: [linkedSkill('a', 20), linkedSkill('b', 80), linkedWeapon()] }).weapons[0].skillTotal, null, 'ambiguous legacy names stay unavailable');
const legacyWeapon = evaluateInvestigator({ items: [linkedSkill('a', 20), linkedWeapon()] }).weapons[0];
assert.equal(legacyWeapon.skillTotal, 20);
assert.equal(legacyWeapon.skillId, null, 'name-only legacy reads never authorize automatic skill writes');
