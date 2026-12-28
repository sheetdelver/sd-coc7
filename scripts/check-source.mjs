// Uses the reviewed Core toolchain; never installs runtime dependencies in this module.
import { existsSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const moduleRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const core = process.env.SD_CORE_ROOT ? resolve(process.env.SD_CORE_ROOT) : resolve(moduleRoot, '../../../..');
const tsc = join(core, 'node_modules/typescript/bin/tsc');
const tsx = join(core, 'node_modules/tsx/dist/loader.mjs');
if (!existsSync(tsc) || !existsSync(tsx)) {
    process.stderr.write('Set SD_CORE_ROOT to a supporting Core checkout with npm ci completed. See docs/CONTRIBUTING.md.\n');
    process.exit(1);
}
function run(args) {
    const result = spawnSync(process.execPath, args, { cwd: core, stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exit(result.status ?? 1);
}
if (!process.argv.includes('--tests-only')) run([tsc, '--noEmit', '-p', join(moduleRoot, 'tsconfig.json')]);
for (const file of readdirSync(join(moduleRoot, 'src/tests')).filter(name => name.endsWith('.test.ts')).sort()) {
    run(['--import', tsx, join(moduleRoot, 'src/tests', file)]);
}
