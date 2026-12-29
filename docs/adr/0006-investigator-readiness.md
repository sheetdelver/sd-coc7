# ADR-0006: Investigator readiness and module tooling

**Status:** Completed — selected investigator scope published in 0.1.1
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

## Scope

Finish the existing investigator sheet before reconsidering broader system coverage.
The owner selected checks, resources, basic combat, development, and the tooling
needed to maintain and release this integration. Creation, opposed/combined rolls,
chases, and spell automation remain deferred. Preserve the dossier presentation.

## Decision

- Use published Core v0.27.0 for the existing SDK 3.12 / module API 1.9 /
  UI API 3.10 adoption. Keep roll API 1.0, application floor 0.25.0, module
  version 0.0.1, and experimental status unchanged. The combined API floors
  make v0.27.0 the first supporting published Core release.
- Keep mutations on the caller-bound SDK runtime. Calculate from current source,
  await writes, reject stale drafts, and report success only after acknowledgement.
  Do not add a transport, background service, world cache, or automatic retries.
- Replace the independent development check/gain buttons with one operation.
  Keep roll presentation in the shared SDK and preserve visibility restrictions.
- Correct independently verified rule boundaries, with regression cases. Basic
  damage accepts damage after armor; Keeper decisions and optional Pulp automation
  are not silently inferred from unavailable settings.
- Compare validation, typechecking, packaging and release helpers with maintained
  modules. Document the actual investigator scope and public readiness limits.

## Evidence and closeout

The active [readiness audit](../audits/2026-12-28-investigator-readiness.md)
records findings, checks and remaining acceptance. Earlier audits remain historical.
No repository publication, registry entry, version bump, release, or Git write is
part of this implementation authorization.

### Verified closeout

Seven source suites and module TypeScript pass. Four isolated dossier browser cases
cover desktop/narrow widths in both host appearances; captures inspected. All 49
standalone release-helper tests pass. All eight helper/test files match the maintained
Shadowdark and Mörk Borg copies. Contract validation, entry bundles and packaging
pass with a clean runtime archive. No release version or compatibility floor changed.

Local Foundry 14.371 / CoC7 9.2 verified owner resource/harm/condition saves, stale
rejection, skill mark changes and a development gain. The first native trial caught
partial parent-item collection replacement; the final route uses dedicated embedded
updates, with regression and live sibling-preservation evidence. Dennis Baldwin was
the owner-provided disposable investigator. All 43 original items and system fields
were restored and checked in native Foundry; test item/message removed, sessions
logged out, browser/review services stopped. No other investigator was modified.

Mastery success/partial-save behavior has deterministic route coverage, not a forced
live random draw. No cross-document transaction is claimed. Foundry 13, optional
Pulp/talent automation, native effect/icon lifecycle and remote CI remain unverified
or out of scope as documented. Public visibility, merge/release and catalog inclusion
remain owner decisions; retain experimental status for that evaluation.

### Browser CI follow-up

The owner selected automated browser coverage after the tooling comparison.
Full CI validation now runs the existing dossier/shared-dialog fixture across
light/dark and 320/1440 widths. Test-only Playwright 1.56.1 and Chromium are
installed separately on a pinned Ubuntu 24.04 runner. Assertions fail validation;
available screenshots and results are retained separately from publication files.
The shared exact/metadata-only validation reuse policy is unchanged. Native
Foundry acceptance remains distinct from these synthetic browser checks.

### Operator feedback: notification ownership

The owner reported repetitive saved toasts and two different roll-result cards.
The module was adding an immediate response toast in parallel with Core's shared
chat preview, which has its own lifecycle and dice-animation timing. Remove the
module's normal save/result toasts: routine edits confirm through refreshed values,
and Core owns roll-result popups. Preserve errors and partial-save warnings.
Browser regressions cover these boundaries; the check-route test confirms one
evaluation, one chat message and matching response/card totals. The exact ordering
of the two different totals in the owner's screenshot was not independently traced.

## Operator follow-up: phase, marking and readability

The owner found development exposed during ordinary play and ambiguous Mark/Check
controls. Separate it into a Keeper-gated Development tab; defer the requested guided
wizard. Skills use automatic eligible-success stars with explicitly unlocked manual
overrides, a distinct Roll action and readable difficulty columns. Keep native
marking/phase settings in the existing SDK world context and retain server ownership,
privacy and revision gates. See IR-9 for evidence and the Core publication/adoption closeout below.

The existing published-contract and earlier native mutation evidence above remain
historical baselines. This follow-up needs Core's native-ID/version correction before
module CI/publication; it has isolated source, packaging and browser evidence, not
new native phase-transition acceptance. No module/SDK versions or CI pins changed.

## Supporting Core publication and adoption — December 28, 2026

[Core 0.27.1](https://github.com/sheetdelver/sheetdelver/releases/tag/v0.27.1)
is published after PR74 merge. Its CI and release jobs passed at tagged commit
`2b04c5dc988a450eca8899519e132e95e8558d4f`. This resolves IR-9's host blocker.
The module application minimum changes **0.25.0→0.27.1**, and both validation and
publication toolchains change **v0.27.0→v0.27.1**. SDK/API floors, module version
0.0.1 and experimental status remain unchanged. The original v0.27.0 evidence
above predates this follow-up; current requirements are the manifest and this
adoption decision. Module publication and live phase acceptance remain separate.


### IR-9 live acceptance addendum

The [readiness audit](../audits/2026-12-28-investigator-readiness.md#ir-9-live-phase-gate-acceptance--core-0271)
records live phase-off rejection, phase-on development, automatic successful-check
stars, blind/failure exclusions and manual-star lock/relock behavior on released
Core 0.27.1 / Foundry 14.371 / CoC7 9.2. The temporary skill gained 1 and cleared
its mark; original investigator data and native settings were restored and verified.
No further implementation change was needed. Test browsers and review services
were stopped. The GM account constraint required a review restart between phase
states, so continuous connected-client setting propagation is still unverified.
Owner review, remote CI and module publication remain separate gates.


### Operator layout refinement

Development navigation is visible only for an explicitly enabled native phase;
closing or losing the phase returns an open Development tab to Skills and closes
its roll dialog. Characteristic cards use full names and larger scores/labels;
vitals use larger values and controls. The audit records four passing responsive
browser cases and source/type validation. This refines the UI without changing
rules, contracts, version floors or the deferred guided-development scope.


### Closeout audit disposition

IR-10 in the readiness audit identifies three reproduced corrections before closing
this round: weapon link/score identity, normal Luck prohibition for malfunctions,
and the native Luck99 cap. Optional Luck recovery and advanced combat/effect parity
are separate scope decisions; existing deferrals remain in place. The owner decided
that a separate development wizard is unnecessary because the per-skill list already
provides the workflow, superseding earlier deferred-wizard language. This is an audit
and recommendation, not a claim that the identified corrections have shipped.


### IR-10 corrections implemented

The owner selected all three confirmed fixes. Explicit weapon skill IDs now govern
both score and marking; stale IDs fail closed and legacy name-only scores require
a unique match without automatic marking. Both UI and server prohibit ordinary Luck
spending on malfunctions. Manual Luck edits clamp at 99 without rewriting source on
read. Obsolete percentile compatibility helpers and their misleading formula tests
were removed; structured pair-first calculation is unchanged.

Seven source suites plus typing pass, including regressions that failed before the
fix. Four isolated browser cases pass for the Luck cap and malfunction controls in
both appearances and widths. These are synthetic checks, not new native acceptance.
The empty Development list now reports completion; the owner selected the existing
per-skill workflow instead of a separate wizard. Optional Luck recovery remains
unimplemented pending a scope decision, with native standard/Pulp behavior described
in architecture. Rules reference, README, CONTRIBUTING and changelog are reconciled.
No new Core contract, compatibility requirement or release version is introduced.
