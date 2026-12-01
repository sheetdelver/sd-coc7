# ADR-0001: Call of Cthulhu scaffold and first-version boundaries

**Status:** Accepted for the scaffold. Build Call of Cthulhu 7e first. First-version milestones are proposed and not started. A playable sheet still waits on the owner's Chaosium fan-use acceptance.
**Date:** 2026-12-01

---

## Problem

`sd-coc7` needed a SheetDelver module skeleton and a recorded look at the
Call of Cthulhu 7th edition Foundry system before any playable work. The
repository already had a stub commit on `main`. The owner then limited `main`
to the agreement files and asked for the scaffold, the audit, and this decision
on a branch.

## Decision

Keep `main` to `README.md`, `LICENSE`, `AGENTS.md`, `CLAUDE.md`, `CHANGELOG.md`,
and `HANDOFF.md`. Put the module tree on `cursor/coc7-scaffold-934f`.

Match the existing system modules: `info.json` manifest, `module/` entries,
`src/logic`, `src/ui`, `src/server`, scoped CSS, Tailwind entry, release helper,
and CI pinned to a published Core release. This scaffold uses Core `v0.22.4`
in CI and requires Core `>=0.22.3`, module API `>=1.7.0 <2.0.0`, UI API
`>=3.6.0 <4.0.0`, and roll API `>=1.0.0 <2.0.0`. The module id is `coc7`.
The adapter matches native system id `CoC7`. Version `0.0.1` is experimental.

The sheet is an original placeholder. It does not implement characteristics,
skills, or rolls. The server route table is empty. No compendium packs, world
settings, or combat stats are declared. Do not copy Chaosium text or the
Miskatonic Investigative Society Foundry system into this repository.

## Audit findings

Read-only inspection of
[CoC7-FoundryVTT](https://github.com/Miskatonic-Investigative-Society/CoC7-FoundryVTT)
`develop` at `7db9a7ac839e55dc819f0f3c90ac7dc4ea2c8799`, system version 9.2.
Foundry compatibility in that manifest is minimum 13 and verified 14. The
system tree is about 52,000 lines of JavaScript under `coc7/`, with 65
application modules. No Foundry session was run. The Pathfinder comparison
is the build-first closeout below, not part of this inspection.

### Actor and item models

Actor types are `character`, `npc`, `creature`, `vehicle`, and `container`.
Characters, NPCs, and creatures share eight characteristics — STR, CON, SIZ,
DEX, APP, INT, and POW, plus EDU — each with a stored number and an optional
formula string. Shared tracked attributes are hit points, magic points, luck,
sanity (current, maximum, and daily loss), movement, damage bonus, build, and
armor. Several of those can be marked automatic. Conditions cover wounds,
consciousness, death, prone, and temporary or indefinite insanity. Characters
also store identity fields, a biography list, backstory, development pools, a
credit-rating money ladder, tome-reading progress, and sanity-loss events.
NPCs and creatures add attacks per round, extra movement entries, and two
sanity-loss strings. Creatures use the NPC schema. Vehicles and containers are
separate actor types.

Item types are skill, weapon, armor, spell, book, occupation, archetype,
talent, status, item, setup, experience package, and chase. Skills are items,
not a fixed map on the actor. A skill stores a name, specialization, base
string, and separate adjustment buckets for base, personal, occupation,
archetype, experience package, and experience, plus flags for push, fighting,
firearm, ranged, and experience. Weapons store skill links, three range bands,
uses, ammunition, malfunction, and a large property set. Spells store casting
time and costs. Occupations store characteristic point multipliers. The rest
are specialized documents rather than plain inventory rows.

### Mapping onto the SheetDelver SDK

The SDK already separates source actors, a prepared view, categorized items,
and roll requests. Skill-as-item and weapon-as-item fit that split. A first
sheet can read stored characteristic and attribute numbers and list items by
type without taking over the native document class.

Derived hit points, damage bonus, build, and movement are computed in the
Foundry model when their automatic flags are set. SheetDelver preparation
receives source data, and source does not include every native prepared value.
The first version must show a stored number or an explicit unavailable state.
It must not copy the native calculation functions and must not invent a formula.

The native actor document class is about 4,900 lines and prepares skills,
effects, and combat behavior inside Foundry. That is not an SDK adapter method.
Porting it would both miss the module boundary and copy GPL code.

### Rolls and actions

Checks are percentile, not a d20 plus a modifier. The dice pool uses a tens
die and a units die, then up to two bonus or penalty tens dice, and classifies
the result as fumble, failure, regular, hard, extreme, or critical. Difficulty
labels in the same pool include regular, hard, extreme, critical, unknown, and
impossible. Separate flows cover pushed rolls, opposed rolls, combined rolls,
sanity checks, damage, melee, ranged attacks, and chase obstacles. An
investigator wizard builds characters. None of that is implemented here.

The roll API can roll dice and present a card. Interpreting a bonus die or a
pushed roll is module work. The platform's default initiative formula is a
d20 expression and is not a Call of Cthulhu rule. This module does not expose
initiative.

### License

SheetDelver is free, open-source (MIT), and never paid or commercial. This
module is a free, non-commercial, open-source fan project, unaffiliated with
and not endorsed by Chaosium or Paizo. The Foundry system is GPL-3.0, so its
code cannot be copied into this MIT tree. No Chaosium text is copied. Chaosium
fan-use sign-off is still pending with the owner. Paizo community use
(2024-08-22) is non-commercial: community-use attribution applies, and stored
mechanics text stays inside that policy's limits.

### Effort, risk, and build-first judgment

Existing SheetDelver modules are layout patterns only. The ranking is Call of
Cthulhu 7e against Pathfinder 2e. Call of Cthulhu's playable slice is a
read-only investigator of stored values plus one regular percentile check.

The native system is still large because it automates creation, combat, chases,
and sanity. That automation is out of the first version. The larger risk is
licensing, not the sheet layout. Do not start the playable sheet until the
owner accepts Chaosium fan-use for a SheetDelver module.

Build Call of Cthulhu 7e first. After that acceptance, the first playable slice
is a read-only investigator of stored values plus one regular percentile check.
Pathfinder 2e stays a non-playable scaffold. Its stored characters omit
perception, saves, AC, and strikes. Preparation is a rule-element engine. The
SDK roller is formula-only. Paizo community use (2024-08-22) is non-commercial,
with community-use attribution and limits on stored mechanics text. This is
not a legal opinion.

Sources: CoC7 Foundry `7db9a7ac` system 9.2; PF2e `3757b67` system 8.7.2.

## Milestones for a usable first version

Field paths, stored-versus-derived behavior, the native sheet layout, and the
SDK mapping are in [the data-model note](../coc7-foundry-data-model.md).
The rules implementation and its milestone record are in
[ADR-0002](0002-rules-coverage.md). They do not change the decisions above.

1. Scaffold and this decision. Done on the feature branch. Not playable.
2. Read-only character sheet for stored characteristics, hit points, sanity,
   magic points, luck, and skill items whose stored adjustments can be summed.
   Missing or automatic-only values render as unavailable. No NPC, creature,
   vehicle, container, or chase sheet.
3. One regular percentile check for a characteristic or skill, using the SDK
   roller and a module-owned result, with an explicit unsupported state when
   the target value is missing. No bonus dice, push, opposed roll, or combat.
4. Bonus and penalty dice, hard and extreme difficulty, and a pushed roll,
   still without combat or sanity automation.

Out of that version: the investigator wizard, occupation point spends, opposed
and combined rolls, sanity bouts, pulp talents, tome study, melee and ranged
cards, chases, experience, and any catalog text that uses Chaosium trademarks
or book material.

## Closeout

Build-first closeout, 2026-12-01: build Call of Cthulhu 7e first. The ranking
is no longer preliminary. After the owner accepts Chaosium fan-use for a
SheetDelver module, the first playable slice is a read-only investigator of
stored values plus one regular percentile check. Pathfinder 2e stays a
non-playable scaffold: stored characters omit perception, saves, AC, and
strikes; preparation is a rule-element engine; the SDK roller is formula-only;
Paizo community use (2024-08-22) is non-commercial, with community-use
attribution and limits on stored mechanics text. Sources: CoC7 Foundry
`7db9a7ac` system 9.2; PF2e `3757b67` system 8.7.2. This is not a legal opinion.
SheetDelver is a free, non-commercial, open-source fan project, unaffiliated
with and not endorsed by Chaosium or Paizo. Chaosium fan-use sign-off is still
pending. No game text or Foundry system code was copied. The ranking is Call
of Cthulhu 7e first; Pathfinder 2e stays a non-playable scaffold.

The data-model note is
[docs/coc7-foundry-data-model.md](../coc7-foundry-data-model.md). The scaffold,
placeholder, and this record are on `cursor/coc7-scaffold-934f`.
`main` was not rewritten. The earlier stub commit
`a178a9e50e7fe0d220822329686265820ff650b5` remains. The agreement commit on
`main` is `0be7818355d04126f19cb123d651f358a5449bce`. No pull request, merge,
release, or settings change was made. No other repository was written.

Local checks against Core `v0.22.4`
(`4589b831c66de36a69dbea5a0c128375edde5603`) passed: `npm run test:release`
(49 tests), `npm run module:check -- coc7`, the prepared-actor test, the
presentation test, and `npm run module:package` for `coc7` 0.0.1. The module
has no separate lint script; contract checking covers typecheck, import and
style boundaries, and the dry bundle. These checks do not establish native or
operator acceptance.

## Validation

Module contract check, the placeholder actor and presentation tests, the
standalone release-helper tests, and an isolated package build are the checks
for this scaffold. A failure blocks the branch commit.
