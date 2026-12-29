# SheetDelver — Call of Cthulhu 7th Edition

An investigator sheet for [SheetDelver](https://sheetdelver.com), connected to the
community CoC7 system in Foundry VTT. **Experimental investigator support.**

## Features

- A paper-styled dossier for characteristics, skills, vitals, combat, gear and backstory.
- Regular, Hard and Extreme percentile checks with up to two bonus/penalty dice,
  physical dice entry, roll visibility and one graded chat result with recorded 3D dice.
- Owned investigator edits, basic damage after armor, Sanity loss and condition flags.
- Automatic skill stars on eligible successes and a separate Development tab,
  available when the Keeper enables Development Phase in Foundry.
- Optional Luck recovery rounds opened from dashboard **GM Tools → Keeper tools**,
  for everyone or an individual investigator.

Creation, opposed/combined rolls, chases, spell automation, Pulp/talent workflows
and scene combat automation are outside this release's scope. Weapon rolls do not
automatically resolve targets, consume ammunition or apply damage.

## Requirements

| Component | Requirement |
| --- | --- |
| SheetDelver | 0.27.1 or later |
| Community CoC7 system | 9.2 or later |
| Foundry VTT | A version supported by the installed CoC7 system and SheetDelver |

Module compatibility declarations are in [info.json](info.json).

## Getting started

Published packages are available from [GitHub Releases](https://github.com/sheetdelver/sd-coc7/releases).
Use SheetDelver Admin's public module installation flow with the repository URL
`https://github.com/sheetdelver/sd-coc7`, or select CoC7 in the official catalog
once listed. Explicitly enable the installed integration. Start a CoC7 world in
Foundry and sign in with a user who owns an investigator. Existing world data is
read from Foundry; no offline import is needed.

For development, place a checkout at `data/local/modules/coc7`, rescan sources in
Admin and enable it. Managed packages belong in the configured `modules/`
directory, separate from local development sources. The integration ID is `coc7`;
the native system ID is `CoC7`.

## Guides

- [Player and Keeper guide](docs/USAGE.md)
- [Contributing and checks](docs/CONTRIBUTING.md)
- [Architecture and supported boundaries](docs/architecture.md)
- [Changelog](CHANGELOG.md)
- [Release procedure](docs/RELEASING.md) and [first-publication checklist](docs/PUBLICATION.md)

## License and attribution

This is an unofficial integration, not endorsed by Chaosium or the community
Foundry system's authors. Its original code is [MIT licensed](LICENSE). It bundles
no rulebook text, native system code, compendium content or native artwork.
Foundry and its native system are separate installations with their own terms.
