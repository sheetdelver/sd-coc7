# ADR-0002: Investigator rules coverage

**Status:** Implemented on `cursor/coc7-rules-coverage`. Local checks are recorded in the handoff. Not operator acceptance.
**Date:** 2026-12-01

---

## Current disposition — December 28, 2026

This is the historical first implementation. [ADR-0005](0005-structured-roll-results.md)
supersedes its roll transport/presentation. [ADR-0006](0006-investigator-readiness.md)
corrects investigator writes, Sanity/development/wound boundaries and current docs.
The daily Sanity limit is a threshold, not a loss cap. Shared dialogs now support
explicit 0–2 markers. Identity comes from the manifest; the current dossier uses
compiled Tailwind styles. Follow architecture/CONTRIBUTING for current setup rather
than older closeout instructions below. Deferred workflows stay deferred.

## Plan

Build the investigator rules in `src/rules`, then show each result on the
dossier sheet. Paths come from
[the data-model note](../coc7-foundry-data-model.md). The arithmetic is original.
No Chaosium text and no Foundry system code are copied.

This module works with the community CoC7 system for Foundry VTT. It is
unofficial: unaffiliated with, not official for, and not endorsed by Chaosium.
SheetDelver is free, open-source (MIT), and never paid or commercial: a free,
non-commercial, open-source fan project. No native code, compendium content or rulebook prose is bundled. Existing modules supplied the `src/rules` layout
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
8. Shared roll dialog for characteristic, skill, Luck, Sanity, weapon, and
   damage rolls, plus the play data a session needs: money, carried items,
   weapon range and attacks, and skill improvement marks. Done for the fields
   listed under coverage. Chases, opposed rolls, and investigator creation
   stay unread.
9. Core 0.25.0 configured roll form: difficulty plus 0–2 bonus dice and 0–2
   penalty dice, cancelling one for one. Stored credit-rating rows, mythos
   flags, recorded sanity-loss events, and a development check that succeeds
   only when the d100 is higher than the skill. Opposed and combined rolls
   stay unread.
10. Tens 0 plus units 0 is 100 before the bonus or penalty choice, so a bonus
    die between 00 and 40 with units 0 keeps 40 and a penalty die keeps 100.
    The shared roller cannot express that inside `min` or `max`. A net of zero
    uses `/api/actors/:id/roll` with `1d100`, or a typed constant, so Core posts
    the evaluated roll and the 3D dice setting can animate it. A nonzero pool
    rolls the tens dice and the shared units die on `checks/roll`, selects the
    percentile, and posts the recorded dice as `evaluatedRolls` so those faces
    animate. A typed result posts no recorded dice. Core shows native roll
    totals ahead of a card summary, so a bonus or penalty card keeps the
    selected percentile and grade in the flavor. The actor-roll label is chosen
    before the dice land, so that label cannot include the live grade. Bonus
    and penalty counts are radio choices. Hit points, Sanity, Luck, and magic
    points can be edited. Status flags that are set are listed under Vitals.

Opposed rolls, combined rolls, chases, and investigator creation stay
placeholders. Spell, talent, book, and status rows show the stored name and
a quantity or a phobia/mania flag. Their description html is not copied.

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

## Sheet presentation

`module/ui.tsx` declares `stylesheet: 'assets/styles.css'`. Core injects
`/api/modules/coc7/assets/styles.css` from `getUIModule` and serves that file
from the active source's `assets/` directory (`createModuleRouter`). A symlink
whose real path leaves `data/local/modules` fails `resolveModuleDirectory`, so
the route returns 404. The local checkout has to be a real directory.

Core also puts `sdk-module--` plus the adapter `systemId` on the actor page
(`src/app/(player)/actors/[id]/page.tsx` and `src/client/ui/components/SurfaceHost.tsx`).
This adapter's id is the native `CoC7`, while author CSS must be scoped under
`.sdk-module--coc7`. The sheet root carries that class. Packaged modules get
the same author file plus `assets/coc7.tailwind.css` as `compiledStyles`.

## Decided from the community system

- Skill value is the sum of the adjustment buckets. The base string is not added again.
- Hit points and magic points follow `CoC7ModelsActorGlobalSystem.prepareBaseData` in `coc7/models/actor/global-system.js`. When automatic refresh is on and the stored current equals the stored maximum, including both unset, the current becomes the maximum. A missing current beside a different stored maximum stays missing. A current above the maximum is lowered to it.
- A fumble starts at 96 when that difficulty's success line is below 50, and at 100 otherwise. There is no world-setting override.
- A halved damage bonus keeps the dice count and halves the die size or the flat number, rounding positive values down and negative values up.
- A percentile check is one tens die and one units die. Advantage is one bonus tens die and keeps the lower tens digit. Disadvantage is one penalty tens die and keeps the higher. The units die is shared. `coc7/apps/dice-pool.js` selects that digit in `decaders` (`currentPoolModifier` below zero takes the maximum total, above zero the minimum). A tens face of 10 is 0. Units `1d10-1` are 0–9. Tens 0 plus units 0 is 100. The shared roller has no conditional, so that pair evaluates to 0 and the sheet reads 0 as 100.
- The shared roll dialog (`useSDKComponents().RollDialog`, `SheetRollDialogProps`) stores the global roll mode in `sheetdelver_roll_mode` and offers normal, advantage, disadvantage, and a manual total. Its theme is class-name strings (`SystemComponentStyles.rollDialog`). It has no inline-style hook, no difficulty field, and no bonus-die count. The numeric fields are labeled Ability, Item, and Talent bonus. This module does not apply those numbers. Difficulty stays on the sheet and is named in the dialog title. One advantage or disadvantage die is the only count the dialog can express.
- Core 0.25.0 adds optional `ConfiguredRollDialog`. Its fields can be a difficulty select and number inputs limited to 0–2 bonus dice and 0–2 penalty dice (`MODULE_AUTHORING.md`). Bonus and penalty cancel one for one, matching `currentPoolModifier` in `coc7/apps/dice-pool.js` (`maxDiceBonus` and `maxDicePenalty` are 2). The lower tens digit is kept for a positive count and the higher for a negative count. The units die is shared. Dialog colors use `DialogTokens` (surface, foreground, muted, border, accent, control, focus, fontFamily, colorScheme). Those tokens accept plain CSS values. Tailwind classes stay literal.

## Coverage after milestone 8

| Area | Sheet |
| --- | --- |
| Occupation, age, pronouns (`infos.sex`), residence, birthplace, organization, biography | Shown |
| Characteristics, skills, half and fifth | Shown |
| Hit points, magic points, Luck, Sanity, daily Sanity loss, movement, damage bonus, build | Shown |
| Credit rating ladder | Stored `monetary.values` rows (name, min, max) only. No default ladder is added |
| Cash, assets, spending level | Shown |
| Weapons: skill, damage, range, attacks per round, ammo, bullets, malfunction | Shown. Damage rolls when the stored text is a dice formula |
| Armor, gear, spells, talents, books, statuses | Name, quantity, and phobia or mania flag. No description html |
| Skill improvement mark (`flags.developement`) and experience points | Shown. The mark can be toggled. Improve rolls 1d100 and succeeds only when the result is higher than the skill. Gain rolls 1d10 and, for an owner, adds it to experience and clears the mark |
| Cthulhu Mythos | Skill total when the stored cocid is present, plus hardened and insanity-experienced flags. No mythos prose |
| Recorded sanity-loss events | Stored type, total, and immunity flag. No invented insanity text |
| Insanity prose, phobia and mania descriptions, chase participants, opposed and combined rolls | Not shown |

## Open questions

Names that still contain the module id are listed in the handoff for the
owner. The module id and repository name were not changed.
