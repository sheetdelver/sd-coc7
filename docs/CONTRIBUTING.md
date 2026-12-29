# Contributing to the investigator module

Start with the [player and Keeper guide](USAGE.md) for current behavior. Read
[AGENTS.md](../AGENTS.md), [architecture](architecture.md) and the active
[recovery ADR](adr/0007-luck-recovery-rounds.md). This is an independent module,
not Core. Keep runtime imports on public SDK entry points; test harnesses alone
may import a pinned Core implementation to verify interoperability.

## Toolchain and checks

Use Node 22.12+ and published Core **v0.27.1** with `npm ci` completed. The authoring
contracts are SDK 3.12, module API 1.9, UI API 3.10 and roll API 1.0. Core 0.27.1
also corrects exact `CoC7` setting namespaces and native `9.2` version handling;
these are required by phase/mark behavior. CI and release verification pin that
same published tag. Do not lower the application floor or API requirements to
load the module on an older host.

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
npm run module:check -- coc7 --data-dir /tmp/coc7-review
npm run module:package -- coc7 --data-dir /tmp/coc7-review
```

The example assumes the isolated root `/tmp/coc7-review` has already been prepared
with this checkout at `local/modules/coc7`; substitute your own isolated root.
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
It also verifies silent HP/Sanity saves, absence of duplicate roll-result toasts,
and retained failed/partial-save notifications. Skill coverage includes locked
manual stars, tab relocking, closed/unknown development phases, non-owner controls,
and mobile label containment. Luck regressions cover a disabled increment at 99,
typed over-limit values, and malfunction versus ordinary-failure spending. The fixture explicitly scans module Tailwind sources,
just as the host's generated source registration does; inspect captures as well as
assertions. Server regressions cover native marking settings, success/failure/blind
privacy, exact weapon skill IDs (including duplicate names, stale links and reordered
items), Luck caps/malfunction rejection, owner checks, failed marking and context retirement.
Recovery coverage also verifies the dashboard Keeper tool, actor-independent
open/close, direct non-Keeper rejection, individual-round selection, the two manual dice steps,
resumption after tab changes and completed-state controls. Players do not see
closed rounds; tests also discover opening/closing from other tabs and retire an
unsubmitted dialog when a round closes. The server suite tests
concurrent requests, durable restart states, receipt reconciliation, failures and
ordinary Luck edits competing with recovery. Browsers close on completion. Generated captures remain outside the repository.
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
For phase checks, capture and restore native development/marking settings. Core uses
its GM account, so simultaneous native Keeper changes require a separate available
Keeper session. If the approved sandbox has only one available GM, stop the task-owned
review server before using it and log out before restarting. Record such a test as
phase-gate acceptance across a restart, not continuous live setting propagation.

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
publication confirmation. See [RELEASING.md](RELEASING.md) and the [first-publication checklist](PUBLICATION.md); release, public visibility,
official catalog inclusion and Git writes require separate owner decisions.

For native Luck recovery acceptance, use a disposable owner investigator with
standard rules. Record/restore `developmentRollForLuck`, `pulpRuleDevelopmentRollLuck`
and starting Luck/receipt flags. From dashboard GM Tools → Keeper tools, test Keeper open without selecting an
investigator, player check/amount (including a
physical result), reload between steps, completed retry and Keeper individual grants/close.
Do not enable Pulp merely to pass a standard-rules test. Fixture success does not
establish native receipt persistence or uninterrupted setting propagation.

For scoped recovery, verify that opening a personal round leaves another
investigator's progress unchanged, personal closure cannot revive a previous
shared round, and closing Everyone closes individual rounds too. Old round requests
must be rejected after a new grant. Existing Luck gains must never be reversed.
The server suite covers these independently of browser fixtures.
