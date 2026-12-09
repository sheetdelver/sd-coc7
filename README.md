# SheetDelver — Call of Cthulhu 7th Edition

Pre-release. This module is a work in progress and is not ready for play.

## Status

The dossier sheet shows characteristics, skill totals, percentile grades,
derived resources, luck, Sanity, weapons, and wounds. Opposed rolls, chases,
spells, and creation are still placeholders.

## Features

- Investigator dossier for characteristics, skills, and percentile checks.
- Derived resources, luck, Sanity, weapons, and wounds.
- Creation, opposed rolls, chases, and spells are still placeholders.

## Requirements

Requires **SheetDelver Core 0.25.0 or later**. No module release has been published.

Install the checkout as `data/modules/coc7`. The folder name must match the
manifest id `coc7`. Core rejects a folder named `sd-coc7` with:
`manifest-error: Manifest ID must match its module directory. Manifest ID "coc7" does not match directory "sd-coc7"`.

See the [changelog](CHANGELOG.md), [module architecture](docs/architecture.md),
[decision record](docs/adr/0001-coc7-scaffold.md), and [working agreement](AGENTS.md).

## Third-party notice

This module works with the community CoC7 system for Foundry VTT. It is
unofficial: unaffiliated with, not official for, and not endorsed by Chaosium.
SheetDelver is free, open-source (MIT), and never paid or commercial: a free,
non-commercial, open-source fan project. It avoids a fan-use sign-off by not
using copyrighted material. It does not include Paizo text or code from the
community Foundry system. See the [handoff](HANDOFF.md).

## Release tooling

No release is authorized. This repository’s `npm run release:tag` command is the
future release entry point. See [module release instructions](docs/RELEASING.md).

The unreleased system-contract update targets Core 0.25.0; see [adoption notes](docs/adr/0003-system-contract-adoption.md) and [roll input](docs/adr/0004-shared-roll-input-pilot.md).

The isolated [shared roll pilot](docs/adr/0004-shared-roll-input-pilot.md) adds
paper-themed difficulty and percentile options when the host supplies the new
configured dialog. It preserves the older-host roller fallback. Its new authoring
types need a supporting Core SDK build; publication is pending that Core release.
