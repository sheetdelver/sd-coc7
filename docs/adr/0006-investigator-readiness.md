# ADR-0006: Investigator readiness and module tooling

**Status:** Implemented — selected investigator scope verified locally; publication pending
**Date:** 2026-12-28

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
