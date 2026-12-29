import assert from 'node:assert/strict';
import manifest from '../../module/ui';
import info from '../../info.json';
import Sheet, { portraitUrl } from '../ui/Sheet';

assert.equal(manifest.info.id, 'coc7');
assert.equal(manifest.info.title, 'Call of Cthulhu 7th Edition');
assert.equal(manifest.info.experimental, true);
assert.equal(manifest.info.version, info.version);
assert.equal(manifest.info.compatibility?.coreVersion, '>=0.27.1');
assert.equal(manifest.info.compatibility?.apiContracts?.['module-api'], '>=1.9.0 <2.0.0');
assert.equal(manifest.info.compatibility?.apiContracts?.['ui-extension-api'], '>=3.10.0 <4.0.0');
assert.equal(manifest.stylesheet, undefined);
assert.deepEqual(manifest.dashboardActions, [{ id: 'keeper', label: 'Keeper tools', description: 'Open Luck recovery for everyone or one investigator.', section: 'gm', kind: 'tool', toolId: 'keeper' }]);
assert.equal(typeof manifest.tools?.keeper, 'function');
assert.equal(typeof manifest.sheet, 'function');
assert.equal(typeof Sheet, 'function');
assert.equal(Sheet.name, 'Sheet');
assert.equal(portraitUrl({ img: 'icons/investigator.webp' }, 'https://foundry.example/game'), 'https://foundry.example/game/icons/investigator.webp');
assert.equal(portraitUrl({ img: 'https://foundry.example/game/portrait.webp' }, 'https://other.example/'), 'https://foundry.example/game/portrait.webp');
assert.equal(
    portraitUrl({ img: '/placeholder.png', prototypeToken: { texture: { src: 'worlds/study/portrait.webp' } } }, 'https://foundry.example/game/'),
    'https://foundry.example/game/worlds/study/portrait.webp',
);
assert.equal(portraitUrl({ img: '' }, 'https://foundry.example/game'), 'https://foundry.example/game/icons/svg/mystery-man.svg');

console.log('coc7 placeholder presentation: PASS');
