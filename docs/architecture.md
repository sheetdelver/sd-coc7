# Call of Cthulhu 7th edition module architecture

`info.json` is the compatibility authority. The module requires Core 0.22.3,
module API 1.7, UI API 3.6, and roll API 1.0. Its experimental designation is
intentional. Version `0.0.1` is a pre-release scaffold, not a playable release.

The SheetDelver module id is `coc7`. The native Foundry system id the adapter
matches is `CoC7`. Preparation keeps source documents unchanged and does not
derive characteristics, skills, sanity, or rolls. The sheet shows the actor
name, type, portrait, and owner or observer access, plus an original notice
that those rules are not implemented.

Core owns authorization, world and session lifecycle, roll execution, and shared
chat, notification, and dice presentation. This module will own system rules and
its UI when those are implemented. Use public SDK contracts.

## Boundaries

The server entry exports an empty `apiRoutes` table. There is no item, check,
or chat route. The platform's inherited initiative formula is not a Call of
Cthulhu rule and this module does not expose it.

No compendium packs, world settings, or combat-tracking fields are declared.
Native packs and settings stay out of the manifest until a reviewed milestone
names the exact ids and versions.

## Distribution and verification

CI and release workflows pin SheetDelver Core `v0.22.4`. Release assets, when a
release is authorized, include the package archive, checksum, catalog manifest,
and release history. No release is authorized by this scaffold.

Repository workflow and verification commands live in [AGENTS.md](../AGENTS.md).
The scaffold decision and audit findings are in
[ADR-0001](adr/0001-coc7-scaffold.md). The shared contracts are described in
Core's [module authoring guide](https://github.com/sheetdelver/sheetdelver/blob/v0.22.4/docs/MODULE_AUTHORING.md).
