# Investigator module architecture

The authoritative manifest is `info.json`: integration ID `coc7`, native system
`CoC7` ≥9.2, with the current module version and experimental flag declared there. Core ≥0.27.1 is required for exact native setting namespaces and multipart versions.
Module API 1.9, UI API 3.10 and roll API 1.0 remain unchanged. CI pins v0.27.1. SDK 3.12 is the authoring baseline. No new SDK capability is introduced here.

For player workflows, see [USAGE.md](USAGE.md). For publication status, see the
[first-publication checklist](PUBLICATION.md). This document describes implementation
and operational limits.

## Ownership

Core owns source/prepared stores, authorization, world and session lifecycle,
request-bound transports, notifications, chat and 3D dice. This module uses public
`@sheet-delver/sdk` entry points. `evaluateInvestigator` reads immutable Actor data;
the adapter exposes its model as `derived.rules`. This does not reproduce Foundry's
browser preparation runtime. There is no module-owned world cache or monitor.

The browser-only dossier uses the SDK page header and shared roll components.
Its warm paper tokens are instance-local; the neutral shared dice tray is unchanged.
Unsupported actor types do not expose investigator commands. Backstory is rendered
as plain text, not executable HTML. No compendium packs or world settings are
implicitly ingested, and the inherited platform initiative roll is not exposed.

## Checks

`POST /api/modules/coc7/checks/roll` reads the caller-visible Actor, resolves the
current check target, evaluates once, grades, then posts one structured result
with the original recorded rolls. Bonus/penalty dice cancel; nonzero pools use
one shared units die and extra tens dice. Each zero pair becomes 100 before
selection. Equal candidates keep the first. Manual checks create no animated dice.
Blind results are withheld from non-GM HTTP responses as well as chat.

Core's shared chat/dice presentation owns successful roll-result popups. The module
does not add a second success/info toast for checks, damage rolls or development.
This also preserves Core's animation timing: an immediate HTTP-response toast
could otherwise appear alongside a different roll's retained chat preview.
Inline sheet feedback remains available; blind outcomes remain undisclosed.

The sheet uses the returned grade. Its separate manual calculator owns a separate
result: changing target/difficulty retires it. Entering a new result after an
eligible failure permits grading a pushed result. This calculator is not a persisted
chat-roll audit or an automatic Keeper decision. Luck spending cannot apply to
Sanity, Luck, fumbles, weapon malfunctions or pushed results. Damage rolls retain Core's actor endpoint.

## Investigator updates

`POST /api/modules/coc7/investigator/action` accepts bounded intents: vital edits,
condition changes, development marks, Sanity loss, damage after armor, Luck spend
and development. It requires owner-level reads before rolling or writing and uses
the caller-bound SDK for the final write. Actor type must be `character`.

The sheet sends the source-derived action snapshot it displayed. The route rejects
stale drafts, calculates from current source, and rechecks after asynchronous dice
work. One Actor update carries related resource fields. Skill marks and development use
the dedicated embedded Item update API; never send a partial `Actor.items` array,
which replaces the collection through the native transport. Mastery Sanity is a
separate Actor write after the skill commit. If it fails or Sanity changed, the
response acknowledges development and clearly identifies the unconfirmed Sanity
gain; it never reruns the skill gain. There is no cross-document transaction. The UI
locks repeated submissions and waits for acknowledgement; a failed save does not
produce success. A successful save followed by chat/refresh failure remains a
successful save with a presentation warning. No mutation is automatically retried.

Routine vital, condition and development-mark edits confirm through refreshed sheet
values, without a success toast or a generic saved note. Partial saves, failed
saves, failed refreshes and chat-post failures still produce actionable warnings
or errors. Compound action summaries remain inline where applicable.

The snapshot check is not a database compare-and-swap: simultaneous independent
clients can still race between final read and write. Core's caller/world gates
remain authoritative. Network loss after commit can leave acknowledgement uncertain;
refresh before another action. This module does not add a second lock/cache service.

### Skill marks and development phase

Ordinary Skills rows show a star, named Regular/Hard/Extreme values and a Roll
control. Manual stars are locked by default; owners explicitly unlock corrections.
Leaving the tab, changing Actor/world context or losing marking permission relocks
them. Typography uses larger body text, with a two-row mobile skill layout.
Characteristic cards use full names, prominent scores and named Hard/Extreme values;
vital cards use larger labels, values and 44px increment/decrement controls. Cards
stack on narrow screens to preserve readable full labels.

The existing world context supplies exact `CoC7.developmentEnabled` and
`CoC7.xpEnabled` keys. Declarations use the minimum `>=9.2` for values and proven
native defaults (development false, marking true). This follows Core's minimum-only
admission policy; the 9.2 reference is not an expiry date. Unknown/invalid values
remain unavailable. No second observer, transport or phase setting is introduced.

Development appears as a tab only while the Keeper-controlled native phase is
explicitly enabled. Closed or unknown phases hide it; closing the phase while it is
open returns the sheet to Skills and dismisses a pending development dialog.
Server-side phase checks remain authoritative. The generic check route cannot perform improvement;
the dedicated action fences the world revision after rolling and before writing.
The Keeper changes the phase in Foundry. The eligible starred-skill list and per-skill
action provide the development workflow; a separate wizard is not needed. An empty
list reports completion, without marking the phase itself complete for other actors.

An eligible actual successful skill check automatically marks its exact owned
Skill when native marking is enabled. Weapon checks use the exact linked skill ID;
a stale explicit link cannot fall back to a same-name skill. Legacy name-only
weapons require a unique matching name to resolve a score, but cannot automatically
mark that skill. Duplicate names and item ordering cannot replace the linked score. Blind rolls, failed checks, excluded or
already marked skills and manual Luck adjustments do not create a new mark. Manual
percentile entry follows the ordinary check route and eligibility rules. The native
GM manual-override exception is retained; all writes still require SDK Actor ownership.

The roll posts one Core chat card before attempting its mark. If that write fails,
the successful roll stays successful and reports a warning; it is never rerolled.
The sheet refreshes after an acknowledged mark. This is not an atomic roll-and-write
transaction, and concurrent clients retain the documented race limitation below.

### Rules and explicit limits

- Development follows community CoC7 9.2: d100 above skill or at least 95 improves;
  gain is 1d10, and crossing 90 grants 2d6 Sanity capped by maximum. The mark clears
  on success or failure. A stored experience bucket is required. Development uses
  public, GM-private or self visibility; blind development is rejected because the
  visible Actor mutation reveals its outcome. No separate unchecked Gain command.
- Daily Sanity limit is an insanity threshold, not a cap on further loss. Only
  actual lost Sanity increments daily loss. The configured daily threshold can
  mark indefinite insanity. A single loss of five or more directs the player to
  resolve the insanity check with the Keeper; it does not guess INT outcomes,
  bouts, duration, daily reset, optional Pulp reductions or talent interactions.
- Basic damage accepts the amount **after armor**. Half-maximum wound thresholds
  round upward. Existing major wounds count when reaching zero; a hit at least
  maximum HP is lethal. Optional Pulp wound rules are not selected implicitly.
- Condition controls edit stored condition flags. Native status-icon effects, their
  duration and automatic expiry remain managed in Foundry; these controls do not
  create or remove those effects.
- Luck edits clamp to 0–99, including direct API requests. Reads preserve stored
  source values; merely opening a sheet does not repair an existing over-limit value.
- Direct vital edits are manual corrections, not substitutes for Harm commands;
  they do not apply Sanity-loss or wound side effects.
- Stored derived values take precedence. Missing fallback arithmetic uses standard
  investigator assumptions, not unknown Pulp settings. Weapon checks/damage do not
  consume ammunition, automate target effects, armor or combat turns. Weapon Damage
  uses the normal stored band; impales/extreme-success damage remain native/manual.
- Optional Pulp/talent settings, fumble-push exceptions, flat modifiers and native
  active-effect skill overrides are not modeled. Source-derived adjustment totals
  do not establish full parity with native prepared effects.

### Keeper-controlled Luck recovery

The dashboard **GM Tools → Keeper tools** page offers **Recovery for: Everyone**
or a selected investigator, followed by open/close controls. Everyone requires no
Actor, so even an empty world can have a shared round ready. The investigator list
is paginated (50 names per page). Opening an individual round affects only that
investigator and their owners; it does not reset anyone else's progress. A new
round explicitly grants another attempt without reversing any previous Luck gain.
No review/reset workflow is exposed. The tool uses Core's page header, host
appearance and confirmation component; direct URLs do not grant Keeper authority.

Individual rounds override the shared round until the next Everyone operation.
Closing an individual round leaves it closed rather than reviving an older shared
opportunity. **Close all recovery** closes shared and individual opportunities.
Opening another round for Everyone replaces individual rounds with one fresh shared
opportunity. Each transition checks the displayed round revision and native context.

Native `CoC7.developmentRollForLuck` must be enabled. The separate **Luck recovery**
sheet tab contains only player steps, and appears only while an applicable round
is open, including for Keeper-owned sheets. Closing the round hides the tab and
unsubmitted dialog. Development Phase, skill marking and optional-rule switches
remain in Foundry; the public SDK exposes native settings as read-only.
Players roll d100 above current Luck, then roll 1d10 and automatically recover up
to 99. Both steps permit physical-roll entry. Failure also completes the attempt.
No skill star is required. All owners of an investigator share their one attempt.

The player endpoint requires Actor ownership. The Keeper endpoint checks `isGM`
before exposing the bounded ID/name list or accepting commands. Everyone operations
do not read an Actor; individual operations require an owned character. Custom
formulas block only that investigator's attempt or personal grant, not opening a
shared round for others.

`POST /api/modules/coc7/luck/recovery` accepts status/check/recover intents.
`POST /api/modules/coc7/luck/keeper` accepts Keeper-only status/open/close intents;
omitting `actorId` selects Everyone, providing it selects that investigator.
Reset is no longer accepted. Keeper mutations require the returned native context
revision and round revision. Player steps also check the attempt ID.

SDK DataStore retains the shared world round, the latest individual override per
Actor and the latest attempt per Actor. An override records the shared revision it
belongs to, so a single Everyone write retires old individual grants without a
multi-document update. Existing shared-round records remain valid. Earlier
experimental reset audit records remain untouched and inert; no new resets are
written. Instance/world/Actor IDs scope all records.

Pending intents precede dice and patches. One Actor patch writes Luck and
`flags.sheetdelver.coc7LuckRecovery`; a matching receipt confirms a lost
acknowledgement without another gain. Unknown outcomes cannot automatically reroll
or reapply the patch. An explicit new Keeper round supersedes the old opportunity;
stale player requests are rejected. Module investigator writes and round changes
share one process queue. This is not cross-instance locking or a transaction
against concurrent native edits.

One observer on the owned investigator sheet refreshes round status on entry/focus
and every 15 seconds, including while another sheet tab is selected. This discovers
opened rounds without exposing the player tab prematurely. It stops when the native
option is disabled, ownership is lost, the page is hidden or the sheet unmounts.
There is no second observer in the recovery panel. Shared roll/chat components retain visibility and animation;
blind recovery is unavailable because the resulting progress and Luck are visible.
Manual entries create no replacement dice. Chat failures cannot replay a gain.

Native `CoC7.pulpRuleDevelopmentRollLuck` must be explicitly false. Pulp recovery
(2d10+10 above current Luck, otherwise 1d10+5) and actor custom recovery formulas
remain unsupported and direct the user to Foundry. Missing settings fail closed.
The native defaults for both declarations are false at >=9.2. This uses existing
Core contracts and does not write or reinterpret native settings.

[ADR-0007](adr/0007-luck-recovery-rounds.md) records failure handling and operational
limits. Preserve module datastore in backups; do not delete it to grant another opportunity.
Use one active SheetDelver instance to manage recovery rounds for a given world.

## Scope and maintenance

Creation, opposed/combined rolls, chases, spell automation, Pulp/talent automation
and scene workflows remain deferred. Possession/spell names are display-only.
Investigator readiness is [ADR-0006](adr/0006-investigator-readiness.md); current recovery work is [ADR-0007](adr/0007-luck-recovery-rounds.md). Earlier
ADRs retain dated evidence rather than creating new scope.

Full CI validation runs source and contract checks, packaging and an isolated
browser fixture against the actual dossier/shared roll components. The fixture
uses synthetic data and intercepted requests; it connects to no Foundry service.
Playwright is test-only tooling installed outside application dependencies.
Validated release reuse remains governed by the shared artifact/reuse helpers.

See [contributing](CONTRIBUTING.md), [release procedure](RELEASING.md),
[readiness evidence](audits/2026-12-28-investigator-readiness.md) and Core's
[published module authoring guide](https://github.com/sheetdelver/sheetdelver/blob/v0.27.1/docs/MODULE_AUTHORING.md).
