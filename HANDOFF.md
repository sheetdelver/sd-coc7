# CoC7 handoff — December 28, 2026

## Scope and authority

Work remains on authorized `cursor/coc7-rules-coverage`, following checkpoint
`5e5f3a2`. The owner verified the final recipient workflow and authorized a local
commit of the investigator-readiness follow-ups, IR-10 and IR-11, plus PR preparation.
Push, remote PR creation, merge, release, visibility and catalog changes remain
separate operations without current authorization. Preserve unrelated changes and experimental status. Core
is clean; no Core feature/branch work is selected.

Active decision: [ADR-0007](docs/adr/0007-luck-recovery-rounds.md).
Active audit: [investigator readiness](docs/audits/2026-12-28-investigator-readiness.md).
ADR-0006 retains earlier readiness evidence. Historical reports are not task queues.

## Final selected recovery workflow

The owner rejected the investigator review/reset panel. Dashboard **GM Tools →
Keeper tools** now has **Recovery for: Everyone / investigator**, with open/close
controls. Everyone grants one new opportunity to each eligible investigator;
a personal grant affects only that investigator and all their owners. Individual
closure cannot revive a previous shared grant. Everyone operations supersede
individual grants; Close all recovery closes both. Another explicit round grants
another attempt without reversing Luck or replaying an interrupted operation.
No reset command or maintenance panel remains. Experimental reset audit records
remain inert in storage; no deletion/migration is performed.

Sheets contain only player d100 → qualifying 1d10 steps, shown while an applicable
round is open. Generated and physical results are supported. One sheet observer
refreshes status on entry/focus and every 15 seconds while visible. Closing a round
hides its tab and dismisses an unsubmitted dialog. Completed/failed attempts cannot
be repeated in the same round. Pending states and Actor receipts prevent replay.
The Keeper route is server-authorized; selected investigators require ownership.
World/round revisions fence writes. Module investigator mutations share a process
queue; other Core instances and native edits are outside that lock.

Native Recoverable Luck points must be enabled, Pulp recovery must be false, and
custom investigator formulas remain unsupported. The owner explicitly agreed
Development Phase, skill marking and optional-rule switches stay in Foundry.
Core's native world-setting SDK remains read-only. No Core contract change needed.

## Other completed implementation and acceptance

- Percentile checks evaluate once, grade the same result and animate recorded dice;
  zero pairs become 100 before pool selection. Blind privacy remains enforced.
- Routine saves are quiet; Core owns successful roll popups. Errors/partial saves
  remain visible. The old screenshot's exact mismatched totals were not traced.
- Development appears only during the native phase. Eligible successful checks
  star exact skills; manual corrections are locked by default. Full characteristic
  names, larger values and responsive skill layout are implemented.
- IR-10: exact weapon skill IDs govern scores/marks; stale links cannot fall back
  to names. Legacy name-only matches must be unique and cannot auto-mark. Luck
  cannot buy off malfunction; manual edits cap at 99 without changing data on read.
- Native earlier phase acceptance on Core 0.27.1 / Foundry 14.371 / CoC7 9.2 verified
  disabled rejection, development gain/mark clearing/repeat rejection, manual-star
  locks and success/failure/blind marking. Original Actor/items/settings restored;
  temporary skills/messages removed. No passwords/permissions changed. It used a
  review-server restart, so continuous connected-client propagation is unverified.
- Owner accepted enlarged text, stars/status and phase presentation. Native IR-10
  operator acceptance and IR-11 receipt/round acceptance remain separate.

Native toolbar finding: logged in as GM in the approved local world, observed
zero scenes and `canvas.ready === false`; Foundry 14.371 ignored toolbar clicks
before reaching CoC7's registered Keeper group. No native data/settings changed.
GM logged out, owned browser closed, user-started world retained. Owner subsequently
confirmed viewing a scene makes the tentacle work. This is a verified operator
workaround, not an upstream fix.

## Requirements and publication

Published Core 0.27.1 commit `2b04c5dc988a450eca8899519e132e95e8558d4f` supplies the
native namespace/version corrections. Module minimum **0.25.0 → 0.27.1**; baseline
CI pin **v0.25.0 → v0.27.1** (follow-up **v0.27.0 → v0.27.1**). Native CoC7 >=9.2.
Structured-roll adoption: module API **1.8 → 1.9**, UI **3.8 → 3.10**, authoring
SDK **3.10 → 3.12**. Roll API 1.0 and module version 0.0.1 remain unchanged.
IR-10/IR-11 introduce no further floor/version change. Core is published; module
publication/public catalog readiness remains the owner's separate decision.

## Final verification and evidence

TypeScript and all eight source suites pass. Scope regressions cover personal
isolation, preserving another Actor's progress, personal close without fallback,
Close all with no prior shared round, superseding grants, stale requests, restart,
permissions and unsupported formulas, alongside prior receipt/concurrency cases.
Four isolated browser cases pass (light/dark, 320/1440) with actual Core components;
recipient selection, targeted payloads, no reset UI, shared/player flows and modal
closure are checked. A fixture initially expected dialog instead of Core's actual
alertdialog role; corrected. Captures inspected. These are synthetic tests, not
new native round acceptance. No task browser/server retained; user services untouched.

- `/tmp/coc7-target-source.log`: typing + eight suites.
- `/tmp/coc7-target-browser`: four browser cases and captures.
- `/tmp/coc7-target-package.log`, `/tmp/coc7-target-package-8k5qs03u`: contract,
  scoped CSS, three entry bundles, package. Archive inspected; SHA256
  `0f4660856ba147da4b3a0f47e27e5592a6c8adb88e0dbb64790608ed4bb8d98f`.
- Previous `/tmp/coc7-keeper-*` and `/tmp/coc7-ir11-*` demonstrate superseded reset
  placement, not current UI. Earlier `/tmp/coc7-ir9-*` phase evidence and
  `/tmp/coc7-ir10-*` correctness evidence remain historical supporting artifacts.
- Unchanged release helper previously passed 49 cases; not rerun for these UI changes.

## Documentation and remaining work

Updated README, architecture, CONTRIBUTING, rules README, CHANGELOG, AGENTS,
ADR-0007, active audit and both handoffs to describe recipient-scoped rounds.
CLAUDE imports AGENTS; RELEASING and native data-model reference remain applicable.
Core MODULE_AUTHORING/MODULE_MANIFEST/API/UI/architecture contracts are unaffected;
existing dashboard and shared-component contracts suffice. Relative links and
whitespace checked. No embedded screenshots changed; reviewed captures are local
test artifacts. No known public documentation gap for these changes.

Owner visual verification of the final recipient flow is accepted. Detailed native
IR-11 receipt/failure acceptance remains unperformed. Next: owner push/PR and remote
CI; publication remains separate. The local PR draft is `temp/PR-DRAFT.md`. Creation, opposed/combined rolls,
chases, spells, Pulp/talents, native prepared-effect parity and advanced scene/weapon
work remain deferred. Foundry 13 and uninterrupted phase propagation are unverified.
