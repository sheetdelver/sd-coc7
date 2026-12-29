# Investigator rules

`evaluateInvestigator` reads one immutable actor source and returns
`InvestigatorModel`. The adapter publishes that model on `derived.rules`.
The sheet formats the model and submits caller-bound commands. The server and
manual calculator reuse pure rules for grading, Luck and harm; authoritative writes
remain on the server. There is no second copy of the arithmetic in the UI.

Field paths follow [the data-model note](../../docs/coc7-foundry-data-model.md).
The arithmetic is a fresh implementation. It does not copy Foundry system code
or Chaosium text.

## Pipeline

1. Read stored characteristics. Half and one fifth are `floor(value / 2)` and
   `floor(value / 5)`. A missing value stays missing.
2. Sum a skill's stored adjustment buckets. The base string is not added; a
   numeric base is already in the base bucket.
3. Grade `1`–`100`. `01` is a critical success. The fumble line is 96 when the
   difficulty's success line is below 50, and 100 otherwise. Hard and extreme
   checks succeed only at half and one fifth, or on a critical. A fumble is
   never a success.
4. When an automatic resource is absent, calculate investigator hit-point
   maximum from Constitution and Size, magic points from Power, movement from
   Strength, Dexterity, Size, and age, and build plus damage bonus from
   Strength plus Size. A stored number always wins. Other actor types do not
   receive a calculated hit-point maximum.
5. A failed check can be pushed when the skill is pushable, including a regular
   result that missed a harder difficulty. A fumble cannot be pushed. Luck can lower
   an eligible non-fumble result, excluding pushed, Luck, Sanity and malfunction
   results. Luck edits cap at 99. Daily Sanity loss is an insanity threshold, not a
   cap on further loss; only actual lost Sanity increments the daily total. Weapon
   damage text appends a full damage bonus
   or a halved one: die faces and positive numbers round down, negative numbers
   round up, and the dice count stays. One hit can mark a major wound,
   unconsciousness, or dying.
6. Resolve an explicit weapon skill ID before any name lookup. A stale ID stays
   unavailable. Legacy name-only matching requires a unique name and cannot mark
   a skill automatically. Roll score and marking cannot refer to different skills.
7. Development is a separate Keeper-enabled phase. Only eligible starred skills
   appear; a check above the skill or at least 95 grants 1d10, then clears the star
   on either outcome. Crossing 90 grants the separately saved mastery Sanity reward.
8. Optional standard Luck recovery requires the native option and a Keeper-opened
   round, independent of skill development. Roll d100 above current Luck to qualify
   (no 95+ exception), then add 1d10 up to 99. Failure also consumes the attempt.
   Pulp and custom recovery formulas remain unsupported.

See [architecture and supported limits](../../docs/architecture.md) for optional
rules, native effects, advanced combat and save boundaries. The source-derived model
does not reproduce the native browser preparation runtime.

This module works with the community CoC7 system for Foundry VTT. It is unofficial
and not endorsed by Chaosium or the community system's authors. The module's
original code is MIT licensed; native software and content remain separate
installations with their own terms. See the [third-party notice](../../README.md#license-and-attribution).

Keeper recovery grants may target Everyone or one investigator. Individual grants
leave others unchanged; closing an individual grant does not revive a shared one.
Everyone transitions supersede prior individual grants. A new round is permission
for a new attempt, never a reset of the investigator's Luck or an automatic retry.
