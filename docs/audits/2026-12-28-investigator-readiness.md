# Investigator readiness audit — 2026-12-28

Active scope: [ADR-0006](../adr/0006-investigator-readiness.md).
Native reference: installed community CoC7 9.2, Foundry 14.371; read-only inspection
of native damage, Sanity, movement and skill-development behavior. No native code,
compendium prose or artwork is copied. This is interoperability evidence, not
permission to redistribute the native system or proof of all optional rules.

| ID | Finding | Disposition |
| --- | --- | --- |
| IR-1 | Vitals, conditions and harm writes are fire-and-forget; compound changes split across requests | Fixed: awaited owner-scoped operations and safe failure feedback |
| IR-2 | Development permits gain without check, uses captured experience, leaves failed marks | Fixed: one user action; embedded skill update and separate mastery acknowledgement |
| IR-3 | Sanity threshold caps loss; odd HP wound threshold rounds down | Fixed; failing regression reproduced before correction |
| IR-4 | Last grade can be spent against a different target; fumble may yield negative Luck cost | Fixed: synchronous target/model binding and server validation |
| IR-5 | Current guides still call released SDK APIs upcoming and retain obsolete setup instructions | Updated current guides; historical ADR supersession retained |
| IR-6 | Published toolchain pin and explicit module typechecking need verification | Verified: published v0.27.0 pin, module typecheck, source runner, packaging and 49 helper tests |

## Existing acceptance

ADR-0005 records structured percentile checks on local Foundry 14.371 / CoC7 9.2,
including player visibility and recorded-dice rendering. Those results remain valid
for that change; they do not establish acceptance of the new mutation work.

## Deferred boundaries

Creation, opposed/combined rolls, chases, spell automation and optional Pulp/talent
workflows remain outside this investigator release scope. Foundry 13 live acceptance
and publication remain unperformed. Retain the experimental designation.

## Additional finding and correction

IR-7: the first live mark trial showed why partial `Actor.items` arrays are unsafe
through the native transport: a partial list replaced the collection in Core's
projection. Restoring references alone also left placeholder projections. Recovery
used captured source and dedicated embedded updates, then native readback verified
all 43 original item IDs/content and Actor system fields. No other Actor was used.
The final implementation never writes `Actor.items`; mark/development use SDK
`documents.items.update`, tested with a real 43-item sibling collection.

A final parent write can no longer overwrite siblings. Development's mastery Sanity
is a second document write; failure after skill commit returns an explicit partial
acknowledgement. It never repeats the gain. Deterministic tests cover that failure,
chat failure after commit, stale state during dice evaluation, missing ownership,
invalid intents and attempted field injection.

## Verification results

- Seven source test files and module TypeScript: pass on Core v0.27.0 contracts.
- Regression inputs: threshold 5 does not cap a 10-point Sanity loss; depleted Sanity
  counts only actual loss; 6 damage is below half of 13 HP; development at/above
  100 is possible on 95; Luck fumbles cannot generate a negative cost.
- Browser: light/dark host, 320/1440 widths; actual shared dialog/dossier rendering,
  privacy, failure, pending and retired-request behavior. Fixed narrow skill-row
  overlap; inspected new captures. No embedded README screenshots are stale.
- Native: Foundry 14.371 / CoC7 9.2, passwordless ptest. UI HP 10→9, subsequent
  save 9→8, stale draft rejected 409, Sanity 80→75 and daily loss 0→5, prone flag,
  one 5-point hit sets HP 3 and major wound. Temporary zero-base skill development
  gained 9, cleared its mark and preserved 43 sibling items; another development
  without a mark was rejected. Reads used the authorized Core projection; final
  restoration was independently checked in the native Foundry browser.
- Cleanup: temporary skill and one development message deleted; Dennis's original
  system and all 43 item contents match baseline (write timestamps naturally differ).
  Owned browser closed, ptest logged out, 8100/8101 review stopped, Foundry retained.
- Tooling: 49 standalone helper tests; eight helper/test files byte-identical to
  Shadowdark/Mörk Borg; workflows use v0.27.0. Contract validation, scoped CSS,
  logic/UI/server builds and distributable archive pass. Archive contains only
  manifest, compiled entries, original assets, README and LICENSE.

## Publication assessment

### Tooling parity verification

Compared the current CoC7 checkout with D&D5e, Shadowdark, Mörk Borg and Core's
module scaffold. All eight shared release/artifact/reuse/publication scripts and
their tests are byte-identical. Workflow comparison confirms the same publication
gates, with CoC7's own module ID and published v0.27.0 toolchain pin.

| Capability | CoC7 entry point | Verification |
| --- | --- | --- |
| Local typing and source tests | `npm run check:source` | Module tsconfig and all seven suites pass |
| Contract, imports, CSS and bundles | Core `module:check -- coc7` | Pass; includes module typing |
| Archive, checksum and install manifest | Core `module:package -- coc7` | Built and archive members inspected |
| Release preparation, dry run and resume | `npm run release:tag` | Shared helper; fixture coverage |
| Release tool regressions | `npm run test:release` | 49 tests pass |
| PR/main/tag validation | `ci-coc7.yaml` | Source tests, contract checks and packaging wired; remote run pending |
| Exact/metadata-only CI reuse | `ci-reuse.mjs`, `ci-artifacts.mjs` | Same reviewed helpers and regression tests as peers |
| Separate publication | `release-coc7.yaml`, `publish-release.mjs` | Exact-tag CI gate; verified artifacts published without rebuilding |
| Release history | CI-bundled Core history generator | Included in publication bundle and invoked by publisher |
| Browser checks | `scripts/shared-roll.browser.mjs` | Four cases; wired into full CI validation after the owner's follow-up selection |

No shared publishing script is missing. D&D's native oracle scripts and
Shadowdark's creator/treasure tests cover those modules' own behavior and are not
generic tooling requirements. The initial comparison found browser fixtures were
local-only in CoC7 while Shadowdark ran them in CI. The owner selected that gap:
CoC7 now installs isolated Playwright 1.56.1/Chromium on Ubuntu 24.04 and runs all
four cases during full validation. Available screenshots and a JSON result report
are uploaded separately for 14 days, including assertion-failure evidence.
Shared CI reuse rules remain unchanged; these workflow/fixture changes require
full validation. No browser dependency is added to application/runtime packages.
All four cases passed locally using Playwright 1.56.1 and its Chromium 1194 build.
The local workstation is Ubuntu 26.04, so the local download/run explicitly selected
the Ubuntu 24.04 browser build; CI's runner is pinned to Ubuntu 24.04 and needs no
platform override. Workflow YAML, reuse guards, validation order and separate
artifact retention were checked. A disposable fixture with a deliberately wrong
assertion exited nonzero and saved a failed JSON report plus screenshot. Documentation
links and whitespace checks pass. This is local evidence, not a completed Actions run.
Remote Actions execution, repository permissions/settings and actual publication
were not exercised by this local comparison. No release helper was run against
the real repository to create commits, tags or remote writes.

### Release decision

The selected investigator scope is implemented with the above evidence. Keep the
experimental designation. Remote branch CI and owner review of the final UI remain
publication gates; Foundry 13 is not live-verified. Mastery gain and partial-save
faults are deterministic tests, not live forced outcomes. Optional Pulp/talent rules,
creation, opposed/combined rolls, chases, spells and native status-effect automation
remain separate decisions. No additional content has been silently included.
