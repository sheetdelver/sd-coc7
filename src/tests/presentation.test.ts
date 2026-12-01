import assert from 'node:assert/strict';
import manifest from '../../module/ui';
import Sheet from '../ui/Sheet';

assert.equal(manifest.info.id, 'coc7');
assert.equal(manifest.info.title, 'Call of Cthulhu 7th Edition');
assert.equal(manifest.info.experimental, true);
assert.equal(manifest.info.version, '0.0.1');
assert.equal(manifest.info.compatibility?.coreVersion, '>=0.22.3');
assert.equal(manifest.info.compatibility?.apiContracts?.['module-api'], '>=1.7.0 <2.0.0');
assert.equal(manifest.info.compatibility?.apiContracts?.['ui-extension-api'], '>=3.6.0 <4.0.0');
assert.equal(manifest.stylesheet, 'assets/styles.css');
assert.equal(manifest.dashboardActions, undefined);
assert.equal(typeof manifest.sheet, 'function');
assert.equal(typeof Sheet, 'function');
assert.equal(Sheet.name, 'Sheet');

console.log('coc7 placeholder presentation: PASS');
