// Isolated authoring check. Run with SD_CORE_ROOT pointing at SDK 3.12 sources.
// No server, Foundry connection, or real Actor data is used.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const moduleRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const core = path.resolve(process.env.SD_CORE_ROOT || '.');
const dependency = name => import(pathToFileURL(path.join(core, 'node_modules', name)).href);
const { build } = await dependency('esbuild/lib/main.js');
const { default: postcss } = await dependency('postcss/lib/postcss.mjs');
const { default: tailwind } = await dependency('@tailwindcss/postcss/dist/index.mjs');
const output = process.argv[2] ? path.resolve(process.argv[2]) : fs.mkdtempSync(path.join(os.tmpdir(), 'coc7-roll-pilot-'));
fs.mkdirSync(output, { recursive: true });
const source = `
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {SDKContext,SDKComponentsContext} from './src/shared/sdk/react';
import ConfiguredRollDialog from './src/client/ui/components/ConfiguredRollDialog';
import RollDialog from './src/client/ui/components/RollDialog';
import {InvestigatorSheet} from ${JSON.stringify(path.join(moduleRoot, 'src/ui/InvestigatorSheet'))};
import {evaluateInvestigator} from ${JSON.stringify(path.join(moduleRoot, 'src/rules/evaluate'))};
const model=evaluateInvestigator({type:'character',system:{characteristics:{str:{value:60}},attribs:{hp:{value:10,max:13,auto:false},san:{value:40,max:99,auto:false,dailyLoss:2,dailyLimit:5},lck:{value:20}}},items:[{_id:'practice',type:'skill',name:'Practice',system:{adjustments:{base:40,experience:0},flags:{developement:true}}}]});
window.requests=[];window.notifications=[];window.fail=false;window.pending=false;
window.refreshes=[];const sdk={documents:{refresh:async(type,id)=>window.refreshes.push(id)},addNotification:(...args)=>window.notifications.push(args),fetchWithAuth:async(url,options)=>{
 window.requests.push({url,...options,body:JSON.parse(options.body)});
 if(window.pending)await new Promise(resolve=>window.resolve=resolve);
 if(window.fail)throw Error('private backend diagnostic');
 if(url.endsWith('/investigator/action'))return {ok:true,json:async()=>({ok:true,message:'Saved action.'})};
 return {ok:true,json:async()=>JSON.parse(options.body).rollMode==='blindroll'?{ok:true,hidden:true}:{ok:true,total:25,grade:{ok:true,roll:25,difficulty:'hard',degree:'extreme',success:true,target:75,full:150,half:75,fifth:30,pushed:false}}};
}};
function Legacy(props){window.closeRoll=props.onClose;return <RollDialog {...props}/>;}
function App(){const[actor,setActor]=useState('first'),[legacy,setLegacy]=useState(false);window.actor=setActor;window.legacy=setLegacy;
return <SDKContext.Provider value={sdk}><SDKComponentsContext.Provider value={{RollDialog:Legacy,...(legacy?{}:{ConfiguredRollDialog})}}>
<InvestigatorSheet actorId={actor} worldRevision={1} name="Pilot investigator" portrait="" isOwner={true} notes={[]} model={model} onUpdate={async()=>{}}/>
</SDKComponentsContext.Provider></SDKContext.Provider>}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
`;
const bundle = await build({ stdin: { contents: source, resolveDir: core, loader: 'tsx' }, bundle: true, write: false,
    platform: 'browser', format: 'iife', jsx: 'automatic', nodePaths: [path.join(core, 'node_modules')],
    tsconfig: path.join(core, 'tsconfig.json'),
    alias: { '@sheet-delver/sdk/react': path.join(core, 'src/shared/sdk/entry-react.ts'), '@sheet-delver/sdk': path.join(core, 'src/shared/sdk/index.ts') } });
const css = await postcss([tailwind({ base: core })]).process(fs.readFileSync(path.join(core, 'src/app/globals.css'), 'utf8'), { from: path.join(core, 'src/app/globals.css') });
const { chromium } = await import(process.env.SD_PLAYWRIGHT_MODULE || 'playwright');
// CI uses the Chromium revision installed by the pinned Playwright package.
// Local reviewers can explicitly select a browser with CHROME.
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-background-networking'] });
try {
    for (const appearance of ['light', 'dark']) for (const width of [320, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        page.setDefaultTimeout(10_000);
        const errors = []; page.on('pageerror', error => errors.push(error.message));
        await page.route('**/*', route => {
            assert.equal(new URL(route.request().url()).hostname, '127.0.0.1');
            return route.fulfill({ contentType: 'text/html', body: `<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css.css}</style></head><body data-sd-appearance="${appearance}"><div id="root"></div><script>${bundle.outputFiles[0].text}</script></body></html>` });
        });
        await page.goto('http://127.0.0.1:31998/');
        const open = async () => page.getByRole('button', { name: 'Check', exact: true }).first().click();
        await open(); const dialog = page.getByRole('dialog'); await dialog.waitFor();
        assert.equal(await dialog.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(244, 234, 216)');
        assert.equal(await dialog.getByLabel('Difficulty', { exact: true }).evaluate(el => getComputedStyle(el).colorScheme), 'light');
        assert.equal(await dialog.getByText('Ability Bonus', { exact: true }).count(), 0);
        await dialog.getByLabel('Difficulty', { exact: true }).selectOption('hard');
        const bonus = dialog.getByRole('group', { name: 'Bonus dice' });
        await bonus.getByRole('radio', { name: '2', exact: true }).check();
        assert.equal(await bonus.getByRole('radio', { name: '2', exact: true }).isChecked(), true);
        await bonus.getByRole('radio', { name: '2', exact: true }).press('ArrowLeft');
        assert.equal(await bonus.getByRole('radio', { name: '1', exact: true }).isChecked(), true);
        await dialog.getByRole('group', { name: 'Penalty dice' }).getByRole('radio', { name: '0', exact: true }).check();
        await dialog.getByLabel('Roll mode', { exact: true }).selectOption('blindroll');
        await dialog.getByLabel('Enter result manually', { exact: true }).check();
        await dialog.getByLabel('Percentile result', { exact: true }).fill('25');
        const bounds = await dialog.boundingBox(); assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width + 1);
        assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
        await page.screenshot({ path: path.join(output, `${appearance}-${width}.png`) });
        await page.evaluate(() => { window.pending = true; });
        await dialog.getByRole('button', { name: 'Send result', exact: true }).click();
        await page.waitForFunction(() => window.requests.length === 1);
        assert.equal(await dialog.getByRole('button', { name: 'Close', exact: true }).isDisabled(), true);
        const request = await page.evaluate(() => window.requests[0]);
        assert.equal(request.url, '/api/modules/coc7/checks/roll');
        assert.equal(request.headers['X-SheetDelver-Context-Revision'], '1');
        assert.deepEqual(request.body, { actorId: 'first', type: 'characteristic', key: 'str', difficulty: 'hard', bonus: 1, penalty: 0, rollMode: 'blindroll', manual: 25 });
        await page.evaluate(() => { window.pending = false; window.resolve(); });
        await dialog.waitFor({ state: 'detached' });
        assert.deepEqual(await page.evaluate(() => window.notifications), [['Check sent to the GM.', 'info']]);
        await open();
        assert.equal(await dialog.getByLabel('Difficulty', { exact: true }).inputValue(), 'hard');
        assert.equal(await dialog.getByLabel('Enter result manually', { exact: true }).isChecked(), false);
        await page.evaluate(() => { window.fail = true; });
        await dialog.getByRole('button', { name: 'Roll', exact: true }).click();
        await dialog.getByRole('alert').waitFor();
        assert.equal(await dialog.getByText('private backend diagnostic').count(), 0);
        await dialog.getByRole('button', { name: 'Close', exact: true }).click();
        await dialog.waitFor({ state: 'detached' });
        await page.evaluate(() => { window.fail = false; window.pending = true; });
        await open(); await dialog.getByRole('button', { name: 'Roll', exact: true }).click();
        await page.waitForFunction(() => window.requests.length === 3);
        const notifications = await page.evaluate(() => window.notifications.length);
        await page.evaluate(() => window.actor('second'));
        await dialog.waitFor({ state: 'detached' });
        await page.evaluate(() => { window.pending = false; window.resolve(); });
        await page.waitForTimeout(50);
        assert.equal(await page.evaluate(() => window.notifications.length), notifications, 'retired actor cannot notify or reopen');
        await page.evaluate(() => window.legacy(true));
        await open(); assert.equal(await dialog.getByLabel('Difficulty', { exact: true }).count(), 0);
        await page.evaluate(() => { window.fail = true; });
        await dialog.getByRole('button', { name: 'Roll Normal', exact: true }).click();
        await page.waitForFunction(() => window.requests.length === 4);
        await page.waitForTimeout(50);
        assert.deepEqual(errors, [], 'no unhandled rejection on legacy capability fallback');
        await page.evaluate(() => window.closeRoll()); await dialog.waitFor({ state: 'detached' });
        await page.evaluate(() => { window.fail = false; window.pending = true; });
        await open(); await dialog.getByRole('button', { name: 'Roll Normal', exact: true }).click();
        await page.waitForFunction(() => window.requests.length === 5);
        // Older hosts may dismiss pending callbacks. A late response must not close a new opening.
        await page.evaluate(() => window.closeRoll()); await dialog.waitFor({ state: 'detached' });
        await open(); const beforeLate = await page.evaluate(() => window.notifications.length);
        await page.evaluate(() => { window.pending = false; window.resolve(); });
        await page.waitForTimeout(50);
        assert.equal(await dialog.count(), 1);
        assert.equal(await page.evaluate(() => window.notifications.length), beforeLate);
        await page.evaluate(() => window.closeRoll()); await dialog.waitFor({ state: 'detached' });
        await page.evaluate(() => window.legacy(false));
        await open();
        await dialog.getByLabel('Roll mode', { exact: true }).selectOption('publicroll');
        await dialog.getByRole('group', { name: 'Bonus dice' }).getByRole('radio', { name: '2', exact: true }).check();
        await dialog.getByRole('group', { name: 'Bonus dice' }).getByRole('radio', { name: '0', exact: true }).check();
        await dialog.getByRole('button', { name: 'Roll', exact: true }).click();
        await dialog.waitFor({ state: 'detached' });
        const normal = await page.evaluate(() => window.requests.at(-1));
        assert.equal(normal.url, '/api/modules/coc7/checks/roll', 'normal checks also use authoritative grading');
        assert.equal(normal.body.bonus, 0); assert.equal(normal.body.penalty, 0);
        assert.equal(await page.evaluate(() => window.notifications.at(-1)[0].includes('extreme')), true,
            'sheet uses the returned grade instead of regrading its older actor snapshot');
        // Owner mutations lock duplicates, await acknowledgement, and contain failures.
        await page.evaluate(() => { window.pending = true; });
        const priorActions = await page.evaluate(() => window.requests.length);
        const hp = page.getByLabel('Hit points', { exact: true });
        await hp.locator('..').getByRole('button', { name: '+', exact: true }).click();
        await page.waitForFunction(n => window.requests.length === n + 1, priorActions);
        assert.equal(await hp.isDisabled(), true);
        const action = await page.evaluate(() => window.requests.at(-1));
        assert.equal(action.body.action.kind, 'vital');
        assert.equal(action.body.action.value, 11);
        assert.equal(action.url, '/api/modules/coc7/investigator/action');
        await page.evaluate(() => { window.pending = false; window.resolve(); });
        await page.waitForFunction(() => window.refreshes.length > 0);
        await page.waitForFunction(() => !document.querySelector('fieldset')?.disabled);
        assert.equal(await hp.isDisabled(), false);
        await page.evaluate(() => window.fail = true);
        await hp.locator('..').getByRole('button', { name: '+', exact: true }).click();
        await page.waitForFunction(() => window.notifications.at(-1)?.[1] === 'error');
        assert.equal(await page.getByText('private backend diagnostic').count(), 0);
        await page.evaluate(() => window.fail = false);
        await page.getByRole('button', { name: 'Skills', exact: true }).click();
        assert.equal(await page.getByRole('button', { name: 'Gain', exact: true }).count(), 0);
        await page.getByRole('button', { name: 'Develop', exact: true }).click();
        assert.equal(await dialog.getByLabel('Enter result manually', { exact: true }).count(), 0);
        await dialog.getByLabel('Roll mode', { exact: true }).selectOption('selfroll');
        await dialog.getByRole('button', { name: 'Roll', exact: true }).click();
        await dialog.waitFor({ state: 'detached' });
        assert.equal((await page.evaluate(() => window.requests.at(-1))).body.action.kind, 'develop');
        await page.screenshot({ path: path.join(output, `skills-${appearance}-${width}.png`), fullPage: true });
        await page.getByRole('button', { name: 'Combat', exact: true }).click();
        await page.getByRole('combobox', { name: /^Score/ }).selectOption('sanity');
        await page.getByLabel('d100', { exact: true }).fill('70');
        await page.getByRole('button', { name: 'Grade', exact: true }).click();
        assert.equal(await page.getByRole('button', { name: 'Spend luck', exact: true }).isDisabled(), true);
        await page.getByRole('combobox', { name: /^Score/ }).selectOption('characteristic:str');
        assert.equal(await page.getByRole('button', { name: 'Spend luck', exact: true }).isDisabled(), true, 'changing target retires the manual grade');
        await page.screenshot({ path: path.join(output, `combat-${appearance}-${width}.png`), fullPage: true });
        assert.deepEqual(errors, []);
        await page.close();
    }
    const result = { pass: true, output, cases: 4, liveFoundry: false };
    fs.writeFileSync(path.join(output, 'result.json'), JSON.stringify(result, null, 2) + '\n');
    process.stdout.write(JSON.stringify(result) + '\n');
} catch (error) {
    fs.writeFileSync(path.join(output, 'result.json'), JSON.stringify({ pass: false, liveFoundry: false, error: String(error) }, null, 2) + '\n');
    const page = browser.contexts().flatMap(context => context.pages()).find(page => !page.isClosed());
    if (page) await page.screenshot({ path: path.join(output, 'failure.png'), fullPage: true }).catch(() => {});
    throw error;
} finally { await browser.close(); }
