import assert from 'node:assert/strict';
import { checkFields, checkOptions } from '../ui/check-options';
import { gradePercentile } from '../rules/shared/checks';
import { percentileFormula } from '../rules/shared/percentile-pool';
import type { ConfiguredRollInput } from '@sheet-delver/sdk/react';

assert.deepEqual(checkFields('hard').map(field => field.id), ['difficulty', 'bonus', 'penalty']);
assert.deepEqual(checkFields('hard', 'damage'), []);
assert.deepEqual(checkFields('hard', 'improvement'), []);
for (const [difficulty, target] of [['regular', 60], ['hard', 30], ['extreme', 12]] as const) {
    const options = checkOptions({ kind: 'roll', values: { difficulty, bonus: 2, penalty: 1 }, rollingMode: 'blindroll' }, 'regular');
    assert.equal(options.difficulty, difficulty);
    assert.equal(options.bonusDice, 2);
    assert.equal(options.penaltyDice, 1);
    assert.equal(options.advantageMode, 'advantage');
    const grade = gradePercentile(60, 25, options.difficulty);
    assert.ok(grade.ok); assert.equal(grade.target, target); assert.equal(grade.success, difficulty !== 'extreme');
}
assert.equal(percentileFormula(2), 'min(min((1d10-1)*10,(1d10-1)*10),(1d10-1)*10)+(1d10-1)');
assert.equal(percentileFormula(-2), 'max(max((1d10-1)*10,(1d10-1)*10),(1d10-1)*10)+(1d10-1)');
assert.equal(percentileFormula('bonus'), percentileFormula(1));
assert.equal(checkOptions({ kind: 'manual', values: { difficulty: 'hard', bonus: 0, penalty: 0 }, total: 25, rollingMode: 'selfroll' }, 'regular').manualValue, 25);
assert.throws(() => checkOptions({ kind: 'roll', values: { difficulty: 'impossible', bonus: 0, penalty: 0 }, rollingMode: 'publicroll' }, 'regular'));
assert.throws(() => checkOptions({ kind: 'roll', values: { difficulty: 'hard', bonus: 3, penalty: 0 }, rollingMode: 'publicroll' }, 'regular'));
assert.throws(() => checkOptions({ kind: 'manual', values: {}, total: 25, rollingMode: 'publicroll' }, 'regular', 'damage'));
assert.throws(() => checkOptions({ kind: 'roll', values: {}, rollingMode: 'broken' } as unknown as ConfiguredRollInput, 'regular'));
console.log('CoC7 configured presentation maps only supported mechanics: PASS');
