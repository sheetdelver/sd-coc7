# CoC7 handoff — December 29, 2026

## Verified repository state

The owner authorized branch cleanup, squash merge, public visibility, first release
and catalog inclusion. PR #1 was squash-merged as `b9a28be`; both incorporated
feature branches were removed locally/remotely. Local `main` is current. The
repository is PUBLIC and anonymous source access was verified. Final PR-head CI
passed at `868632b` in run 52549351494.

Experimental **0.1.1** is published at `7f03c81`. Exact-tag validation run
52551834774 and publication run 52552696359 passed. The public manifest, archive,
checksum and history are available anonymously. Core's isolated managed install
verified integrity/history, native CoC7 matching and disabled-by-default state.
No Foundry service was contacted.

Catalog PR #1 was squash-merged as `94115c8`; its branch was removed locally and
remotely. The official public catalog serves the CoC7 entry. Core and sibling
modules are unchanged. See PUBLICATION.md for durable links and sequence.

## Scope and current behavior

[ADR-0006](docs/adr/0006-investigator-readiness.md) owns investigator readiness;
[ADR-0007](docs/adr/0007-luck-recovery-rounds.md) owns optional Luck recovery.
The completed [readiness audit](docs/audits/2026-12-28-investigator-readiness.md)
preserves acceptance, findings and dated implementation history.

- Percentile checks evaluate once and share graded chat/recorded dice with Core.
- Routine edits are quiet; failed and partial writes remain visible.
- Eligible successful skills star automatically; manual corrections start locked.
  Development is visible only during the native Keeper-controlled phase.
- Exact weapon skill links, malfunction Luck restrictions and the 99 Luck cap
  are enforced. Missing links do not substitute same-name skills.
- Dashboard GM Tools → Keeper tools opens recovery for Everyone or one investigator.
  Individual grants preserve others' progress; Everyone transitions supersede them.
  Sheets show only applicable player steps. No review/reset workflow is supported.
- Standard optional recovery requires the native setting, rejects Pulp/custom
  formulas, and uses one d100 check then a qualifying 1d10 gain. Pending states,
  receipts and revision checks prevent automatic replay. Coordination is limited
  to one Core process; native edits/other instances are not transaction-locked.
- Development Phase, skill marking and optional-rule switches remain in Foundry.

The [usage guide](docs/USAGE.md) explains player/Keeper behavior;
[architecture](docs/architecture.md) records exact limits and ownership.

## Acceptance and unknowns

Owner-reported acceptance covers typography, stars/status, phase presentation and
final Everyone/individual recovery controls. Earlier local native tests on Core
0.27.1 / Foundry 14.371 / CoC7 9.2 verified resource saves, sibling-preserving skill
updates, phase rejection/development/mark clearing and success/failure/blind marks.
Test Actor/items/settings were restored and temporary documents removed.

The phase check used a review-server restart: uninterrupted native setting
propagation remains unverified. Detailed native recovery failure injection and
receipt persistence are covered by isolated tests, not established live. User confirmed that viewing a scene restored the native CoC7
Keeper toolbar in the tested Foundry 14 setup; this is a workaround, not a fix.
No task-owned browser or server was retained; do not stop user services by inference.

Creation, opposed/combined rolls, chases, spell automation, Pulp/talents, native
prepared-effect parity and advanced scene/weapon workflows remain deferred.

## Requirements and publication

Native CoC7 >=9.2. Compared with the pre-structured-roll baseline: Core minimum
**0.25.0 → 0.27.1**, module API **1.8 → 1.9**, UI **3.8 → 3.10**, authoring SDK
**3.10 → 3.12**; roll API **1.0 unchanged**. CI/release pin **v0.25.0 → v0.27.1**.
Core is already published. These documentation changes introduce no further floor,
contract change. Module version **0.0.1 → 0.1.1** for the first published release.

Follow [PUBLICATION.md](docs/PUBLICATION.md) and the version-neutral release helper.
The catalog entry is deployed from its separate repository. No further feature
work is selected; deferred scope remains deferred.

## Documentation closeout

Updated README, USAGE, PUBLICATION, CHANGELOG, CONTRIBUTING, RELEASING, architecture,
AGENTS, current ADR summaries, active audit and this handoff. Removed obsolete
unreleased implementation notes from the changelog; the ADRs retain that history.
CLAUDE continues to import AGENTS. The native data-model reference is explicitly
dated and points to current guidance; its attribution now matches README. The
rules reference link follows the renamed attribution heading; rule content is unchanged. Core MODULE_AUTHORING, MODULE_MANIFEST,
API, UI and architecture need no edits for this documentation-only task; runtime
and SDK contracts are unchanged. Core distribution code and MODULE_MANIFEST were
checked for catalog/release behavior. No screenshots are embedded in README; earlier
captures remain test evidence, not public release illustrations.

Local Markdown file/heading links and whitespace checks passed on December 29.
The release correction passed TypeScript/all eight source suites, and full release
CI passed. Documentation-only closeout introduces no runtime or version change. Local transient
logs and process details belong only in `temp/AGENT-HANDOFF.md`.

Owner clarification: separate Foundry 13 verification is not a release requirement.
Public requirements describe supported dependencies; historical test records retain
the versions actually exercised without creating another acceptance gate.

Release validation correction: v0.1.0 was tagged but never published; CI caught a
presentation assertion fixed to scaffold 0.0.1. The assertion now compares the UI
version with authoritative info.json. TypeScript and all eight source suites pass
in an isolated copy and release CI. Preserve the failed tag; first publication is
0.1.1 under the immutable-tag release procedure. No gameplay code changed.
