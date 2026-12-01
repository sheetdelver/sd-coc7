# Community CoC7 Foundry audit

Date: 2026-12-01
Status: Evidence for [ADR-0001](../adr/0001-coc7-scaffold.md). Not an implementation queue.

Read-only inspection of the Miskatonic Investigative Society Foundry system.
No code, templates, compendium documents, or Chaosium text were copied.
This inspection did not read Pathfinder. The ranking against Pathfinder is in
the judgment below and in [ADR-0001](../adr/0001-coc7-scaffold.md).

## Baseline

| Item | Value |
| --- | --- |
| Repository | https://github.com/Miskatonic-Investigative-Society/CoC7-FoundryVTT |
| Commit | `7db9a7ac839e55dc819f0f3c90ac7dc4ea2c8799` |
| Branch inspected | `develop` |
| System version | 9.2 |
| Foundry compatibility | minimum 13, verified 14 |
| System id | `CoC7` |
| Code license | GPL-3.0 |
| Size | about 52,000 lines under `coc7/`; 65 application modules |
| Method | Manifest, data-model schemas, and roll applications. No Foundry world was started. |

SheetDelver Core `v0.22.4` (`4589b831c66de36a69dbea5a0c128375edde5603`) is the
host contract. Existing SheetDelver modules were layout patterns only.

## Actor model

Actor types: `character`, `npc`, `creature`, `vehicle`, `container`.

Characters, NPCs, and creatures share eight characteristics — STR, CON, SIZ,
DEX, APP, INT, POW, and EDU — each a stored number plus an optional formula
string. Shared attributes are hit points, magic points, luck, sanity, movement,
damage bonus, build, and armor. Several can be marked automatic. The native
model fills those automatic values during Foundry preparation, so a source
document can omit them.

Conditions cover wounds, consciousness, death, prone, and temporary or
indefinite insanity. Characters also store identity, biography, backstory,
development pools, a credit-rating money ladder, tome progress, and sanity-loss
events. NPCs add attacks per round, extra movement, and two sanity-loss strings.
Creatures use the NPC schema. Vehicles and containers are separate types.

The actor document class is about 4,900 lines and owns derived math plus a
large amount of sheet behavior.

## Item model

Item types: archetype, armor, book, chase, experience package, item,
occupation, setup, skill, spell, status, talent, and weapon.

Skills are items. A skill stores a name, specialization, base string, and
adjustment buckets for base, personal, occupation, archetype, experience
package, and experience. Flags include push, fighting, firearm, and ranged.
Weapons store skill links, three range bands, ammunition, malfunction, and a
property set. Spells store casting time and costs. Occupations store
characteristic point multipliers. Chases, books, talents, and setup documents
are their own types. There is no fixed skill map on the actor.

## SDK mapping

`BaseSystemAdapter` already has the split this system needs: match the native
id, prepare a read-only actor, categorize items, and request a roll the host
executes. Skills and weapons fit categorized items. The manifest id is `coc7`.
The adapter must match `CoC7`.

Stored numbers can be displayed. Automatic derived attributes cannot be assumed
present in source. Missing numbers stay unavailable. The native calculation
helpers are not copied. Active effects, keeper-only HTML, and the creation
wizard are out of the first sheet. Native compendium packs are examples, not
an SRD, and this module declares none.

The platform default initiative formula is a d20 expression. This module does
not expose it.

## Rolls and actions

Checks use a tens die and a units die. Bonus and penalty dice add extra tens
dice, up to two. The pool labels results as fumble, failure, regular, hard,
extreme, or critical. Difficulty labels include regular, hard, extreme,
critical, unknown, and impossible. Push, opposed rolls, combined rolls, sanity
checks, damage, melee, ranged attacks, chase obstacles, and an investigator
wizard are separate applications. The dice pool file is about 1,500 lines, the
check application about 1,300, the sanity card about 1,000, ranged combat about
1,400, and the wizard about 2,400.

The SheetDelver roll API can roll dice and present a card. It does not know
these bands. Interpreting them is future module work. A first check is one
regular percentile roll against a stored target.

## License

SheetDelver is free, open-source (MIT), and never paid or commercial. This
module is a free, non-commercial, open-source fan project, unaffiliated with
and not endorsed by Chaosium or Paizo. The Foundry system is GPL-3.0, so its
code stays out of this tree. No copyrighted game text was copied. The module
works with the community CoC7 system for Foundry VTT and avoids a fan-use
sign-off by not using copyrighted material. Paizo community use (2024-08-22) is
non-commercial: community-use attribution applies, and stored mechanics text
stays inside that policy's limits.

## Effort, risk, and build-first judgment

A usable first version is a read-only investigator of stored values, then one
regular percentile check. Creation, combat, sanity bouts, and chases stay out.
The native package is large because of automation, not because the first sheet
needs that automation.

Build the investigator module first. Pathfinder 2e stays a non-playable scaffold:
stored characters omit perception, saves, AC, and strikes; preparation is a
rule-element engine; the SDK roller is formula-only. Sources: CoC7 Foundry
`7db9a7ac` system 9.2; PF2e `3757b67` system 8.7.2. Existing modules are layout
patterns only. This is not a legal opinion.

The highest risk is licensing. Wrong dice and treating missing derived values
as zero are the next risks.

## Limits

No live Foundry session was run. Combat, chase, and sanity cards were
identified and sampled, not traced line by line. The credit-rating number
table was not transcribed.
