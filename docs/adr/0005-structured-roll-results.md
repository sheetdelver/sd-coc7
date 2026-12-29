# ADR-0005: Structured percentile results

**Status:** Implemented — isolated and local Foundry 14 acceptance passed; publication pending
**Date:** 2026-12-27

## Decision

Adopt Core ADR-0084 through public SDK contracts on the existing
`cursor/coc7-rules-coverage` branch. This replaces ADR-0004's split percentile
transport and stacked native totals. It does not expand deferred rules coverage.

Every dossier percentile check, including a normal check and skill improvement,
uses the module's caller-scoped `POST checks/roll` route. The route reads the
current visible Actor through Core, resolves the target, evaluates once without
posting, grades with the existing module rules, and posts one `ChatCard.result`
with the original `evaluatedRolls`. Core owns chat visibility, serialization and
3D presentation; the module owns percentile selection and grading. No new
transport, cache, global roller setting or Core CoC7 rule is introduced.

Normal checks use one `1d100`. Bonus/penalty dice cancel one for one; a nonzero
pool evaluates one `3d10` or `4d10`. The first face supplies the shared units
and the remaining faces supply tens. Preserve the existing face-minus-one
convention, declared through `diceAppearance.zeroFace: 1`. Each candidate maps
`00 + 0` to 100 **before** selecting the lowest/highest result. Equal candidates
keep the first. The card shows one total, its grade, and expandable kept/dropped
candidate pairs. Core animates the original recorded dice as units/tens; it
never redraws them to produce that total.

`check-dice.ts` reads only the simple unmodified Die requested by this route.
Missing, inconsistent or unsupported recordings fail without a chat post or
replacement draw. A manual integer 1–100 is graded and posted without dice or
invented candidate faces. Invalid explicit manual input never falls through to
an automatic roll.

The route returns the server grade to the sheet. Blind non-GM responses contain
only `{ ok: true, hidden: true }`; no total, grade or outcome is returned through
HTTP. Core still enforces chat visibility independently. Difficulty and manual
results are not pregraded on the sheet before submission. Existing actor/world
revision and dialog-opening guards discard late UI responses. No automatic
retry is added; a failed post does not trigger another draw. Damage and
improvement gain retain the existing actor route and behavior. The adapter's
normal percentile formula remains available to other callers, but does not
promise the module route's post-roll grading.

Bonus/penalty fields use numeric `markers` (0–2), with keyboard radio navigation
and an explicit zero control. The shared dialog retains the dossier's paper
colors. Legacy component fallback remains available when the SDK provider omits
the configured component; this does not waive the new host contract floors.

## Compatibility and publication

- Module API **1.8.0 → 1.9.0** for structured results and recorded appearance.
- UI API **3.8.0 → 3.10.0** for marker fields; authoring SDK **3.10.0 → 3.12.0**.
- Existing application minimum **Core 0.25.0** and roll API **1.0.0** remain.
  The API requirements also have to pass: published Core 0.25.0/0.26.1 cannot
  run this adoption just because they satisfy the application version minimum.
- Module version remains **0.0.1**, experimental and unreleased.

CI/release toolchains move from `v0.25.0` to development Core commit
`01efaf6cb4cde509c5c38847a71d99dc0ebc702f`, combining ADR-0084 with released
0.26.1 dependency fixes. That merge is currently local and must be pushed before
remote module validation can resolve it. Core's feature release number has not
been selected. Publish the supporting Core release first, replace the development
pin with its verified tag, rerun module validation, then consider module
publication. No new release or remote write is authorized by this ADR.

## Verification

The initial regression failed because the old route omitted `card.result`.
The corrected test checks all six grade outcomes, difficulty thresholds, cancelled
pools, one/two bonus and penalty dice, zero-as-100 before selection, tied candidates,
unchanged recorded data, manual results, four visibility modes, blind response
redaction, invalid inputs, denied/missing Actors, malformed recordings and failed
posting without retries. All five module source suites, TypeScript, compliance and three entry bundles,
isolated archive packaging and 49 standalone release-tool tests pass.

`scripts/structured-check.fixture.ts` exercises the actual Core evaluator and
SDK serializer with the real module route. It also emits a deterministic route
message for Core's `src/tests/acceptance/structured-roll.browser.mjs`, selected
with `SD_STRUCTURED_ROLL_MESSAGE`. That browser check renders one 46/Regular
success with kept/dropped candidates, and verifies actual settled 3D faces
6/40/50/70. Light/dark, narrow/wide captures were inspected.

`scripts/shared-roll.browser.mjs` checks the actual dossier and shared dialog in
320/1440 widths and both host appearances: paper colors, marker keyboard input
and clearing, manual/visibility payloads, pending dismissal, safe failures,
retired Actors/openings, normal-check routing and server-grade consumption.
Blind responses produce only a GM-delivery notice. All browser requests are
intercepted; browsers close on completion. No runtime browser dependency is added.

### Connected local acceptance — December 27, 2026

Foundry 14.371 / CoC7 9.2, isolated Core on localhost:8100/8101 against
localhost:30000, non-GM ptest (role 1), passwordless login. No password was set.
Checks used an existing investigator's Strength target 60 without changing stats
or resources. The actual dossier and shared dialog submitted all six requests.

| Case | Recorded dice / input | One card result |
| --- | --- | --- |
| Public normal | `1d100`: 20 | 20, Hard success |
| Public bonus 2 | `4d10`: 6, 1, 2, 7; candidates 5/15/65 | 5, Extreme success |
| Public penalty 2 | `4d10`: 2, 4, 2, 4; candidates 31/11/31 | 31, Regular success; first tie kept |
| Blind normal | Hidden from non-GM caller | HTTP acknowledgement only; hidden chat; no animation |
| Private manual | Entered 100 | 100, Fumble; no dice or animation |
| Self, bonus 2 and penalty 2 | Cancelled pool; `1d100`: 36 | 36, Regular success; author-only whisper |

An independent readback calculation reproduced every visible automatic total
from the original recorded faces, checked candidate keeping/dropping, recipient
boundaries and exactly one message per request. Screenshots of real Core chat and
3D dice were inspected; percentile dice matched the displayed candidates. The
before/after Actor JSON was identical. Native Foundry readback verified all six
messages, authors, result/appearance flags, roll counts and visibility; it did not
reveal the blind total to the test player.

Only the six test-created messages were deleted, with zero remaining. SheetDelver
and native Foundry test sessions were logged out; the owned browser and isolated
review services were closed. The user's Foundry remained running. No account,
permission, world configuration or production settings were changed. Local raw
evidence/captures are retained outside the repository; this record contains the
reproducible outcomes without credentials or investigator data.

This establishes local Foundry 14 acceptance for this route, not Foundry 13,
all system rules, or other systems' native compatibility. Zero-as-100 edge cases
remain covered by deterministic independent regression fixtures; they were not
forced into the live random draws. Core controls its own card renderer; the
native Foundry chat layout is not restyled by this feature.

## Documentation

README, architecture, manifest, changelog, AGENTS and handoffs describe the new
requirements and publication order. ADR-0004 retains historical evidence with a
supersession note. Module release procedure is unchanged. Core's authoring,
manifest, API, UI, contributing and architecture guides already describe the
public additions; this adoption adds no SDK exports or system rules to Core.

## Published toolchain and investigator follow-up — December 28, 2026

Core v0.27.0 now publishes these SDK/API additions. CI/release pin `v0.27.0`
(commit bea943155061206424963f80d0845c254bbde756), replacing the temporary development
pin above. Requirements/version remain unchanged. Module publication is pending.
ADR-0006 replaces the sheet's separate development check/gain entry points with
one acknowledged operation; ordinary percentile checks retain this route and its
recorded-dice/visibility behavior. Earlier evidence remains dated acceptance of
this change, not blanket acceptance of the investigator follow-up.
