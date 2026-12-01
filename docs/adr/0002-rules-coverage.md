# ADR-0002: Investigator rules coverage

**Status:** Implemented on `cursor/coc7-rules-coverage`. Local checks are recorded in the handoff. Not operator acceptance.
**Date:** 2026-12-01

---

## Plan

Build the investigator rules in `src/rules`, then show each result on the
dossier sheet. Paths come from
[the data-model note](../coc7-foundry-data-model.md). The arithmetic is original.
No Chaosium text and no Foundry system code are copied.

SheetDelver is a free, non-commercial, open-source (MIT) fan project,
unaffiliated with and not endorsed by Chaosium or Paizo. Chaosium fan-use
sign-off is still pending. Existing modules supplied the `src/rules` layout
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
trial. It does not accept the fan-use policy, publish a release, or claim
parity with the Foundry sheet. Passing unit tests are not a live-world trial.
