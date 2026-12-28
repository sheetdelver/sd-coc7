# SheetDelver — Call of Cthulhu 7th Edition

An experimental investigator dossier for [SheetDelver](https://sheetdelver.com),
using the community CoC7 system in Foundry VTT. This module is pre-release;
public-release acceptance is tracked in the [readiness audit](docs/audits/2026-12-28-investigator-readiness.md).

## Investigator scope

- Characteristics, skills, resources, possessions and backstory.
- Regular, hard and extreme checks; up to two bonus/penalty dice; one graded
  chat result with recorded percentile dice, manual input and roll visibility.
- Owner edits, basic damage after armor, Sanity loss and condition flags.
- Automatic skill stars on eligible successes, with locked manual corrections.
- Keeper-gated development: check, gain, mastery Sanity and mark removal in one action.
- Manual roll grading, pushed-result grading and eligible Luck spending.
- Keeper-controlled optional Luck recovery with saved, guided dice steps.

Creation, opposed/combined rolls, chases, spell automation, optional Pulp/talent
workflows and scene combat automation are deferred. Standard Luck recovery requires the native Recoverable Luck points option and a
**GM Tools → Keeper tools** round opened in SheetDelver. Choose Everyone or one investigator. Their sheets show only the recovery
steps while a round applies to them. Development Phase and optional-rule switches stay in Foundry.
Pulp/custom recovery remains in Foundry. Weapon checks and damage
rolls do not automatically resolve targets, consume ammunition or apply damage.
See [usage and boundaries](docs/architecture.md).

## Requirements and installation

Use **SheetDelver v0.27.1 or later** and community **CoC7 9.2 or later**.
Core 0.27.1 supplies the native system-ID/version fixes required by the development
phase and skill-mark settings. Module API ≥1.9, UI API ≥3.10 and roll API ≥1.0
remain unchanged.
Local acceptance is against Foundry 14.371 / CoC7 9.2; Foundry 13 is not live-verified.
No module release has been published.

Development checkouts belong in `data/local/modules/coc7`. Enable the integration
explicitly in Admin after discovery/rescan. Managed packages belong in the configured
`modules/` directory, separately from development sources. The integration ID is
`coc7`; native system matching uses `info.json`'s `CoC7` declaration. No offline
world import or native compendium distribution is required.

[Contributing and validation](docs/CONTRIBUTING.md) · [Release procedure](docs/RELEASING.md) ·
[Changelog](CHANGELOG.md) · [Architecture](docs/architecture.md) · [Working agreement](AGENTS.md)

## Third-party notice

Unofficial and not endorsed by Chaosium or the community Foundry system's authors.
The module's original code is [MIT licensed](LICENSE). It bundles no rulebook text,
native system code, compendium content or native artwork. Foundry and its native
system remain separate installations with their own terms. This is not a statement
of permission to redistribute their content.
