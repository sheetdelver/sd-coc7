# Investigator module working agreement

Read this file, then `HANDOFF.md`, then `temp/AGENT-HANDOFF.md` when that local
file is present. Read [module architecture](docs/architecture.md) for technical
context. Do not inherit another module's active audit. This module is experimental. The investigator implementation is merged; use the
current handoff and release records for publication state.

The scaffold decision is [ADR-0001](docs/adr/0001-coc7-scaffold.md). The latest completed audit is
[investigator readiness](docs/audits/2026-12-28-investigator-readiness.md).
The investigator scope is published as 0.1.1; no new implementation scope is selected.
Investigator readiness is owned by [ADR-0006](docs/adr/0006-investigator-readiness.md);
the selected Luck recovery follow-up is [ADR-0007](docs/adr/0007-luck-recovery-rounds.md). The December 1 native
audit remains historical reference.
`main` contains the merged investigator implementation. New feature work belongs
on an authorized feature branch named in the handoff.
[PUBLICATION.md](docs/PUBLICATION.md) tracks the first-publication sequence; it does
not authorize Git writes or publication.

## Scope and repository ownership

This is an independent SheetDelver system-module repository. Keep its code,
tests, documentation, audits and handoff here. Core and sibling modules are
read-only unless the current user explicitly selects work in those repositories.
An unavailable host contract is an external dependency to report, not permission
to edit Core, import private host code or add a direct Foundry transport.

Use public `@sheet-delver/sdk` entry points. Core owns source/prepared stores,
authorization, world/session lifecycle and shared chat, notifications and dice
presentation. The module owns system rules and its UI. Keep browser UI,
server-only orchestration and environment-neutral rules separated. Do not add a
second world cache/lifecycle or treat module-prepared data as native browser data.

The SheetDelver module id is `coc7`. The native Foundry system id is `CoC7`.
Do not treat those strings as interchangeable.

## Git and release boundaries

- Check this repository's branch, status and version before work. Preserve
  unrelated changes, stashes, parked research and native reference checkouts.
- Feature implementation belongs on a user-authorized module branch, not main.
  A task that explicitly authorizes a branch needs no repeated permission.
- Release preparation and its documentation closeout may run on `main` with
  explicit release authority. Application features still require an approved branch.
- Other Git mutations and remote writes need their own scoped user authority.
  Do not infer commit/push/merge/tag/release permission from implementation work
  or an earlier release. Do not reset, discard or rewrite unrelated history.
  Do not force-push. Do not open a pull request unless the owner asks.
- When a PR merge is authorized, use squash merge with branch deletion after
  required checks pass; verify merge and removal of that feature branch.
- `info.json` owns module version/compatibility. During implementation, prepare
  terse changelog notes without version bumps. Do not change Core versions,
  compatibility minima or CI toolchain pins as incidental housekeeping.
- Follow this module's CI/release workflows and the host's documented packaging
  contract. Release publication is a separate authorized operation.
- Record any Core/SDK/API requirement changes with explicit old → new versions
  in CHANGELOG.md and the current handoff, alongside manifest/toolchain updates.

## Standalone release tooling

Use the module-local `npm run release:tag -- [version] --dry-run` and
`npm run test:release`; see
[release instructions](docs/RELEASING.md). `info.json` remains the only version
authority. The npm manifest has no version or dependencies. Tag pushes validate;
a separately confirmed workflow dispatch publishes only after exact-tag
validation. Keep the helper, tests and workflow changes together. Do not run a
real release or push merely to verify tooling; use temporary Git fixtures. No
Core checkout is needed to run the helper.

## Data and verification discipline

- Native source fields, prepared results and caller-visible projections are
  distinct. Preserve canonical identities and original source data.
- Use native rules for the selected release. Record version/source provenance.
  Missing data must produce a clear unavailable/unsupported state, not invented
  formulas, dice, defaults or same-name document substitutions.
- Share preparation/action logic across sheets, cards, dialog defaults and
  server execution. UI may format/filter/select; it must not duplicate rules.
- Route caller operations through the public request runtime. Keep permission,
  privacy, source-preservation and failure behavior in regression coverage.
- Use SDK rich-text/URL handling and shared roll/confirmation components.
  Never use native browser alert/confirm/prompt for application flows.
- Treat host .env/settings as production-connected. Do not start Core or connect
  to live Foundry for a test without task-specific authority. Prefer offline
  fixtures and isolated outputs; never copy credentials into documentation.
- Browser tests are isolated development tools, not runtime/backend dependencies.
  Inspect listeners before starting/stopping a needed service and record any
  retained test process in the local handoff.
- Match tests to changed behavior. For confirmed defects, establish a meaningful
  failing case, then prove the fix with the same input and an independent oracle.
  Passing mocks/prepared fixtures do not establish native/operator acceptance.

## Documentation ownership

- `AGENTS.md`: durable working rules and verification entry points.
- `CLAUDE.md`: imports this module's AGENTS.md; do not maintain a second rules copy.
- `HANDOFF.md`: tracked repository handoff. Keep verified facts, user reports,
  unknowns, permissions and next steps distinct.
- `temp/AGENT-HANDOFF.md`: one replaceable local task snapshot, when present.
  `temp/` is ignored; a missing local handoff is not an error in a clean clone.
- `README.md`: features, requirements and entry links; no implementation transcript.
- `docs/USAGE.md`: player and Keeper workflows and visible limitations.
- `docs/PUBLICATION.md`: dated first-release checklist; reconcile after publication.
- `docs/RELEASING.md`: version-neutral procedure, not a next-version plan.
- `docs/architecture.md`: technical behavior and supported boundaries.
- `docs/adr/`: module decisions/plans; `docs/audits/`: durable findings/evidence.
  Number ADRs independently in this module, starting at 0001; identify Core
  decision references explicitly as Core ADRs.
  A handoff names one active module audit. Preserve historical reports and
  deferrals; old unchecked research does not become active work by itself.
- Keep tracked decisions understandable without ignored reports. Do not use
  architecture/ADR/audit files as repeated agent startup or permission notices.
  Record scope decisions once in the decision record and current authority in
  the handoff. Update documentation and tests with the implementation.

## System constraints

Keep the experimental designation until the owner explicitly retires it. The module's original code is MIT licensed. It is unofficial and not
endorsed by Chaosium or the community Foundry system's authors. Do not copy
rulebook prose, native system code, compendium documents or artwork. Record
versioned behavior references for independent implementations; reference inspection
is not permission to redistribute native content. Do not make legal sign-off claims.

The original native reference was community CoC7 9.2 commit
`7db9a7ac839e55dc819f0f3c90ac7dc4ea2c8799` on develop. The readiness audit also
inspects installed CoC7 9.2 / Foundry 14.371. Preserve qualifications and do not
claim untested native versions or optional rules are supported.

The inherited platform initiative default is not a rule of this percentile
system. Do not
expose initiative until this module replaces it with an explicit, sourced rule
or an unavailable state.

## Verification commands

From a Core checkout at the pinned toolchain, with this repository at
`data/local/modules/coc7` (or the isolated CI data root):

```sh
npm run check:source
npm run test:release
```

`test:release` runs in this repository and does not need Core. `check:source`
also runs here, using the Core toolchain. Run `module:check -- coc7` and
`module:package -- coc7` from Core with isolated data; see docs/CONTRIBUTING.md. Root TypeScript excludes module source; the module
`tsconfig.json` is the typecheck project. The workflow is
`.github/workflows/ci-coc7.yaml`. Its pinned host ref is the toolchain to use.
Tools may run from Core, but module work does not authorize changing Core files.

## System contract adoption — December 2, 2026

[ADR-0003](docs/adr/0003-system-contract-adoption.md) owns this coordinated adoption. Minimum Core
0.22.3 → 0.24.0, then 0.24.0 → 0.25.0; module API 1.7.0 → 1.8.0; UI API 3.6.0 → 3.8.0;
roll API 1.0 unchanged. Those published baseline toolchains are superseded by ADR-0005 below.
Do not lower requirements to run on an older host or pre-bump module versions.
Core must publish first. Preserve historical decisions and unrelated module work.

## Shared roll pilot

[ADR-0004](docs/adr/0004-shared-roll-input-pilot.md) introduced optional configured
roll input and paper tokens. [ADR-0005](docs/adr/0005-structured-roll-results.md)
now requires module API **1.8→1.9**, UI API **3.8→3.10**, and authoring SDK
**3.10→3.12**. Core v0.27.0 first provided those contracts; the native-setting
follow-up requires application minimum **0.25.0→0.27.1** and CI/release pin
**v0.27.0→v0.27.1**. Roll API 1.0 remained unchanged; module version stayed 0.0.1
during implementation. The first module publication is 0.1.1 (the failed 0.1.0 tag
was never published). Supporting Core publication preceded it. Do not lower the declared API floors to load this code on an older host.

Browser fixtures are development-only and contact no Foundry service. Their Core
component/evaluator imports are test harness wiring, never module runtime imports.
Run `scripts/structured-check.fixture.ts` through Core's tsx loader to produce a
message JSON for Core's structured-roll browser test. The dossier browser fixture
is `scripts/shared-roll.browser.mjs`; full module CI runs it with isolated
Playwright 1.56.1/Chromium on Ubuntu 24.04. Its optional output-directory argument
collects screenshots/results; `CHROME` is an explicit local browser override.
Keep these test dependencies out of runtime packages. See ADR-0005 for what they prove and the
completed local Foundry 14 acceptance and untested boundaries. No existing screenshot embeds were added or changed.

## Investigator readiness

ADR-0006 finishes the selected investigator scope; deferred creation, opposed/combined
rolls, chases and spell automation remain deferred. Update docs/CONTRIBUTING.md,
README, architecture, active audit and handoff alongside changes. Public Core guides
are checked for contract effects; no new Core exports are introduced by this work.
Record live mutation acceptance separately from isolated fixtures. Git writes,
visibility changes and releases require their own scoped owner authorization;
record current task authority in the handoff.

## Native setting follow-up

The current investigator branch declares exact `CoC7` world settings and requires
published Core **0.27.1** for native-ID/version handling. Both CI/release workflows
pin **v0.27.1**; SDK 3.12, module API 1.9, UI API 3.10 and roll API 1.0 are unchanged.
Older Core releases reject these declarations. Keep the manifest application floor,
workflow pins, changelog and guides aligned; do not weaken contracts to pass CI.
Released-host fixture checks are distinct from live phase acceptance. Keep native
settings minimum-only and validate actual values; dated reference evidence is not
an admission expiry.

## Luck recovery rounds

ADR-0007 selects standard optional recovery, independent of Development Phase.
Keep the native option/Pulp gates, Keeper-only round controls and caller ownership
checks. Durable pending states prevent replay; matching Actor receipts reconcile
lost acknowledgements. Never replace a pending step with a new random roll or infer
a new opportunity from page reload, phase changes or elapsed time. Keepers open rounds for everyone or one investigator; no reset command or
maintenance workflow is exposed. A new grant never undoes a previous gain. Keep UI/player steps simple and document single
Core-process concurrency limits. No new SDK/API floor or version is required.
