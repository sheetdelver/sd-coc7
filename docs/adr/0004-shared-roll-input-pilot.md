# ADR-0004: Shared roll input pilot

**Status:** Implemented — isolated acceptance complete; unreleased pilot
**Date:** 2026-12-08

## Current disposition — December 27, 2026

The pilot was reconciled into `cursor/coc7-rules-coverage`; Core 0.25.0 published
its optional contracts. [ADR-0005](0005-structured-roll-results.md) now supersedes
the split percentile transport, stacked native totals, radio fields and current
compatibility requirements described below. The original decision and evidence
remain historical; the old toolchain blocker was resolved before this adoption.

## Decision

Adopt Core ADR-0082's optional `ConfiguredRollDialog` through the public SDK.
This pilot starts from rules branch commit `20c0cac` in an isolated worktree;
it does not replace the owner's working checkout or finish ADR-0002's deferred rules.

The dossier passes its paper, ink, control, border and accent colors as bounded
`DialogTokens`, including a light native-control scheme. These are instance values, not global CSS or a Core CoC7 preset.
The same shared component provides difficulty choices (regular, hard, extreme),
normal/one bonus/one penalty tens die, visibility and a bounded manual percentile
result. Damage disables manual input and omits percentile options.

`check-options.ts` maps these choices to the existing module mechanics and wire
options. Difficulty uses the existing module grade function; it is not a new
server adjudication field. The first pilot offered one extra tens die. The
rules branch now uses radio choices for 0, 1, or 2 bonus dice and the same
for penalty dice. Core's configured-roll schema is number, select, choice, and
checkbox. Choice renders a radio group. There is no pip or star control.
Bonus and penalty dice cancel one for one. Tens 0 plus units 0 is 100 before
that choice. The shared formula language cannot express that inside `min` or
`max`, because each die mention is a new roll and there is no conditional.
A net of zero therefore uses `/api/actors/:id/roll`. Core posts the evaluated
`1d100`, and the player shell animates recorded faces when 3D dice are on.
A typed constant posts no dice. A nonzero pool uses `checks/roll`, which rolls
the tens dice and the shared units die, selects the percentile, and attaches
those recorded rolls so the faces animate. A typed pool result attaches none.
Core has no module call that both evaluates the `00+0` selection and shows
that percentile as the native roll total. Native totals take display
precedence, so the selected result and grade stay in the card flavor. The
actor-roll label is fixed before the roll and cannot include that live grade.
Opposed checks stay outside this UI.

Damage and gain rolls still use `/api/actors/:id/roll`. The context-revision
header, actor speaker, and roll visibility stay. No cache or settings panel
is added.
The dialog stays open while awaiting the callback; it closes after success and
retains the draft on failure. Errors do not expose backend details. Actor/world
revision changes remount the session; late responses cannot update the new sheet.
There is no automatic retry or claim that closing cancels a submitted request.

If the host omits the optional capability, the original shared `RollDialog` is
used. The existing sheet difficulty control remains usable on that host. Rejected
requests are caught even when an older dialog does not await its callback.

## Compatibility and publication

Runtime minima are now **Core 0.24.0 → 0.25.0** and **ui-extension-api 3.6.0 → 3.8.0**.
**module-api 1.8.0** and **roll-engine-api 1.0.0** are unchanged.
The optional component and token types are Core's **SDK 3.10 / UI 3.8**, published in v0.25.0.
`info.json` records those floors. CI and release pins are `v0.25.0`.

The original `v0.24.0` compilation blocker was resolved when the pilot adopted
published Core `v0.25.0` and joined the owner's rules branch. ADR-0005 records
the subsequent toolchain and API requirements; no publication is implied here.

## Verification — completed December 9, 2026

Against Core's ADR-0082 supporting branch: all four module source suites, the 49
standalone release-tool tests, module compliance (including TypeScript and all
entry bundles), and archive packaging pass. The archive retains scoped CSS and
the configured-roll capability guard. These are local candidate artifacts, not
published or installed releases.

`scripts/shared-roll.browser.mjs` renders the actual dossier and real host shared
components with SDK-injected fixture transport. Four cases cover 320/1440 widths
and light/dark Core appearance. It verifies paper color, overflow, difficulty and
pool choices, visibility/manual payload, context header, pending dismissal,
success, safe failure, fresh opening, actor retirement and dismissed-opening late
completion, and omitted
capability fallback without unhandled errors. Mobile/desktop captures were
visually inspected. The fallback uses the current legacy component with the new
capability omitted; it is not an end-to-end run of an old Core release.

No live Foundry rolls, installed-archive runtime or operator acceptance are claimed.
The fixture intercepts all browser requests and closes its browser on completion.
Run from a Core checkout with `SD_CORE_ROOT` selecting that checkout and
`SD_PLAYWRIGHT_MODULE` selecting a local Playwright installation:

```sh
node /path/to/sd-coc7/scripts/shared-roll.browser.mjs
```

No browser dependency is added to the module or application.

Updated README, architecture, AGENTS, changelog and handoff alongside this ADR.
Release instructions were checked; their existing pre-release restrictions remain.
Core's CONTRIBUTING, MODULE_AUTHORING, MODULE_MANIFEST, API and UI guides own the
public contract; this pilot adds no exports to those contracts.
