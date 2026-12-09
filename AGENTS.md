# Investigator module working agreement

Read this file, then `HANDOFF.md`, then `temp/AGENT-HANDOFF.md` when that local
file is present. Read [module architecture](docs/architecture.md) for technical
context. Do not inherit another module's active audit. This module is
pre-release and experimental.

The scaffold decision is [ADR-0001](docs/adr/0001-coc7-scaffold.md). The active
audit is [the Foundry system audit](docs/audits/2026-12-01-coc7-foundry.md).
`main` holds the repository agreement. Implementation stays on the authorized
feature branch named in the handoff.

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
- `main` stays limited to `README.md`, `LICENSE`, `AGENTS.md`, `CLAUDE.md`,
  `CHANGELOG.md`, and `HANDOFF.md` until the owner says otherwise.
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
`npm run test:release` once the scaffold is in the checkout; see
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

Keep the pre-release and experimental designations. SheetDelver is free,
open-source (MIT), and never paid or commercial. This module is a free,
non-commercial, open-source fan project, unaffiliated with and not endorsed by
Chaosium or Paizo. Do not copy Chaosium text into this repository. Do not copy
the Miskatonic Investigative Society Foundry system, its compendium documents,
or its artwork. Placeholder copy must be original. Game mechanics, when
implemented, are reimplemented from stated rules with a recorded source, not
transcribed from that codebase. Paizo community use (2024-08-22) is
non-commercial: community-use attribution applies, and stored mechanics text
stays inside that policy's limits.

This module works with the community CoC7 system for Foundry VTT. It is
unofficial: unaffiliated with, not official for, and not endorsed by Chaosium.
SheetDelver is free, open-source (MIT), and never paid or commercial: a free,
non-commercial, open-source fan project. It avoids a fan-use sign-off by not
using copyrighted material. The native system audited for the scaffold is
community system 9.2, commit `7db9a7ac839e55dc819f0f3c90ac7dc4ea2c8799` on
`develop` (https://github.com/Miskatonic-Investigative-Society/CoC7-FoundryVTT).
That audit is evidence. It is not permission to port the system.

Do not publish a release that adds copyrighted game text, a trademarked catalog
description, or book skill lists.

The inherited platform initiative default is not a rule of this percentile
system. Do not
expose initiative until this module replaces it with an explicit, sourced rule
or an unavailable state.

## Verification commands

From a Core checkout at the pinned release, with this repository at
`data/local/modules/coc7` (or the isolated CI data root):

```sh
npm run test:release
npm run module:check -- coc7
for test in data/local/modules/coc7/src/tests/*.test.ts; do npx tsx "$test"; done
```

`test:release` runs in this repository and does not need Core. The other
commands run from Core. Root TypeScript excludes module source; the module
`tsconfig.json` is the typecheck project. The workflow is
`.github/workflows/ci-coc7.yaml`. Its pinned host ref is the toolchain to use.
Tools may run from Core, but module work does not authorize changing Core files.

## System contract adoption — December 2, 2026

[ADR-0003](docs/adr/0003-system-contract-adoption.md) owns this coordinated adoption. Minimum Core
0.22.3 → 0.24.0, then 0.24.0 → 0.25.0; module API 1.7.0 → 1.8.0; UI API 3.6.0 → 3.8.0;
roll API 1.0 unchanged. CI/release toolchains target published Core 0.25.0.
Do not lower requirements to run on an older host or pre-bump module versions.
Core must publish first. Preserve historical decisions and unrelated module work.

## Shared roll pilot

[ADR-0004](docs/adr/0004-shared-roll-input-pilot.md) is an isolated optional SDK
adoption. Runtime requirements are unchanged; authoring needs SDK3.10/UI3.8 types.
CI remains pinned to published Core0.24.0 until a supporting Core release exists.
Do not publish the pilot with that old build toolchain or raise floors by inference.
The browser fixture is development-only and does not contact Foundry. Its host
imports are test harness wiring, not module runtime dependencies.
