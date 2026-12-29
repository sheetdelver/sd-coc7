# ADR-0007: Keeper-controlled Luck recovery rounds

**Status:** Completed — selected recovery workflow published in 0.1.1
**Date:** 2026-12-28

## Current closeout — December 29, 2026

The owner accepted the final investigator presentation and recipient-scoped Keeper
workflow. Commit `a5ed545` in [PR #1](https://github.com/sheetdelver/sd-coc7/pull/1)
passed [remote validation](https://github.com/sheetdelver/sd-coc7/actions/runs/52451311871):
49 release-helper tests, contract/type/source checks, four isolated browser cases
and distributable packaging. Final documentation head `868632b` passed remote CI in run 52549351494. PR #1
was squash-merged as `b9a28be`; the repository is public. Experimental release
[0.1.1](https://github.com/sheetdelver/sd-coc7/releases/tag/v0.1.1) is published and
listed in the official catalog. Exact-tag validation, publication and an isolated
public managed installation passed. The failed 0.1.0 tag remains unpublished.

Detailed native recovery failure/receipt tests and uninterrupted native phase
propagation are not established by those checks. Separate Foundry 13 verification
is not a release requirement, per the owner. Publication is tracked in
[the first-publication checklist](../PUBLICATION.md). Earlier evidence below is
chronological: statements that CI or operator review were pending describe those
checkpoints, not the current state. Superseded reset controls are not supported UI.

## Context and scope

After ADR-0006's investigator corrections, the owner selected standard optional
Luck recovery. The Keeper decides when the table is due recovery; opening skill
Development must not silently authorize repeated Luck attempts. The player needs
a short guided process with generated or physically rolled dice at both steps.
This is module work on the existing authorized investigator branch, not a Core
contract change, release or authorization for Git writes.

Installed community CoC7 9.2 registers `developmentRollForLuck` and
`pulpRuleDevelopmentRollLuck` as world booleans, default false. Native `developLuck`
uses d100 above current Luck for standard 1d10 recovery; `setLuck` caps at 99.
Its sheet exposes recovery in Development. That interface placement is distinct
from the optional tabletop session timing: the Keeper Rulebook p. 99 describes
recovery after a session (see the [discussion referencing that rule](https://basicroleplaying.org/topic/10676-luck-improvement-question/)).
Native Pulp amounts and actor custom recovery formulas remain outside this scope.

## Decision

- Declare the two exact native setting keys with proven defaults and minimum 9.2.
  Hide the recovery tab when the optional setting is off/unavailable. Players also
  require an open round. Keepers manage rounds from a separate dashboard tool. Unknown Pulp
  values, enabled Pulp recovery and nonempty/invalid custom formulas fail closed.
- Provide a separate Luck recovery sheet tab, independent of Development Phase.
  Dashboard GM Tools → Keeper tools opens/closes a round for Everyone
  or one selected investigator. Sheets
  contain no Keeper management controls. Opening for Everyone requires no Actor.
  Server identity/ownership gates remain authoritative. Confirmation uses Core's
  shared component; granting another round never undoes Luck already gained.
- Permit one attempt per investigator per round, shared by all owners. Failed checks
  also complete an attempt. A new round is an explicit Keeper decision; no clock,
  calendar, browser session or development-phase transition infers entitlement.
- Step one records a d100 and starting Luck. Above current Luck qualifies; equality
  or below finishes without recovery. Step two records 1d10 and automatically adds
  it to current Luck, capped at 99. Both steps use the configured shared roller,
  including validated manual entry. Blind recovery is rejected because visible
  progress and Actor changes disclose the outcome. Other visibility modes remain.
- Persist module-owned round/progress records through the SDK DataStore, keyed by
  native instance/world and actor identities. Do not build a second world cache,
  write native settings or use localStorage for authorization. Only the latest
  attempt and latest personal grant are retained per investigator; old experimental
  reset records remain inert, with no reset command exposed.
- Save an executing intent before evaluating dice and save the evaluated check
  before offering the next step. Preserve ready/completed progress across page or
  server restarts. Ambiguous interrupted evaluations remain blocked, not rerolled.
- Save the gain intent before applying it. Write Luck and a namespaced completion
  receipt (`flags.sheetdelver.coc7LuckRecovery`) in one caller-authorized Actor patch.
  An exact receipt resolves a lost acknowledgement without applying the gain again.
  A missing receipt never licenses replay; only an explicit new Keeper round can authorize a new attempt.
- Serialize module investigator writes and round transitions within the Core process.
  Fence native world revisions and recheck Luck after rolls. No distributed lock or
  atomic compare-and-swap against native clients/other Core instances is claimed.
- Post one shared chat result per acknowledged dice step, preserving recorded rolls.
  Manual values produce no substitute dice. Chat failure never reruns recovery.
  One owned-sheet observer refreshes module round progress on entry/focus and every
  15 seconds while the page is visible, even when the recovery tab is hidden. It
  does not monitor or bootstrap Foundry/world lifecycle.

## Failure and operational boundaries

The SDK DataStore is durable local module storage, not a native campaign setting.
Back it up with SheetDelver data. Missing/corrupt existing records fail closed where
observable; deleting the store is not a supported reset workflow. Actor receipts
supplement progress but do not provide distributed coordination. One active
SheetDelver instance should manage these rounds for a world. Direct native Luck
edits remain possible and can race beyond the module's queue; source rechecks are
not a native transaction lock. Keep ambiguous outcomes with the Keeper rather than
asking players to choose backend recovery actions.

Closing a round blocks unfinished attempts. Opening another grants a fresh
opportunity without resuming the old one or reversing any gains. Individual grants
are Actor-scoped overrides tied to the current shared revision. Personal closure
never revives an older shared round; opening or closing Everyone supersedes all
existing overrides. There is no reset command or review-maintenance workflow.
No secrets or full Actor copies are persisted. Actor ownership is checked before investigator progress can be read; world-wide
status and the bounded investigator selector require Keeper identity. The separate
Keeper route rejects non-Keepers before listing documents and requires the native
context revision on mutations. Development/optional-rule writes remain in Foundry.

## Verification and documentation

Route regressions cover Keeper/owner gates, disabled/unsupported rules, strict manual
bounds, visibility, check equality/failure, 99 cap, concurrency, restart resumption,
lost patch acknowledgement, ambiguous evaluation/patch outcomes, storage failure,
world isolation and stale competing investigator edits. Browser tests cover the
actual shared dialogs, manual steps, tab resumption, player/Keeper controls and
responsive layouts. These are isolated fixtures; native acceptance is separate.

README, architecture, rules reference, CONTRIBUTING, agent guidance, changelog and
handoffs track this feature. No application/module version, SDK/API floor or Core
export changes. Public release, remote CI and further optional rules remain separate.


### Local acceptance

All eight source suites and TypeScript pass. Four isolated browser cases pass
(light/dark host; 320/1440 widths) with actual shared roll/confirmation components.
They verify Keeper-only controls, two physical-roll entries, tab resumption,
completed/reset states, native-option hiding and the absence of unrelated normal
check controls. Captures were inspected. Contract validation, scoped CSS, all
entry bundles and isolated packaging pass; runtime archive contents were checked.
No native world was changed, no service was started, and Core remains clean.
The owner subsequently verified the final recipient workflow below. Detailed native
receipt acceptance and remote CI remain outstanding.


### Player visibility refinement

The owner clarified that players must not see Luck recovery before the Keeper
opens a round. The sheet now uses its single shared recovery controller to gate
navigation by round status. Keepers can still open a closed round. Closing a round
hides the player tab, returns to Investigator and dismisses an unsubmitted dialog
without rolling or writing. Completed attempts remain visible during the open round.
Source/type and four browser cases pass, including closed/open discovery, role
visibility, closure with a dialog open, and reopening without a sheet reload.
Native tentacle controls were inspected as a toolbar group, not a window launcher;
the user's reported lack of additional buttons is not reproduced by these fixtures.

### Earlier dashboard placement (superseded below)

The owner rejected world controls inside character sheets. Keeper tools now appears
in Core’s GM Tools dashboard section, with actor-independent round open/close and
an investigator selector for review/reset. Both player and GM sheets retain only
recovery dice steps during an open round. The world round remains one shared
opportunity for all eligible investigators, not an actor-specific grant.

The owner confirmed that viewing a native Foundry scene restored the tentacle tools.
Development Phase and native optional rules stay controlled there; the public Core
world-setting SDK is read-only. This change uses existing dashboard/tool contracts,
with no Core edits, new compatibility floors or release version changes.

Dashboard refinement validation: all eight source suites/typecheck, four isolated
browser cases and contract/package validation pass. Screenshots were inspected;
all tests use fixtures, with live recovery acceptance still pending. Updated README,
architecture, CONTRIBUTING, changelog, audit and handoffs describe the final placement.

### Selected recipients instead of reset controls

The owner rejected the investigator review/reset workflow as unrelated to normal
play. The final tool has one recipient selector (Everyone or an investigator),
Open recovery / Open another round, and Close recovery / Close all recovery.
Personal grants leave others' progress unchanged. An Everyone transition replaces
all prior personal overrides. Keeper and owner checks, native rules, receipts,
world/round fencing and the shared process queue remain authoritative. The old
reset endpoint action is rejected; stored experimental audit records are retained.

The UI remains dashboard-owned; native Development Phase/optional rules remain in
Foundry. README, architecture, CONTRIBUTING, rules reference, agent guidance,
changelog, audit and handoffs must describe recipient selection, not a reset flow.
No application, module or contract version changes are introduced.

Recipient-scope verification: TypeScript/eight source suites pass, including
independent grants, no fallback after personal closure, superseding Everyone
operations, preserved other-Actor progress, stale requests and restart behavior.
Four isolated browser cases pass with actual shared components; captures inspected.
Contract/CSS/bundles/package checks pass; archive inspected. Native scoped-round
acceptance remains pending, and no Git or remote writes were performed.

The owner verified the final recipient workflow and authorized the local checkpoint
and PR preparation. This acceptance does not claim new native failure-injection or
receipt-persistence tests beyond the isolated coverage recorded above.
