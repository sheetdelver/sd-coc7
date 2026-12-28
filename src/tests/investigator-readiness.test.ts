import assert from 'node:assert/strict';
import { applySanityLoss } from '../rules/shared/sanity';
import { applyDamage } from '../rules/shared/conditions';
import { gradeImprovement } from '../rules/shared/development';
import { gradePercentile } from '../rules/shared/checks';
import { spendLuck } from '../rules/shared/luck';

const loss = applySanityLoss(40, 2, 5, 10);
assert.equal(loss.ok && loss.san, 30, 'daily threshold is not a cap on Sanity loss');
assert.equal(loss.ok && loss.dailyLoss, 12);
const depleted = applySanityLoss(3, 2, 5, 10);
assert.equal(depleted.ok && depleted.applied, 3, 'count only Sanity actually lost');
assert.equal(depleted.ok && depleted.dailyLoss, 5);
const belowHalf = applyDamage(13, 13, 6);
assert.equal(belowHalf.ok && belowHalf.majorWound, false, '6 damage is below half of 13 HP');
assert.equal(gradeImprovement(100, 95).ok && (gradeImprovement(100, 95) as { improved: boolean }).improved, true);
assert.equal(gradeImprovement(110, 95).ok, true, 'development is possible above 100');
assert.equal(spendLuck(gradePercentile(120, 100, 'regular'), 20, true).ok, false, 'fumbles must not grant Luck through a negative cost');
console.log('coc7 investigator readiness: PASS');
