# ADR-0003: System contract adoption

**Status:** Implemented — local verification complete; coordinated publication and operator review pending
**Date:** 2026-12-02

## Decision

Adopt Core ADR-0081 through public SDK contracts, retaining this system's rules,
source identities, UI and lifecycle ownership. The manifest declares kind system,
explicit native prerequisites and provider-linked packs where consumed. Native
minimum versions have no artificial upper ceiling; admission is not parity proof.

The native system is explicitly CoC7 >=9.2, preserving its case-sensitive ID
separately from the integration id coc7. This matches the existing audited native
reference. No optional provider, compendium category or dashboard status is added:
this module has not yet selected a verified consumer for those capabilities.
Experimental status and all existing rules/source restrictions remain unchanged.
Core 0.23+ reads the integration identity from info.json, reports invalid/missing
sources and supports Admin rescan/forget. Historical directory-equals-ID guidance
in the handoff is superseded; managed installations still use Core's managed path.

## Compatibility and publication

Core minimum **0.22.3 → 0.24.0**; module API minimum **1.7.0 → 1.8.0**;
UI API minimum **3.6.0 → 3.6.0**; roll API remains 1.0.0.
Core's SDK baseline changes 3.8→3.9; this module does not own an SDK version.
The application/system release version is unchanged. The Core floor and CI pins
are a coordinated release prerequisite, not a claim that 0.24.0 is published.
Publish Core 0.24.0 before these adopting system releases. Until then, CI's0.24.0
tag is intentionally unavailable; local candidate checks must distinguish an
isolated future-version fixture from the real Core 0.23.0 package metadata.
Older hosts must reject the new required module contract, not ignore prerequisites.
Publication, pushes, tags and stable release numbers require separate approval.

## Verification

All maintained Core module checks pass against an isolated candidate workspace
whose package metadata is 0.24.0, using this branch's actual SDK and tooling.
This includes manifest, import boundaries, typing, styling and entry bundling.
Actual archives also build successfully from isolated source copies, including
Shadowdark migration compilation. These are local candidate artifacts with
unchanged release versions, not publishable replacement releases.
Compatibility checks accept that candidate and reject the real 0.23.0 host as
intended. The actual Core package metadata and user configuration are unchanged.

All three maintained source suites and tooling tests pass. This adoption changes
manifest contracts and guidance only; existing experimental rules and visible
placeholders remain. No new UI screenshots or native gameplay acceptance are claimed.

Updated manifest, compatibility assertions, CI/release pins, AGENTS, README,
architecture, changelog and owning audit index where present. CLAUDE delegates
to AGENTS. Local Markdown links and whitespace checks pass. Core public SDK/API,
UI, manifest and authoring guides already describe these contracts; this adoption
does not introduce further host exports. No remote CI, installed archive or live
Admin acceptance is claimed. Publication remains a separate authorized step.
