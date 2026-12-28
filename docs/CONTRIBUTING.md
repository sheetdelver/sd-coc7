# Contributing to the investigator module

Read [AGENTS.md](../AGENTS.md), [architecture](architecture.md) and the active
[readiness ADR](adr/0006-investigator-readiness.md). This is an independent module,
not Core. Keep runtime imports on public SDK entry points; test harnesses alone
may import a pinned Core implementation to verify interoperability.

## Toolchain and checks

Use Node 22.12+ and Core **v0.27.0** with `npm ci` completed. The authoring contracts
are SDK 3.12, module API 1.9, UI API 3.10 and roll API 1.0. These are already
published. Do not lower floors to make an older host load the module.

From the module directory in a Core development checkout:

```sh
npm run check:source
npm run test:release
```

`check:source` typechecks this module's own tsconfig and runs every
`src/tests/*.test.ts` suite. It uses Core's installed toolchain and installs no
module dependencies. For another layout, set `SD_CORE_ROOT` to the Core checkout;
keep the module under its configured local/modules root so the relative managed
TypeScript configuration resolves. Run `npm run managed:generate` in Core first.

From Core, with an isolated data directory and this development module configured:

```sh
npm run module:check -- coc7
npm run module:package -- coc7
```

Inspect the archive and manifest, not just the build exit status. No secrets,
local configuration, tests, raw Foundry data or proprietary system content belong
in the runtime package. Runtime assets are original module assets and generated CSS.
Do not add Playwright or browser runtimes to module/application dependencies.

## Browser and native verification

`scripts/shared-roll.browser.mjs` bundles the actual dossier and Core shared
components in an intercepted local browser fixture. Set `SD_CORE_ROOT` and, if
needed, `SD_PLAYWRIGHT_MODULE` to an installed test-only Playwright module. It covers
light/dark host appearances, 320/1440 widths, markers, manual/visibility payloads,
failed and retired requests, mutation pending states and development entry points.
Browsers close on completion. Generated captures remain outside the repository.
An optional first argument selects the output directory. The fixture uses
Playwright's installed Chromium by default; set `CHROME` only to deliberately
use another local executable. CI installs Playwright **1.56.1** and its Chromium
in isolated test tooling on **Ubuntu 24.04**, without adding runtime dependencies.
Every full CI validation runs all four appearance/width cases. A failed assertion
fails validation and prevents publication; screenshots and `result.json` are
retained as a separate browser artifact for 14 days, including available failure
evidence. Early installation/build failures may have only the Actions log.

`scripts/structured-check.fixture.ts` exercises the real Core evaluator and
serialization without Foundry. ADR-0005 records the separate live percentile
acceptance. A passing fixture does not prove native mutation acceptance.

For live saves, use only an approved local Foundry world and a disposable investigator
owned by the test player. Keep Core's full-GM service account separate. Verify native
readback, untouched sibling items, stale request rejection, ownership and cleanup.
Never change existing investigators or grant permissions just to make a test pass.

## Documentation and distribution

Update README scope, architecture behavior, the relevant ADR/audit and handoff with
changes. Review the manifest and Core authoring/API/UI guides for contract changes;
module-only behavior remains documented here. Keep requirements distinct from
optional capability introduction versions. Retain explicit untested boundaries.

CI uses the contract check for typechecking, then runs the source runner with
`--tests-only` to avoid repeating it. CI tests rules/routes, builds all entries and
packages using the published toolchain, and runs the browser fixture. Exact-commit
and permitted metadata-only reuse keep their existing behavior: they reuse prior
successful validation instead of rerunning unchanged browser tests. Changes to
the workflow, fixture or other source require full validation. The dependency-free release helpers follow
the maintained module workflow: exact-tag validation, verified artifacts, separate
publication confirmation. See [RELEASING.md](RELEASING.md); release, public visibility,
official catalog inclusion and Git writes require separate owner decisions.
