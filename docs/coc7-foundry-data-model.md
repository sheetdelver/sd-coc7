# Community CoC7 data model

Date: 2026-12-01

This is a dated native-data reference, not the current installation or SDK guide.
Use [CONTRIBUTING.md](CONTRIBUTING.md) for the supported toolchain and
[architecture](architecture.md) for current behavior.

Read-only summary of the Miskatonic Investigative Society Foundry system at
`7db9a7ac839e55dc819f0f3c90ac7dc4ea2c8799` (system 9.2, Foundry minimum 13,
verified 14). SheetDelver mapping uses Core `v0.22.4` (`4589b831`) and
`src/shared/sdk`. No Foundry code, pack text, or copyrighted game text is copied
here. This note describes the community CoC7 system for Foundry VTT. The module
is unofficial: unaffiliated with, not official for, and not endorsed by Chaosium.
The module's original code is MIT licensed. No native code, compendium content
or rulebook prose is bundled; native content retains its own terms.

There is no `template.json`. Actor and item shapes are Foundry `TypeDataModel`
classes under `coc7/models`. `static/system.json` `documentTypes` names the
types and which fields are HTML.

## What Core actually receives

Core loads actors with a Foundry document-socket `get` and stores that payload
as the source document (Core ADR-0038). Prepared values that exist only in the
Foundry client's `prepareBaseData` / `prepareDerivedData` memory are not part
of that payload unless a later save wrote them back.

The SDK then keeps three layers:

| Layer | Type | What it holds |
| --- | --- | --- |
| Source | `FoundryActor` | `_id`, `name`, `type`, `img`, `system` as an opaque record, embedded `items`, `effects`, `flags`, `ownership`, `_stats` |
| Prepared | `PreparedActorData` | The source plus `id`, `derived`, and optional `categorizedItems` |
| Roll request | `RollData` | Optional `formula`, `label`, `flags`, `isAutomated` |

`BaseSystemAdapter.prepareActorData` copies source through and leaves `derived`
empty. `categorizeItems` defaults to one `all` list. `getRollData` returns
null. `getInitiativeFormula` returns a d20 expression, which is not a Call of
rule of this percentile system and stays unused.

## Actor types

Shared characteristic block, used by `character`, `npc`, and `creature`. Each
key is `str`, `con`, `siz`, `dex`, `app`, `int`, `pow`, `edu`.

| Path | Type | Stored |
| --- | --- | --- |
| `system.characteristics.<key>.formula` | string | yes |
| `system.characteristics.<key>.value` | number, nullable | yes |

Shared attributes on the same three types:

| Path | Type | Stored |
| --- | --- | --- |
| `system.attribs.hp.value` / `.max` | number, nullable | yes |
| `system.attribs.hp.auto` | boolean, initial true | yes |
| `system.attribs.mp.value` / `.max` | number, nullable | yes |
| `system.attribs.mp.auto` | boolean, initial true | yes |
| `system.attribs.lck.value` | number, nullable | yes |
| `system.attribs.san.value` | number, nullable | yes |
| `system.attribs.san.max` | number, initial 99 | yes |
| `system.attribs.san.dailyLoss` / `.dailyLimit` | number | yes |
| `system.attribs.san.auto` | boolean, initial true | yes |
| `system.attribs.mov.value` | number, nullable | yes |
| `system.attribs.mov.auto` | boolean | yes |
| `system.attribs.mov.type` | string, token movement action | yes |
| `system.attribs.db.value` | string, nullable | yes |
| `system.attribs.db.auto` | boolean | yes |
| `system.attribs.build.value` | number, nullable | yes |
| `system.attribs.build.auto` | boolean | yes |
| `system.attribs.armor.value` | string, nullable | yes |
| `system.attribs.armor.notes` | boolean | yes |

When `auto` is true, `prepareBaseData` and again `prepareDerivedData` fill
build, damage bonus, hit-point maximum, movement, and magic-point maximum from
characteristics. Sanity maximum is filled in `prepareDerivedData`. If the
current value already equals the maximum, the current value is moved with the
new maximum. Active-effect overrides skip that refill. Those filled numbers
are client memory. A socket source with `auto: true` and a null maximum does
not contain the computed maximum.

`prepareBaseData` also assigns `system.config.know`, `system.config.idea`, and
`system.config.naturalHealing`. Those keys are not in the schema. Core will
not see them.

Conditions, same three actor types. Each has `value` boolean unless noted.

| Path | Extra fields |
| --- | --- |
| `system.conditions.criticalWounds` | |
| `system.conditions.unconscious` | |
| `system.conditions.dying` | |
| `system.conditions.dead` | |
| `system.conditions.prone` | |
| `system.conditions.tempoInsane` | `realTime` boolean, `duration` number |
| `system.conditions.indefInsane` | |

`system.config.luckAvoidUnconsciousness` is a stored number. The schema's only
config field.

`system.books[]` is stored on character, NPC, and creature: `id`, `cocid`,
`name`, `initialReading`, `fullStudies`, `necessary`, `progress`, `units`,
`spellsLearned[]`.

### `character`

| Path | Type |
| --- | --- |
| `system.infos.occupation` / `.age` / `.sex` / `.residence` / `.birthplace` / `.archetype` / `.organization` / `.playername` | string |
| `system.flags.locked` | boolean, initial true |
| `system.flags.manualCredit` / `.mythosHardened` / `.mythosInsanityExperienced` / `.skillListMode` / `.skillShowUncommon` | boolean |
| `system.development.personal` / `.occupation` / `.archetype` / `.experiencePackage` | number |
| `system.biography[]` | `{ title: string, value: html }` |
| `system.backstory` | html |
| `system.description.keeper` | html |
| `system.notes` | string |
| `system.sanityLossEvents[]` | `{ type: string, totalLoss: number or null, immunity: boolean }` |
| `system.monetary.format` / `.symbol` / `.spent` / `.assetsDetails` / `.spendingLevel` / `.cash` / `.assets` | string |
| `system.monetary.values[]` | credit-rating row: `name`, `min`, `max`, and cash/assets/spending type plus value |

The credit-rating ladder is stored data. This note does not copy its default
rows.

### `npc` and `creature`

Creatures use the NPC schema. They add:

| Path | Type |
| --- | --- |
| `system.biography.personalDescription.value` | html |
| `system.description.keeper` | html |
| `system.special.sanLoss.checkPassed` / `.checkFailled` | string, nullable |
| `system.special.attacksPerRound` | string |
| `system.special.movement[]` | `{ value: number, type: string }` |
| `system.special.macros[]` | `{ uuid }` |
| `system.infos.type` / `.occupation` / `.organization` / `.age` | string |
| `system.flags.locked` | boolean, initial false |
| `system.flags.displayFormula` and `panel*` | booleans that show or hide sheet panels |

### `vehicle`

No characteristics block. `system.infos.type` and `.origin` are strings.
`system.description.value` and `.keeper` are html. `system.crew.total` is a
string. `system.properties.armed` is boolean. `system.stats.hp` and `.mov` are
numbers. `system.stats.build.value` and `.current` are numbers.
`system.stats.armor.value` is a number, `.localized` is boolean, and
`.locations[]` is `{ name, value }` strings.

### `container`

`system.description.value` and `.keeper` are html. `system.flags` holds
`locked` and panel booleans for items, books, spells, weapons, and armor.

## Item types

Embedded items are the skill list and the gear list. There is no fixed skill
map on the actor. Common document fields outside `system` are `_id`, `name`,
`type`, `img`, and `flags`. A CoC id, when present, lives at
`flags.CoC7.cocidFlag.id`.

### `skill`

| Path | Type | Notes |
| --- | --- | --- |
| `system.skillName` / `.specialization` | string | |
| `system.description.value` / `.keeper` | html | |
| `system.base` | string | not a computed total |
| `system.adjustments.base` / `.personal` / `.occupation` / `.archetype` / `.experiencePackage` / `.experience` | number | stored |
| `system.properties.*` | boolean | `noxpgain`, `special`, `rarity`, `push`, `fighting`, `firearm`, `ranged`, `requiresname`, `picknameonly`, `own`, `keepbasevalue` |
| `system.flags.archetype` / `.developement` / `.experiencePackage` / `.occupation` | boolean | `developement` is the stored spelling |

`system.value` is not a schema field. A getter sums the adjustment numbers.
Active effects may replace that sum in memory. The socket source has the
adjustments, not the summed total. A SheetDelver sheet can sum the stored
adjustment numbers. It cannot see an active-effect override that was never
saved.

### `weapon`

| Path | Type |
| --- | --- |
| `system.description.value` / `.special` / `.keeper` | html |
| `system.skill.main.name` / `.id` and `system.skill.alternativ.name` / `.id` | string |
| `system.range.normal` / `.long` / `.extreme` `.value` and `.damage` | string |
| `system.usesPerRound.normal` / `.max` / `.burst` | string |
| `system.bullets` / `.malfunction` / `.blastRadius` | number, nullable |
| `system.ammo` | number |
| `system.properties.*` | boolean | ranged, maneuver, thrown, shotgun, dual barrel, impale, burst, auto, half or full damage bonus, silent, special, mounted, blast, stun, rare, burn |
| `system.price` | object keyed by era | values are strings or null |

### Other item types

| Type | Stored `system` fields |
| --- | --- |
| `item` | `description.value` and `.keeper` html; `quantity` and `weight` numbers; `price` object |
| `armor` | `description.value` and `.keeper` html only |
| `book` | `author`, `date`, `language`, `difficultyLevel` strings; `content` html; mythos/occult/other flags; mythos rating; sanity-loss string; gain numbers; `study.necessary` and `.units`; `itemDocuments` and `itemKeys` arrays |
| `spell` | `castingTime` and `source` strings; cost strings for hit points, magic points, sanity, power, and other; `costList` array; description html including alternative names; type flags for bind, call, combat, contact, dismiss, enchantment, gate, summon |
| `occupation` | description html; `source`; era flags; per-characteristic `occupationSkillPoints.<key>.multiplier` (number, nullable), `.selected`, `.optional`; credit-rating min/max; `itemDocuments`, `itemKeys`, `groups`; `personal` number and `personalText` |
| `archetype` | description html; `source`; `bonusPoints`; boolean core characteristics; formula string; suggested occupations and traits html; talent counts and arrays; `itemDocuments` and `itemKeys` |
| `talent` | `source`; description html plus notes; usable on npc and investigator; type flags; `adjustments` array |
| `status` | `source`; description html plus notes; mania and phobia flags |
| `setup` | creation configuration: point-buy and roll toggles, per-characteristic roll strings, luck roll string, monetary rows, biography sections, backstory html |
| `experiencePackage` | description html; age; property flags; gain and loss strings; background counts and flags; points; spell toggle; document and group arrays |
| `chase` | keeper html; location total and list; include-escaped and latecomer flags; token-movement flag; starting range and index; started; vehicle; `participants` array |

## Rolls and checks

A check is not one Foundry formula string. `coc7/apps/dice-pool.js` builds a
pool with a numeric threshold (the characteristic or the skill total), a
difficulty, a flat dice modifier, a flat threshold modifier, and up to two
bonus or two penalty tens dice. The roll is a tens die plus a units die. Bonus
and penalty dice are extra tens results; the pool keeps the best or worst tens
digit. A malfunction threshold is optional for weapons.

Difficulty labels on the pool: unknown, regular, hard, extreme, critical,
impossible. Success labels: fumble, failure, regular, hard, extreme, critical.

The range builder, when a threshold exists and difficulty is not impossible,
treats a critical as the low end of the dice, a regular success as the
threshold plus the flat threshold modifier, a hard success as half that
regular line, and an extreme success as one fifth of it. Fumble occupies the
high end through 100. Failure is the gap under the fumble line. Impossible
difficulty does not build those success bands.

Push is a second roll on the same check, not a new formula. Opposed, combined
(all or any), sanity, damage, melee, ranged, and chase cards are separate
applications. They are out of the first playable slice.

Chat messages are distinguished by `flags.CoC7.load.as`:

| Flag value | Role |
| --- | --- |
| `CoC7ChatMessage` | ordinary check card |
| `CoC7ChatOpposedMessage` | opposed check |
| `CoC7ChatCombinedMessage` | combined check |
| `CoC7ChatCombatMelee` | melee card |
| `CoC7ChatCombatRanged` | ranged card |
| `CoC7ChatDamage` | damage card |
| `CoC7ChatChaseObstacle` | chase obstacle |
| `CoC7Check` / `CoC7ConCheck` / `CoC7SanCheckCard` | older or specialized check cards still recognized in chat options |

`flags.CoC7.load` also carries card-open state, actor uuids, the serialized
dice pool, and combat or advantage markers depending on the card. SheetDelver
chat does not render these cards. A future check should post through the SDK
roll card and may store a module flag, not reuse these class names as a
renderer.

## Sheet structure

The default character sheet is the v3 investigator sheet. v2 and two
summarized sheets remain registered and are not the default.

The v3 sheet is a sidebar plus tabs.

Sidebar, top to bottom: portrait and condition toggles (prone, unconscious,
critical wounds, dying, temporary insanity, indefinite insanity, dead), name,
player, occupation, sex, age, archetype, organization, residence, birthplace,
then primary characteristics (`system.characteristics.*.value`), then hit
points, magic points, luck, and sanity (current and maximum), then movement,
build, damage bonus, armor, daily sanity loss and limit. Know and Idea are
shown from the prepared config values and are not stored fields.

Tabs, defaulting to skills:

| Tab | Shows |
| --- | --- |
| Skills | skill items: name, summed value, development flag |
| Combat | melee weapons, ranged weapons, melee skills, ranged skills |
| Possessions | items, books, spells, talents, weapons, armor, statuses, then cash, assets, spending, and notes |
| Background | `system.backstory` and `system.biography[]` title plus html |
| Development | shown when the development panel is enabled; the four `system.development` pools |
| Effects | active effects |
| Keeper | GM only; keeper html, sanity-loss events, monetary ladder |
| Portrait | unlocked sheets only; portrait frame flag |

NPC and creature sheets are one scrolling page with collapsible panels, not
the investigator tabs. Header fields are name, and for a creature `infos.type`,
otherwise occupation, optional organization, and age. Panels follow
`system.flags.panel*`: skills, combat, luck spend, inventory, notes, macros,
effects, and keeper notes. The creature sheet is its own class on the same NPC
data.

Vehicle tabs are description and details. Container tabs are items and
description.

A future SheetDelver investigator sheet should follow the v3 order: identity,
eight characteristics, the four tracked resources, then skills, combat gear,
possessions, and background. Keeper html and the monetary ladder stay off the
player view. Development, effects, and portrait configuration are later than
the first slice.

## Compendium packs

`system.json` declares these packs. The repository stores YAML sources for the
example and wiki packs. Pack text is not reproduced here.

| Pack name | Document type | Role |
| --- | --- | --- |
| `skills` | Item | example skills |
| `items` | Item | example gear |
| `examples` | Actor | example investigator, NPC, and creature |
| `sanity-tables-examples` | RollTable | example table |
| `en-wiki-phobias-and-manias` | Item | wiki statuses |
| `en-wiki-roll-tables` | RollTable | wiki tables |
| `en-wiki-weapons` | Item | wiki weapons |
| `roll-requests` | JournalEntry | link journal, named in the manifest |
| `system-doc` | JournalEntry | system manual journal, named in the manifest |

Pack folders group the English wiki packs, the example packs, and the manual.
A YAML entry is a normal document: `_id`, `name`, `type`, `img`, `system`, and
`flags`. That is not an SRD, and this module declares no `compendiumPacks`.

No separate pack tree for Foundry 13 and 14 was found. The same system 9.2
manifest covers both generations. Code differences that do show up:

| Topic | Foundry 13 | Later, including verified 14 |
| --- | --- | --- |
| Deleting a map key such as an era price | `-=key` set to null | `ForcedDeletion` |
| Private chat roll mode | `ChatMessage.applyRollMode` | `ChatMessage.applyMode` |
| Investigator sheet position | no extra left clamp | clamp only when `game.version` is newer than 14 |
| Legacy schema keys | comments mark many pre-v13 fields as no longer in the schema | same schema; old documents still pass through `migrateData` |

Active-effect code still notes a deprecated v13 path. Pack ids and document
types do not change between the two generations in this manifest.

## SDK field mapping

Paths below are source paths. "On the socket" means present in the source
document Core stores. "Gap" is work Core or the SDK does not already do.

| System data | SDK home | On the socket | Gap |
| --- | --- | --- | --- |
| `type === "character"` | `FoundryActor.type` | yes | First sheet should ignore other actor types |
| `_stats.systemId === "CoC7"` | `adapter.match` | yes | Module id remains `coc7` |
| `name`, `img` | `PreparedActorData.name` / `.img` | yes | Portrait URL still goes through `resolveImageUrl` |
| `system.characteristics.*.value` | show from `system`, or copy into `derived.characteristics` | yes, often null | Null stays unavailable. Do not roll `formula` |
| `system.attribs.hp` / `mp` / `san` / `lck` current numbers | card blocks or `derived` | the stored number only | Auto maximums are missing until saved. Do not treat null as zero |
| `system.attribs.build` / `db` / `mov` | not in the first slice | stored value if auto was turned off | Computed values are client-only while `auto` is true |
| `system.conditions.*` | not in the first slice | yes | Icons are a later sheet |
| Skill items | `categorizedItems.skill` | yes | Sum `system.adjustments` in the module. Do not read a stored `system.value` |
| Weapon and gear items | `categorizedItems` by `type` | yes | Combat tab is after the first slice |
| `system.infos.*`, `backstory`, `biography` | sheet fields | yes | Keeper html stays off player views |
| `system.development.*` | not in the first slice | yes | Development tab is later |
| Check threshold | `RollData` | not a stored roll | SDK `formula` cannot select bonus or penalty tens dice. First check is regular difficulty only, module-owned result |
| `flags.CoC7.load` chat cards | not consumed | chat documents, if fetched | Do not require Core to render these card classes |
| Initiative | `getInitiativeFormula` | no | Leave the platform d20 default unused |
| Packs | `CompendiumPackDeclaration` | n/a | Declare none until a pack id is reviewed |
| World settings | `worldSettings` in `info.json` | n/a | None declared. Pulp and house rules stay out |

Core does not need an SDK change for a read-only investigator of stored
characteristics, stored resource numbers, and a summed skill adjustment. The
gaps that need module code, not a Core change, are the skill sum, the
unavailable state for null auto-derived numbers, and one regular percentile
result. A later bonus-die or pushed roll needs a module dice procedure. It
does not fit `RollData.formula` alone. Keeper-only html and NPC panels are
visibility work in the module. No Core or SDK change is requested by this
note.
