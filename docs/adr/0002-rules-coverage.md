# ADR-0002: Investigator rules coverage

**Status:** Implemented on `cursor/coc7-rules-coverage`. Local checks are recorded in the handoff. Not operator acceptance.
**Date:** 2026-12-01

---

## Plan

Build the investigator rules in `src/rules`, then show each result on the
dossier sheet. Paths come from
[the data-model note](../coc7-foundry-data-model.md). The arithmetic is original.
No Chaosium text and no Foundry system code are copied.

This module works with the community CoC7 system for Foundry VTT. It is
unofficial: unaffiliated with, not official for, and not endorsed by Chaosium.
SheetDelver is free, open-source (MIT), and never paid or commercial: a free,
non-commercial, open-source fan project. It avoids a fan-use sign-off by not
using copyrighted material. Existing modules supplied the `src/rules` layout
only. The build-first decision in ADR-0001 is unchanged.

## Milestones

1. Characteristics, skill totals from the base bucket plus the other adjustment
   buckets, half and one fifth, and regular, hard, and extreme percentile
   checks with critical and fumble. Done.
2. Derived hit points, magic points, movement, build, and damage bonus when
   the automatic stored value is absent. Done for investigators. Other actor
   types keep stored hit-point maximums.
3. Pushed rolls after an ordinary failure on a pushable skill. Done.
4. Luck spend that lowers a roll enough to succeed, except on a pushed roll.
   Done.
5. Sanity checks and Sanity loss with a daily limit when that limit is above
   zero. Done.
6. Weapons: linked skill, malfunction, damage text, and a full or numeric half
   damage bonus. A dice half-bonus stays marked rather than invented. Done.
7. Conditions and one-hit wounds: a hit of at least half maximum hit points is
   a major wound; zero hit points is unconscious; both together is dying.
   Done.

Opposed rolls, combined rolls, chases, spells, books, and investigator creation
stay placeholders.

## Work done

`evaluateInvestigator` reads an immutable source actor. The adapter stores the
model on `derived.rules` and answers characteristic and skill roll requests
with `1d100`. The sheet grades a typed percentile with the same functions,
and an owner can write luck, Sanity, hit points, and condition flags back
through the SDK.

## Closeout

The coverage above is on this branch for a local SheetDelver plus Foundry
trial. Passing unit tests are not a live-world trial. The module does not add
a public store or a module-owned cache of player content. It reads the actor
Core already holds for the logged-in session and writes owner edits back
through that session's SDK update.

## Local install identity

Install this module as `data/modules/coc7`. The folder name is the module id.
Core reports `manifest-error: Manifest ID must match its module directory. Manifest ID "coc7" does not match directory "sd-coc7"` when the folder is `sd-coc7`. That mismatch is also the migration card's "Source manifest identity changed". "World: not identified" and "World unknown" on that card are the empty world label for the blocked check, not a cached identity. The module id stays `coc7`.

## Decided from the community system

- Skill value is the sum of the adjustment buckets. The base string is not added again.
- A fumble starts at 96 when that difficulty's success line is below 50, and at 100 otherwise. There is no world-setting override.
- A halved damage bonus keeps the dice count and halves the die size or the flat number, rounding positive values down and negative values up.

## Open questions

Names that still contain the module id are listed in the handoff for the
owner. The module id and repository name were not changed.
