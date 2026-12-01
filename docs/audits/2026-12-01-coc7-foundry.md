# Call of Cthulhu 7th edition Foundry audit

Date: 2026-12-01
Status: Evidence for [ADR-0001](../adr/0001-coc7-scaffold.md). Not an implementation queue.

Read-only inspection of the Miskatonic Investigative Society Foundry system.
No code, templates, compendium documents, or Chaosium text were copied.
Pathfinder was not audited.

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

SheetDelver Core `v0.22.4` (`4589b831c66de36a69dbea5a0c128375edde5603`) and the
Shadowdark, Mörk Borg, and D&D 5e modules were the mapping references. The D&D
5e module is the complex d20 comparison. It is still experimental.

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

This module is MIT. The Foundry system is GPL-3.0, so its code stays out of
this tree. Its readme says Chaosium trademarks are used under Chaosium's
fan-material policy, that the system is not endorsed by Chaosium, and that a
permission notice limits derivative use of that work to the Foundry VTT
platform and withholds commercial use. That notice was not copied here.

SheetDelver is not Foundry. No third-party game license equivalent to the
Shadowdark or Mörk Borg grants was found. The owner has not accepted fan use
for this repository.

## Effort, risk, and build-first judgment

A usable first version is a stored-value investigator sheet, then one regular
percentile check, then bonus dice and push. Creation, combat, sanity bouts,
and chases stay out. That slice is smaller than the experimental D&D 5e
module, which already carries abilities, skills, spells, inventory, and rest.
The native Call of Cthulhu package is large because of automation, not because
the first sheet needs that automation.

The highest risk is licensing. Wrong dice and treating missing derived values
as zero are the next risks. This build-first note is preliminary and awaits
the paired Pathfinder 2e audit. Pathfinder was not audited.

## Limits

No live Foundry session was run. Combat, chase, and sanity cards were
identified and sampled, not traced line by line. The credit-rating number
table was not transcribed.
