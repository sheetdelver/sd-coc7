# Investigator module handoff — December 28, 2026

## Selected scope and authority

The owner selected finishing the investigator scope and aligning module tooling
before reconsidering other features. Work remains on `cursor/coc7-rules-coverage`,
based on `58df53c`. The owner authorized committing this checkpoint, including
structured-roll adoption, investigator readiness and CI browser checks, and will
test it next. No push, PR, merge, release, visibility or catalog update is authorized.
Preserve the owner's existing work. `main` still has the separately
recorded six-file agreement until the owner authorizes merging implementation.

Active decision: [ADR-0006](docs/adr/0006-investigator-readiness.md).
Active audit: [investigator readiness](docs/audits/2026-12-28-investigator-readiness.md).
The original December 1 audit is historical evidence, not a task queue.

## Verified implementation

[ADR-0005](docs/adr/0005-structured-roll-results.md) implements one graded
percentile chat result with original recorded dice and 0–2 bonus/penalty markers.
Zero pairs map to 100 before selection. Manual results animate no dice; non-GM
blind HTTP responses disclose no outcome. Existing local Foundry 14 percentile
acceptance is retained with its native-version limitations.

ADR-0006 adds owner-bound investigator intents with stale-draft checks and awaited
writes. Skill marks/development use the SDK embedded Item API, never a partial
parent item collection. Development checks, applies gain and clears marks in one
user action; mastery Sanity is a second acknowledged write with explicit partial
failure handling. There is no automatic retry or cross-document transaction.

Sanity thresholds no longer cap loss; wound rounding and existing-major-wound
behavior are corrected. Manual Luck grading stays bound to its own target/model
and cannot spend on Sanity, Luck, fumbles or pushed results. Narrow skill rows wrap.
Stored condition flags are editable; native effect/icon creation and expiration
are not automated by the module.

Core owns lifecycle/authorization/shared UI. No Core application code, production
configuration, sibling module or native system implementation was changed.

## Versions and tooling

Module version 0.0.1 and experimental status remain unchanged. Relative to the
prior adoption baseline: module API **1.8→1.9**, UI API **3.8→3.10**, authoring
SDK **3.10→3.12**. App minimum 0.25.0 and roll API 1.0 remain unchanged.
CI/release toolchain **v0.25.0→v0.27.0** (the temporary 01efaf6c pin is superseded).
Core v0.27.0 is published and is the first release satisfying these combined floors.
Module publication is separate and unperformed; do not lower requirements.

`npm run check:source` typechecks this module and runs all source test files using
Core's installed toolchain. CI's contract check already typechecks, so it uses
`--tests-only` afterward. `npm run test:release` is dependency-free and uses fixtures.
All eight release/reuse/publication helper and test files match Shadowdark/Mörk Borg.
No new runtime npm dependency or module version authority was added.

## Verification and cleanup

- Seven source suites, module TypeScript, contract/scoped-CSS checks and three
  entry bundles pass. A runtime archive was built and its members inspected.
- 49 standalone release-tool tests pass. Early sandbox loopback restrictions were
  resolved by running the fixture tests with local test-server permissions.
- Four actual dossier/shared-dialog browser cases pass (320/1440, light/dark).
  Captures inspected, including corrected narrow skill rows. No embedded README
  screenshots changed; new captures are test artifacts, not published assets.
- Local Foundry 14.371 / CoC7 9.2: owner-prepared disposable Dennis Baldwin, ordinary
  passwordless ptest. Vitals, harm, flags, stale rejection, marks and development
  pass. The first live trial caught unsafe parent-item replacement; the final route
  uses embedded updates and preserves 43 siblings. That failed approach is removed.
- Final native browser readback confirms Dennis's original system values and all
  43 item IDs/content, ignoring write timestamps. Temporary skill and one test
  development message deleted. No other investigator was changed.
- Owned browsers closed, ptest logged out, task review manager stopped. Ports
  8100/8101 are no longer retained by this task; user Foundry 30000 remains running.
  No password was used or set. The owner enabled investigator-wizard permission;
  this task neither changed that permission nor used the wizard.

Mastery/partial-save fault cases are deterministic route tests, not forced live
draws. Native Foundry 13 and remote CI remain unverified. Cross-client writes can
race after the final snapshot check; no compare-and-swap guarantee is claimed.

## Documentation disposition

Updated README, architecture, new CONTRIBUTING, changelog, AGENTS, this handoff,
ADR-0002 supersession, ADR-0005 published-toolchain addendum, ADR-0006 and its audit.
The data-model reference retains its field evidence; unsupported legal assurances
were removed. RELEASING procedure remains correct; its stale module count and
Node.js spacing were corrected during the tooling parity review.

Core MODULE_AUTHORING, MODULE_MANIFEST, API, UI, CONTRIBUTING, architecture and
published contract constants were checked. Adoption adds no Core exports; no
additional Core guide change is needed for module-owned intents. The earlier Core
release wording corrections were committed by the owner in d03226a1. Relative file links in all 12 changed Markdown guides, Core ADR metadata and
whitespace checks passed at final closeout. The CI tests-only runner also passed
all seven suites. Listener inspection confirmed only Foundry on port 30000;
ports 8100/8101 are stopped. Keep public
readiness limits explicit; a private repository becoming public is an owner action.

## Remaining decisions

Follow-up tooling comparison confirmed all eight shared helper/test files match
D&D5e, Shadowdark, Mörk Borg and Core's module scaffold. The active audit contains
the command/workflow matrix. The owner then selected CI browser automation:
full validation now runs the four-case fixture with isolated Playwright 1.56.1
and Chromium on Ubuntu 24.04. Local execution with that pinned browser passes;
workflow YAML, reuse guards, ordering and evidence retention checks pass.
A disposable negative fixture confirmed nonzero failure, failed JSON and screenshot
output. Documentation links and whitespace checks pass. Screenshots/results are
separate 14-day artifacts. Remote repository
permissions/settings, the updated Actions run and actual publication remain unverified.

Owner UI acceptance, remote CI, then a separately authorized
module release/publication and official catalog inclusion. Retain experimental
status during evaluation. Creation, opposed/combined rolls, chases, spell automation,
Pulp/talent workflows and native status-effect lifecycle remain deferred. These are
not reopened by older ADR checklists. D&D and Core's other parked work remain separate.
