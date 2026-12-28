import assert from 'node:assert/strict';
import manifest from '../../module/ui';
import Sheet, { portraitUrl } from '../ui/Sheet';

assert.equal(manifest.info.id, 'coc7');
assert.equal(manifest.info.title, 'Call of Cthulhu 7th Edition');
assert.equal(manifest.info.experimental, true);
assert.equal(manifest.info.version, '0.0.1');
assert.equal(manifest.info.compatibility?.coreVersion, '>=0.25.0');
assert.equal(manifest.info.compatibility?.apiContracts?.['module-api'], '>=1.9.0 <2.0.0');
assert.equal(manifest.info.compatibility?.apiContracts?.['ui-extension-api'], '>=3.10.0 <4.0.0');
assert.equal(manifest.stylesheet, undefined);
assert.equal(manifest.dashboardActions, undefined);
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
