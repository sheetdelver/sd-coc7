# Player and Keeper guide

Use an enabled CoC7 integration with a running Foundry world. Your Foundry user
needs ownership of the investigator to change it. SheetDelver's separate Core
service account must be a full Gamemaster; it does not grant players GM authority.

## Investigator sheet

The Investigator, Skills, Combat, Gear and Backstory tabs show the investigator's
stored data. Routine edits update the displayed values without a saved toast on
every click. Errors and incomplete saves remain visible. Direct vital edits are
manual corrections; use the harm actions when Sanity-loss or wound consequences
should also apply.

Checks use the shared roll dialog. Choose Regular, Hard or Extreme difficulty,
bonus/penalty dice, visibility and generated or physical dice. The chat card grades
the same result used by the check. Blind results remain hidden from players.

Weapon checks use their linked skill. A missing or stale skill link needs correction
in Foundry. Damage uses the weapon's stored normal damage; targets, armor,
ammunition, impales and extreme-success damage remain native/manual workflows.
Gear and spell names do not imply inventory management or spell automation.

## Skill stars and development

Eligible successful skill checks star the exact skill when Foundry skill marking
is enabled. Manual star changes are locked by default; unlock them only to correct
a mark. Failed checks, blind checks and Luck adjustments do not create new stars.

The Keeper enables **Development Phase in Foundry**. SheetDelver then shows the
Development tab with eligible starred skills. Work through those skills there;
each action performs the improvement check, applies any gain and clears the mark.
An empty list means this investigator has no remaining eligible skills. It does
not close the world's Development Phase. The tab disappears when the phase closes.

If skill development succeeds but its separate mastery Sanity update fails, the
warning identifies what remains unconfirmed. The skill change already happened;
do not repeat it to recover the Sanity update. Check the current values with the Keeper.

## Optional Luck recovery

In Foundry's CoC7 optional rules, enable **Recoverable Luck points**. Standard
recovery is supported; Pulp recovery and custom investigator recovery formulas
remain in Foundry. Luck recovery is independent of Development Phase.

A Keeper opens dashboard **GM Tools → Keeper tools** in SheetDelver:

1. Choose **Everyone** or one investigator under **Recovery for**.
2. Open recovery. Each eligible investigator receives one attempt in that round,
   shared across all users who own that investigator.
3. Close recovery when finished. **Close all recovery** closes both shared and
   individual opportunities. Opening another round explicitly grants a new attempt.

An individual round leaves other investigators' progress alone. Closing it does
not reopen an older shared opportunity. Opening another Everyone round replaces
individual opportunities with the new shared round. New rounds never undo Luck
already recovered.

An investigator's **Luck recovery** tab appears only while an applicable round is
open. Roll d100; a result above current Luck offers a 1d10 recovery roll, capped
at 99 Luck. Both steps accept physical dice. A failed check also completes the
attempt. Closing and reopening a sheet does not grant another attempt.

If an interrupted write cannot be confirmed, check the actual Luck value with the
Keeper before granting another round. The application does not automatically reroll
or repeat an uncertain gain. Operators should retain module data in backups and
use one active SheetDelver instance to manage recovery for a world.

## Native Keeper controls

Development Phase, skill marking and optional-rule settings are changed in Foundry,
not on an investigator sheet or in SheetDelver's recovery tool. In the tested
Foundry 14.371 / CoC7 9.2 setup, the native tentacle toolbar needed a viewed scene
before its controls responded. Viewing a scene resolved that local case; this is
not a claim about all Foundry versions.

See [architecture](architecture.md) for exact rule, authorization and failure boundaries.
