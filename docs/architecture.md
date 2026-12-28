# Investigator module architecture

The authoritative manifest is `info.json`: integration ID `coc7`, native system
`CoC7` ≥9.2, module version 0.0.1, experimental. Core ≥0.25.0 plus module API 1.9,
UI API 3.10 and roll API 1.0 requires published Core v0.27.0 or newer. CI pins
v0.27.0. SDK 3.12 is the authoring baseline. No new SDK capability is introduced here.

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

The sheet uses the returned grade. Its separate manual calculator owns a separate
result: changing target/difficulty retires it. Entering a new result after an
eligible failure permits grading a pushed result. This calculator is not a persisted
chat-roll audit or an automatic Keeper decision. Luck spending cannot apply to
Sanity, Luck, fumbles or pushed results. Damage rolls retain Core's actor endpoint.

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

The snapshot check is not a database compare-and-swap: simultaneous independent
clients can still race between final read and write. Core's caller/world gates
remain authoritative. Network loss after commit can leave acknowledgement uncertain;
refresh before another action. This module does not add a second lock/cache service.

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
- Direct vital edits are manual corrections, not substitutes for Harm commands;
  they do not apply Sanity-loss or wound side effects.
- Stored derived values take precedence. Missing fallback arithmetic uses standard
  investigator assumptions, not unknown Pulp settings. Weapon checks/damage do not
  consume ammunition, automate target effects, armor or combat turns.

## Scope and maintenance

Creation, opposed/combined rolls, chases, spell automation, Pulp/talent automation
and scene workflows remain deferred. Possession/spell names are display-only.
The active decision is [ADR-0006](adr/0006-investigator-readiness.md); earlier
ADRs retain dated evidence rather than creating new scope.

Full CI validation runs source and contract checks, packaging and an isolated
browser fixture against the actual dossier/shared roll components. The fixture
uses synthetic data and intercepted requests; it connects to no Foundry service.
Playwright is test-only tooling installed outside application dependencies.
Validated release reuse remains governed by the shared artifact/reuse helpers.

See [contributing](CONTRIBUTING.md), [release procedure](RELEASING.md),
[readiness evidence](audits/2026-12-28-investigator-readiness.md) and Core's
[published module authoring guide](https://github.com/sheetdelver/sheetdelver/blob/v0.27.0/docs/MODULE_AUTHORING.md).
