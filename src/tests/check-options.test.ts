import assert from 'node:assert/strict';
import { checkFields, checkOptions } from '../ui/check-options';
import { gradePercentile } from '../rules/shared/checks';
import { percentileFormula, poolForAdvantage } from '../rules/shared/percentile-pool';
import type { ConfiguredRollInput } from '@sheet-delver/sdk/react';

assert.deepEqual(checkFields('hard').map(field => field.id), ['difficulty', 'pool']);
assert.deepEqual(checkFields('hard', true), []);
for (const [difficulty, target] of [['regular', 60], ['hard', 30], ['extreme', 12]] as const) {
    for (const [pool, mode] of [['normal', 'normal'], ['bonus', 'advantage'], ['penalty', 'disadvantage']] as const) {
        const options = checkOptions({ kind: 'roll', values: { difficulty, pool }, rollingMode: 'blindroll' }, 'regular');
        assert.equal(options.difficulty, difficulty); assert.equal(options.advantageMode, mode);
        assert.equal(poolForAdvantage(options.advantageMode), pool);
        const grade = gradePercentile(60, 25, options.difficulty);
        assert.ok(grade.ok); assert.equal(grade.target, target); assert.equal(grade.success, difficulty !== 'extreme');
        assert.equal(percentileFormula(poolForAdvantage(mode)), pool === 'normal' ? '1d100'
            : `${pool === 'bonus' ? 'min' : 'max'}((1d10-1)*10,(1d10-1)*10)+(1d10-1)`);
    }
}
assert.equal(checkOptions({ kind: 'manual', values: { difficulty: 'hard', pool: 'normal' }, total: 25, rollingMode: 'selfroll' }, 'regular').manualValue, 25);
for (const values of [{ difficulty: 'impossible', pool: 'normal' }, { difficulty: 'hard', pool: 'two-bonus' }])
    assert.throws(() => checkOptions({ kind: 'roll', values, rollingMode: 'publicroll' }, 'regular'));
assert.throws(() => checkOptions({ kind: 'manual', values: {}, total: 25, rollingMode: 'publicroll' }, 'regular', true));
assert.throws(() => checkOptions({ kind: 'roll', values: {}, rollingMode: 'broken' } as unknown as ConfiguredRollInput, 'regular'));
console.log('CoC7 configured presentation maps only supported mechanics: PASS');
