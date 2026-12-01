# Investigator rules

`evaluateInvestigator` reads one immutable actor source and returns
`InvestigatorModel`. The adapter publishes that model on `derived.rules`.
The sheet formats the model and calls the same pure functions to grade a
percentile, spend luck, push, apply Sanity loss, or apply damage. It does not
keep a second copy of the arithmetic.

Field paths follow [the data-model note](../../docs/coc7-foundry-data-model.md).
The arithmetic is a fresh implementation. It does not copy Foundry system code
or Chaosium text.

## Pipeline

1. Read stored characteristics. Half and one fifth are `floor(value / 2)` and
   `floor(value / 5)`. A missing value stays missing.
2. Sum a skill's stored adjustment buckets. A plain integer `system.base` is
   added only when the base bucket is missing or zero. Any other base string
   stays unresolved.
3. Grade `1`–`100`. `01` is a critical success. `100` is a fumble, and `96`–`100`
   is a fumble when the full score is below 50. Hard and extreme checks succeed
   only at half and one fifth, or on a critical. A fumble is never a success.
4. When an automatic resource is absent, calculate investigator hit-point
   maximum from Constitution and Size, magic points from Power, movement from
   Strength, Dexterity, Size, and age, and build plus damage bonus from
   Strength plus Size. A stored number always wins. Other actor types do not
   receive a calculated hit-point maximum.
5. A failed check can be pushed when the skill is pushable, including a regular
   result that missed a harder difficulty. A fumble cannot be pushed. Luck can lower
   a roll that was not pushed and is not a luck roll. Sanity loss honors a
   stored daily limit above zero. Weapon damage text can include a stored or
   calculated damage bonus. One hit can mark a major wound, unconsciousness,
   or dying.

This module works with the community CoC7 system for Foundry VTT. It is
unofficial: unaffiliated with, not official for, and not endorsed by Chaosium.
SheetDelver is free, open-source (MIT), and never paid or commercial: a free,
non-commercial, open-source fan project. It avoids a fan-use sign-off by not
using copyrighted material.
