# Investigator readiness audit — 2026-12-28

## Completed selected scope — December 29, 2026

The selected investigator scope and Luck recovery follow-up are implemented under
[ADR-0006](../adr/0006-investigator-readiness.md) and
[ADR-0007](../adr/0007-luck-recovery-rounds.md). The owner accepted the final UI.
[PR #1](https://github.com/sheetdelver/sd-coc7/pull/1), commit `a5ed545`, passed
[remote CI](https://github.com/sheetdelver/sd-coc7/actions/runs/52451311871), including
49 helper tests, contract/source checks, four browser cases and packaging on Core
v0.27.1. Final documentation head `868632b` also passed remote CI in run 52549351494.

PR #1 was squash-merged as `b9a28be`, and the repository is public. Experimental
[0.1.1](https://github.com/sheetdelver/sd-coc7/releases/tag/v0.1.1) is published and
listed in the official catalog. Exact-tag validation and publication passed; Core
installed the public package in an isolated data directory, verified integrity and
history, matched native CoC7 and retained disabled-by-default state. No Foundry
connection was made. See [publication evidence](../PUBLICATION.md). The failed
0.1.0 tag was retained without publication; its hardcoded version test is corrected.
Native recovery failure/receipt testing and uninterrupted phase propagation
remain unverified. Separate Foundry 13 verification is not a release requirement,
per the owner. Deferred rules below remain outside the selected scope. Earlier sections preserve dated evidence and superseded iterations; their
older toolchain pins and pending-CI statements are not current requirements.

Initial scope: [ADR-0006](../adr/0006-investigator-readiness.md).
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

### IR-8: Operator notification overlap

The owner observed a saved toast for each HP/Sanity tick and two visually distinct
roll cards. One screenshot showed different totals (36 and 63). Source inspection
found module response notifications alongside Core's authorized chat preview;
the former is immediate, while the latter may wait for dice presentation and is
updated independently. That permits different rolls to appear simultaneously.
The screenshot's precise event ordering was not independently traced, and no
claim is made that this particular capture proves a second dice evaluation.

Removed module success/info result toasts and generic saved feedback for routine
vital/condition/mark changes. Core retains roll-card presentation, including normal
privacy and animation timing. Save errors, partial saves, refresh failures and
chat failures remain visible. Inline summaries remain where useful.

The browser regression failed on the former duplicate blind-check notification
before the fix, then passed all four cases. It checks quiet HP/Sanity saves, no
extra check/development success cards, and preserved error/partial-save notices.
The route regression checks matching response/card totals alongside its existing
one-evaluation/one-message assertions. No Core code or roll mathematics changed.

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


## IR-9: Native phase, automatic stars and readability

Operator follow-up found development available outside its phase and ambiguous
Mark/Check controls. Implemented a separate Development tab gated by native
`CoC7.developmentEnabled`, with server enforcement and post-roll revision fencing.
The generic check route rejects improvement requests. Skills use a filled/outline
star, manual overrides locked by default, and a distinct Roll control. Body text
and difficulty columns are larger; mobile skill rows retain separate labels.
The requested step-through development modal remains explicitly deferred.

Read-only inspection of installed CoC7 9.2 / Foundry 14.371 confirmed native
`developmentEnabled` default false and `xpEnabled` default true, automatic marking
for eligible non-blind successes, and the manual GM exception. No native code is
copied. Exact owned skill IDs are required for automatic writes, including weapon
skill links. Unknown settings fail closed; failed marking warns without rerolling
or duplicating the posted chat card. Development and manual marks retain dedicated
embedded Item writes and source/revision checks.

This exposed Core's lowercase native setting validator and three-part version
assumption. Separately approved Core branch `fix/native-setting-system-ids` repairs
identity propagation and native numeric version comparison. CoC7 declarations now
use exact keys and minimum-only `>=9.2`, consistent with Core ADR-0077. No version
metadata, contract floor or CI pin was changed. Published Core v0.27.0 cannot load
these declarations; supporting Core publication and the subsequent module pin/floor
reconciliation are release prerequisites. Earlier IR-6 released-toolchain results
predate this follow-up and do not validate it.

Verification: all seven module source suites and typecheck pass. Route cases cover
closed/unknown phase rejection, player/GM manual marking permissions, successful and
failed checks, blind privacy, absent/excluded/already-marked skills, exact weapon
links, failed mark writes and retired contexts. Isolated contract validation,
three-entry bundling and packaging pass against the working Core fix. Four browser
cases cover light/dark host appearance at 320/1440 widths, locked stars, phase and
ownership gates, quiet saves, failure notices and mobile label containment. The
fixture now explicitly compiles module Tailwind sources; visual inspection caught
and corrected overlapping narrow difficulty labels. No screenshot embeds were added.

No new live Foundry mutation or phase-transition trial was run for IR-9. Earlier
Dennis Baldwin acceptance remains valid only for its recorded scope. Owner review,
remote CI, new live phase acceptance and supporting Core publication remain open.


### IR-9 host dependency resolved — Core 0.27.1

The owner completed Core publication. [Release v0.27.1](https://github.com/sheetdelver/sheetdelver/releases/tag/v0.27.1)
is public and non-prerelease, tagged at `2b04c5dc988a450eca8899519e132e95e8558d4f`.
[Core CI](https://github.com/sheetdelver/sheetdelver/actions/runs/52322732705) and
[publication](https://github.com/sheetdelver/sheetdelver/actions/runs/52323791826)
both passed. Current Core checkout matches that tag with no tracked changes.

CoC7's application minimum is **0.25.0→0.27.1**; both workflow pins are
**v0.27.0→v0.27.1** (baseline before structured rolls was v0.25.0).
SDK/API requirements, module version 0.0.1 and experimental status are unchanged.
Manifest, presentation assertion, contributor/architecture/readme guidance, AGENTS,
changelog and handoffs agree. The earlier unpublished-host blocker is resolved;
its dated findings above remain historical.

Revalidation on released Core passed all seven source suites and module typing,
contract/import/scoped-CSS checks, three entry bundles, packaging and four isolated
browser cases. Workflow YAML/pin checks and runtime archive inspection pass. No
remote CoC7 CI was dispatched and no module commit, push or publication occurred.
The live phase-gate acceptance below supplements those fixtures. Owner UI review and
continuous connected-client phase propagation remain separate. The guided development
wizard stays deferred.


### IR-9 live phase-gate acceptance — Core 0.27.1

Local Foundry 14.371 / CoC7 9.2, passwordless ordinary ptest, owner-provided
Dennis Baldwin. A fresh source snapshot contained 43 original items. Tests used
a separately created temporary skill, leaving existing skills and resources intact.

- Native phase false / marking true reached the prepared investigator model.
  Development displayed the Keeper-phase explanation with no Develop button.
  A direct development request returned 400 and left the marked skill unchanged.
- Manual stars started locked, could be explicitly unlocked and toggled through the
  rendered UI, and relocked after leaving and returning to Skills.
- The real check endpoint accepted deterministic manual percentiles: failure 100
  left the skill unmarked; blind success 1 exposed no total and left it unmarked;
  self-visible success 1 automatically marked the exact skill. The filled star was
  confirmed on the refreshed sheet. These are live route/write checks using manual
  results, not additional native random-dice animation acceptance.
- Core occupied the only available Gamemaster account. With the owner's direction,
  the task review server was stopped, the native setting changed through Foundry,
  the GM browser logged out, and the review server restarted. Phase true reached
  the model and enabled the Development UI. A live development request rolled a
  gain of 1, cleared the temporary skill's star and preserved all 43 siblings.
  A repeated request without a star returned 400.
- Both temporary skills and four task-created chat messages were removed. Native
  Foundry readback matched all original item IDs/content and Actor system, flags,
  ownership, name and type. Write timestamps were not required to match. The native
  phase was restored to false and marking remained true; no password or permissions
  were changed. Owned browsers closed and accounts logged out. Ports 8100/8101 were
  stopped; the user's Foundry process on 30000 remained running.

This establishes both live phase gates and embedded-write behavior after native
setting changes across a review restart. It does **not** establish propagation to
an already-connected sheet while a separate Keeper changes the setting. That
requires an independently available Keeper session; no account was evicted or
promoted for this test. Unknown settings, disabled marking, exact weapon links,
retired contexts and fault cases retain their isolated regression coverage.
No module code change was needed during this acceptance run. Remote module CI,
owner UI acceptance and publication remain separate. No follow-up Git write occurred.


### IR-9 operator layout follow-up

The owner verified enlarged skill typography and star/status behavior, then selected
hiding Development outside its enabled phase and improving the large investigator
cards. Development now disappears for false/unknown phase values. If it was open,
the sheet returns to Skills and dismisses a pending improvement dialog. Existing
server checks still reject development outside the phase.

Characteristic cards spell out names, use 36px primary scores and 18px labels, and
name Hard/Extreme secondary values. Vitals use the same larger values/labels, 44px
plus/minus controls and larger Check buttons. Narrow screens stack cards instead
of squeezing full labels. No mechanics, SDK contracts or version floors changed.

Seven source suites and module typecheck pass. Four isolated browser cases pass at
320/1440 widths in both host appearances, including false/unknown phase tab absence,
return to Skills, dismissal of an open development dialog and restored enabled-phase
access. Investigator screenshots were inspected at desktop and narrow widths with
no horizontal overflow. The test fixture's world import now resolves from its own
module root, so CI does not depend on a workstation-specific path. These are UI
fixture checks, not new live Foundry propagation evidence. No embedded screenshots
changed and no task browser/service remains running from these fixture checks.


## IR-10: Investigator closeout rules audit

**Disposition: closeout corrections recommended before acceptance.** This review
read the current module rules, adapter, action/check routes, UI, tests, manifest and
workflow declarations against installed CoC7 9.2 / Foundry 14.371 and Chaosium's
public introductory rules. It did not mutate a native world, start a service,
change module implementation or perform a comprehensive Core security audit.

### Confirmed corrections

| ID | Priority | Reproduction and impact | Required correction / acceptance |
| --- | --- | --- | --- |
| IR-10a | High | `readWeapons` combines ID and name matching in one `find`. Earlier skill A named Firearms at 20 wins over explicitly linked skill B at 80. `skillTotal` becomes 20 while `skillId` remains B, so rolling and automatic marking disagree. | Resolve the explicit ID first and use the same resolved identity for score and marking. If legacy name matching is retained, require a unique name and never override an explicit valid ID. Cover duplicate names, stale IDs and reordered items. |
| IR-10b | High | Weapon roll95, skill80, malfunction90, Luck20: the investigator action returns200 and writes Luck5, converting a malfunction into a successful roll. Neither its server branch nor the UI Luck predicate checks the weapon malfunction. | Reject normal Luck adjustment for a malfunction on the server and disable it in the UI. Preserve the original malfunction result. Pulp-specific exceptions remain outside current scope. Cover malfunction below the fumble threshold as well as ordinary eligible failures. |
| IR-10c | Medium | A manual Luck edit120 returns200 and writes120. Both the UI and server treat Luck as having no maximum, whereas native `setLuck` caps it at99. | Apply the native maximum consistently in preparation/presentation and authoritative action validation. Cover 98→99, increment at99, typed over-limit input and direct requests. Do not silently rewrite existing actors during reads. |

The isolated audit probe exercised the real module readers and action handler with
mock SDK writes. It established the outcomes above without changing a real Actor.
Its local script/results are retained under the module's ignored `temp/`; the table
is the durable reproduction description. These cases are absent from the existing
passing suites and should become regression tests with the fixes.

Native reference points: `CoC7ModelsActorDocumentClass.setLuck`, the dice pool's
Luck-button eligibility (`isMalfunction`), and embedded weapon skill links. Chaosium's
[optional Luck summary in The Lightless Beacon](https://www.chaosium.com/content/FreePDFs/WeAreAllUs/2019/The%20Lightless%20Beacon%20-%20Call%20of%20Cthulhu.pdf)
also excludes weapon malfunctions from ordinary Luck adjustments. Public search
indexed that passage; direct PDF retrieval failed during this audit, so native
source inspection supplies the independent implementation evidence.

### Coverage boundaries to make explicit

- **Luck recovery:** native `developmentRollForLuck` is an optional setting (default
  false), separate from starred-skill development; native `developLuck` exists.
  The module has neither this declaration nor a recovery action. This is a coverage
  decision, not permission to silently add a rule or allow repeat recovery. Keep it
  explicitly unsupported until selected, with native gating and one-session policy
  considered if implemented.
- **Optional rules and prepared effects:** declarations currently cover only phase
  and marking. Optional Pulp/talent rules remain deferred. `allowPushFumbles`, flat
  modifiers and native active-effect skill overrides are not modeled. Standard
  source-derived adjustment totals are supported; full native-effect parity is not.
  Add clear supported-scope wording rather than claiming that all native world
  options or prepared values are honored. Do not reopen Core's parked preparation
  runtime work as part of this module audit.
- **Advanced combat:** actual weapon Damage uses the normal band, with no automatic
  impale/extreme-success or target workflow. The separate range calculator can
  display the other stored bands. Ammunition, opposing defenses, armor application,
  healing/recovery schedules and effects remain manual/native. Existing broad
  labels such as weapons/conditions being ready must be read with these limits.
- **Missing damage inputs:** `damageLine(null, 'full', null)` produces `0+0`.
  Installed native damage helpers also default absent components to zero, so this
  is not established as a rules-parity bug. Decide whether the module's stated
  missing-data policy should instead disable such damage actions; test that decision.

### Small closeout cleanups

- Retire unused `percentileFormula`, `percentileFace`, `usesActorPercentileRoll`
  and `attachesRecordedDice` helpers where no runtime caller remains. In particular,
  tests still bless the old min/max formula known to mishandle the00+0 candidate.
  Current structured checks use the correct pair-first calculation; this is dead
  compatibility code/test cleanup, not a current roll regression.
- Bring `src/rules/README.md` into line with architecture: its Sanity-limit wording
  is ambiguous and its categorical distribution/legal assurances do not belong in
  a technical rule reference. Keep the neutral third-party notice used by README.
- The owner decided a separate development wizard is unnecessary: the eligible
  list and per-skill action already provide the workflow. Replace the old deferred
  wizard language with this disposition. No new wizard is selected.
- The empty development list already says no skills are marked. A clearer completed
  state is a small optional presentation refinement, not a new rules engine.

### What this review confirmed

The check route uses one evaluated result, maps each00+0 pair to100 before keeping
bonus/penalty candidates, grades before publishing and preserves blind response
privacy. Development uses the native above-skill/or95+ criterion, 1d10 increase,
90-point mastery boundary, star clearing and embedded Item writes. Phase and owner
gates remain server-side; partial mastery saves cannot replay a committed skill gain.
Damage-after-armor and Sanity loss retain their previously verified basic rules.
The [Chaosium development overview](https://cthulhuwiki.chaosium.com/rules/rewards-of-success.html)
confirms the Keeper-timed, checked-skill workflow; it is introductory material, not
proof of every optional or advanced rule. Native fumble difficulty thresholds and
half-damage-bonus behavior match the installed9.2 implementation; no replacement
with an inferred different rule is proposed.

Previous source/type/browser and tooling results remain valid for their recorded
scope, but do not cover IR-10a–c. Existing owner authorization, source-preservation
checks and world fencing were inspected; no new permission bypass was reproduced.
This does not claim a complete security review. Remote CI, owner acceptance,
continuous native phase propagation and publication remain distinct gates.

Recommended sequence: fix IR-10a–c with regression coverage; retire dead roll helpers
and reconcile guides; explicitly record optional Luck recovery and advanced features
as unsupported/deferred; then rerun affected checks and conduct final owner review.
No new compatibility floor, Core export, release version or Git write is required
for the three module corrections.


### IR-10 correction acceptance

All three confirmed corrections above are implemented locally, not published:

- **IR-10a:** exact linked skill wins in both item orders; stale explicit links and
  ambiguous name-only matches are unavailable. A unique legacy name may resolve a
  score but cannot automatically mark a skill. Check-route regression rejects stale
  links before rolling/posting, preserving score/mark identity.
- **IR-10b:** rolls 90/95 against malfunction 90 return 400 without spending Luck;
  roll 89 remains eligible, and fumble 100 remains blocked. Browser grading disables
  spending on malfunction and permits the ordinary failure.
- **IR-10c:** direct edits 98/99/100/120 save 98/99/99/99. Browser increment is
  disabled at 99; typed 120 from 98 sends 99. Source reads remain unchanged.

Before the corrections, the new identity and direct-edit tests failed with score 20
instead of 80 and saved Luck 100 instead of 99. The earlier audit probe independently
reproduced the malfunction spend. All seven source suites plus typing now pass;
all four isolated browser appearance/width cases pass. No native Actor was mutated
for this follow-up, and remote CI/owner acceptance remain separate.

Unused percentile helpers/tests are retired. The rules README no longer implies a
Sanity-loss cap or offers legal assurances. Public scope now identifies optional
Luck recovery and advanced/native preparation limits. The Development empty state
reports completion; a separate wizard is not needed by owner decision. Standard
native Luck recovery is d100 above current Luck for 1d10 (cap 99); Pulp uses different
amounts. Neither variant is selected for implementation. See architecture for gates
and the unresolved session/repeat policy. Missing damage fallback remains an
unselected policy question, not a confirmed parity bug.

Isolated contract validation, scoped CSS, all entry bundles and runtime packaging
also pass after IR-10; archive contents were inspected. No Core files changed.


## IR-11: Keeper-controlled optional Luck recovery

The owner selected the standard recovery workflow after IR-10, superseding that
section's “not selected” disposition. [ADR-0007](../adr/0007-luck-recovery-rounds.md)
is the current decision. No additional Pulp/custom rule automation is selected.

Implemented: exact native option/Pulp declarations; separate phase-independent tab;
Keeper open/close/reset; two generated/manual dice steps; failed-check completion;
99 cap; durable actor/world progress; pending intent fencing; atomic Actor Luck and
receipt patch; no automatic replay on uncertain outcomes. Module investigator
mutations share a process queue, preventing a stale concurrent module Luck edit
from overwriting recovery. Native/cross-instance edit races remain explicit limits.

Source/type checks and the new route suite cover permission/setting gates, ordinary
and manual paths, equality failure, limits, repeated/concurrent requests, restarts,
lost acknowledgements, unknown outcomes, storage errors, actor/world identity and
competing ordinary edits. Browser and packaging acceptance are recorded at closeout.
Native receipt persistence, current owner acceptance and remote CI are still pending;
no new live world mutation has been made for this feature.

README, architecture, CONTRIBUTING, rules reference, AGENTS, changelog, ADR and
handoffs are updated together. Core's existing SDK contracts suffice; no Core files,
versions, floors, branch or remote operations are part of IR-11.


IR-11 local closeout: eight source suites plus typing pass; all four browser cases
pass with shared native controls, narrow/desktop layout and resumed physical dice
steps. Captures inspected, including Keeper, qualifying and completed states.
Unrelated difficulty/previous-check UI is hidden on the recovery tab. Contract,
bundles, CSS and isolated packaging pass. Documentation links/whitespace checked.
No live Foundry write, Core edit, version bump, commit or remote operation occurred.


IR-11 player visibility refinement: native option alone no longer exposes the player
tab. A single owned-sheet observer discovers Keeper rounds on focus/15-second checks;
closed rounds hide navigation and dismiss unsubmitted dialogs. Keepers retain access.
Source/type and four browser cases pass, including opening from another sheet tab,
closure with a dialog open, and no unintended action dispatch. Core remains unchanged.

### Native Keeper toolbar observation — December 28

Reproduced as Gamemaster on local Foundry 14.371 / CoC7 9.2. Clicking the
registered `coc7menu` tentacle leaves token controls selected and displays no
Keeper tools. The world contains zero scenes, with no current canvas scene and
`canvas.ready === false`. Foundry’s scene-control click handler returns before
activation when the canvas is not ready; the tool-click handler has the same
guard. No JavaScript error or console error was reported. This establishes a
native toolbar access problem in the scene-less world, not a SheetDelver role
or Luck-recovery failure.

No scene, Actor, permission or setting was changed. The GM session was logged
out and the owned temporary browser closed; the user-started world remains
running. Creating/viewing a scene was not tested. Native upstream correction and
module recovery-round acceptance are not claimed. No SDK/API or public authoring
contract changed; only this evidence and the handoffs required updates.


### IR-11 Keeper dashboard refinement

Selected by the owner: move world-level recovery controls out of investigator
sheets into dashboard GM Tools → Keeper tools. Open/close works without an Actor;
selected investigator review/reset remains Keeper-only and owner-authorized. The
Keeper endpoint exposes bounded ID/name pages, requires current world/round
revisions on mutations, and rejects players before document reads. Sheet endpoints
cannot open, close or reset rounds. Custom investigator formulas no longer block
opening recovery for other investigators; their own dice steps still reject them.

The owner separately confirmed viewing a Foundry scene restored the native tentacle
tools. Development Phase and optional-rule switches remain in Foundry by agreement.
This is operator confirmation of the workaround, not an upstream code fix.

Dashboard verification: TypeScript and all eight source suites pass, including
empty-world opening, authorization, stale context, cross-investigator visibility,
unsupported actor formulas and a deleted selection. Four isolated browser cases
pass with real shared components (light/dark, 320/1440); captures inspected. They
verify no sheet management controls even for GMs, no-actor opening, selected reset,
close/reopen, player steps and closed-round disappearance. The selector's accessible
label was corrected following an initial fixture timeout. Contract validation,
scoped CSS, all three bundles and isolated packaging pass; archive inspected.
Documentation links and whitespace checked. No native recovery mutation acceptance,
Core edits, Git writes or publication is claimed.


### IR-11 recipient selection supersedes review/reset

Owner feedback rejected the review/reset panel. Final selection: Everyone or an
investigator, with open/close controls. An individual round affects only that
Actor; closing it cannot revive an older shared grant. Everyone operations retire
all existing individual overrides. Opening another round grants another attempt,
without reversing previous gains or replaying a pending operation. The reset action
is removed. Earlier reset UI evidence above is historical, not the final workflow.

Final recipient-scope checks: TypeScript and eight source suites pass, covering
individual isolation, independent progress, personal closure without shared fallback,
Everyone supersession/closure, stale requests and restart. Four browser cases pass
(light/dark, 320/1440), including selected-recipient request payloads and no reset
controls. Captures inspected. Contract validation, scoped CSS, bundles and isolated
packaging pass; archive inspected. Documentation links/whitespace checked. Native
scoped-round acceptance and owner review remain pending.

Owner acceptance: the final Everyone/individual round flow was reported verified.
Local commit and PR preparation are authorized; pushing, remote PR creation and
publication remain separate. Detailed native receipt/failure testing is still
unperformed and is not inferred from the visual acceptance.
