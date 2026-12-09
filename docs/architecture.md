# Investigator module architecture

`info.json` is the compatibility authority. The module requires Core 0.24.0,
module API 1.8, UI API 3.6, and roll API 1.0. Its experimental designation is
intentional. Version `0.0.1` is a pre-release scaffold, not a playable release.

The SheetDelver module id is `coc7`. The adapter matches native system id
`CoC7`. This module works with the community CoC7 system for Foundry VTT. It is
unofficial: unaffiliated with, not official for, and not endorsed by Chaosium.
SheetDelver is free, open-source (MIT), and never paid or commercial: a free,
non-commercial, open-source fan project. It avoids a fan-use sign-off by not
using copyrighted material.

Preparation reads the actor Core already holds for the logged-in session and
keeps `derived.rules` in that session's memory. The module does not add a
public store or a module-owned cache of player content. Owner edits go back
through the SDK update for that same session.

Core owns authorization, world and session lifecycle, roll execution, and shared
chat, notification, and dice presentation. This module owns its rules and the
dossier sheet. Use public SDK contracts.

## Boundaries

The server entry exports an empty `apiRoutes` table. There is no item, check,
or chat route. The platform's inherited initiative formula is not a rule of
this percentile system and this module does not expose it.

No compendium packs, world settings, or combat-tracking fields are declared.
Native packs and settings stay out of the manifest until a reviewed milestone
names the exact ids and versions.

## Distribution and verification

CI and release workflows pin SheetDelver Core `v0.24.0`. Release assets, when a
release is authorized, include the package archive, checksum, catalog manifest,
and release history. No release is authorized by this scaffold.

Repository workflow and verification commands live in [AGENTS.md](../AGENTS.md).
The scaffold decision and audit findings are in
[ADR-0001](adr/0001-coc7-scaffold.md). The shared contracts are described in
Core's [module authoring guide](https://github.com/sheetdelver/sheetdelver/blob/v0.24.0/docs/MODULE_AUTHORING.md).

## Current system contract adoption

[ADR-0003](adr/0003-system-contract-adoption.md) supersedes older compatibility/identity guidance:
Core >=0.24.0, module API >=1.8.0, UI API >=3.6.0, roll API >=1.0.0.
Core 0.24.0 is published; the module adoption remains unreleased and its version is unchanged.
Native matching comes from info.json foundry.systems, not a directory or alias guess.
Core owns provider availability, optional selections, exclusions and refresh.
Existing caller reads and context invalidation consume that scope; no new cache,
transport, settings owner or browser runtime is introduced.

## Optional configured roll presentation

[ADR-0004](adr/0004-shared-roll-input-pilot.md) adds a capability-guarded shared
roll form: dossier tokens, difficulty, the existing one-extra-tens-die options,
visibility and manual percentile totals. The module interprets choices and grades
results; Core owns execution and presentation. Actor/revision changes retire the
old draft and ignore late responses. Existing `RollDialog` is the older-host fallback.

Runtime minima above are unchanged. Compiling the new optional types requires SDK
3.10 (UI 3.8 introduction); the current v0.24.0 CI pin must be updated to a published
supporting Core release before this pilot is integrated/published. No release tag
or compatibility floor is changed by this pilot.
