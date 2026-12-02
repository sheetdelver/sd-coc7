# Handoff

Tracked repository handoff for the pre-release investigator module. Replace
the current-task section when the owner selects the next task.
Do not treat this file as a second copy of the decision record.

## Verified facts

- Repository: https://github.com/sheetdelver/sd-coc7
- The first remote commit is `a178a9e50e7fe0d220822329686265820ff650b5`
  (`Initial commit`, README stub only). It was already on `main` when this
  scaffold started. It was not rewritten.
- `main` is limited to `README.md`, `LICENSE`, `AGENTS.md`, `CLAUDE.md`,
  `CHANGELOG.md`, and `HANDOFF.md`.
- Rules coverage branch: `cursor/coc7-rules-coverage`, cut from scaffold
  `e9befdd9dbfe1a2d3598c477797a69ab2599b617`. `main` is still only the six
  agreement files.
- Layout patterns only, inspected read-only: `sd-shadowdark`, `sd-morkborg`,
  and `sd-dnd5e`. They are not a ranking. Core reference: `sheetdelver` at
  `v0.22.4` (`4589b831c66de36a69dbea5a0c128375edde5603`).
- Native reference inspected read-only: Miskatonic Investigative Society
  `CoC7-FoundryVTT` `develop` at
  `7db9a7ac839e55dc819f0f3c90ac7dc4ea2c8799`, system version 9.2, Foundry
  compatibility minimum 13 and verified 14. Nothing from that tree was copied.
- No copyrighted game text or Foundry system code was copied. This module
  works with the community CoC7 system for Foundry VTT. It is unofficial:
  unaffiliated with, not official for, and not endorsed by Chaosium.
  SheetDelver is free, open-source (MIT), and never paid or commercial: a
  free, non-commercial, open-source fan project. It avoids a fan-use sign-off
  by not using copyrighted material. Paizo community use (2024-08-22) is
  non-commercial, with community-use attribution and limits on stored mechanics
  text.
- Player data stays in the logged-in session. The module does not add a public
  store or a module-owned cache of user content.
- Skill value, fumble line, and halved damage bonus now follow the community
  system. The base string is not added to the adjustment buckets. A fumble
  starts at 96 when the difficulty's success line is below 50, otherwise at
  100. A halved damage bonus keeps the dice count and halves the face or the
  flat number.
- No pull request, release, tag, or settings change is authorized.
- Build-first ranking is closed in ADR-0001: build the investigator module
  first. The first playable slice is a read-only investigator of stored values
  plus one regular percentile check.
  Pathfinder 2e stays a non-playable scaffold. This is not a legal opinion.
- Checks against Core `v0.22.4` passed on this branch before its commit:
  `npm run test:release` (49 passed), `npm run module:check -- coc7`,
  `src/tests/prepared-actor.test.ts`, `src/tests/presentation.test.ts`, and
  `npm run module:package` for version 0.0.1. There is no separate module lint
  script. Passing checks are not native or operator acceptance.

## User report

The owner asked for an empty-repository bootstrap, then changed the plan: the
`main` tree may contain only the six files above, and the scaffold, audit, and
ADR belong on a branch. The owner confirmed the repository had been empty and
approved the initial `main` commit. A stub commit was already present, so the
six-file commit is a second commit on `main`, not a rewritten root commit.

## Unknowns

- Whether a usable first version should cover investigators only.
- Whether the owner will merge `cursor/coc7-rules-coverage`.

## Permissions

- This handoff does not authorize a merge, a pull request, a force-push, a
  release, a tag, or a change to repository settings or visibility.
- Do not write to any repository other than `sheetdelver/sd-coc7`.
- Commits are authored and committed as
  `juvinious <581120+juvinious@users.noreply.github.com>` with trailer
  `Co-authored-by: Grok Bot <grok-bot@localhost>`.

## Local trial

Core names a module from its folder. Local dev uses a real directory named
`coc7` under `data/local/modules`. A managed install uses `data/modules/coc7`.
Either name must match `info.json` `id`. A folder named `sd-coc7` produces:

`manifest-error: Manifest ID must match its module directory. Manifest ID "coc7" does not match directory "sd-coc7"`

That same mismatch is what the migration card calls "Source manifest identity
changed". "World: not identified" and "World unknown" on that card are the
empty world label while the check is blocked. They are not a separate cache.
Rename the folder to `coc7` and restart Core. No identity cache has to be
deleted. Do not point Core at this module with a symlink.

## Stylesheet

`module/ui.tsx` sets `stylesheet: 'assets/styles.css'`, the same field
`sd-dnd5e`, `sd-shadowdark`, and `sd-morkborg` use. There is no CSS import in
the sheet. Core's `getUIModule` (`src/modules/registry/core/client.ts`) strips
the `assets/` prefix and requests
`/api/modules/coc7/assets/styles.css?source=local`. The query only keeps the
browser from reusing another source's copy. `createModuleRouter` ignores it
and serves the enabled lifecycle source:

- local dev: `<DATA_DIR>/local/modules/coc7/assets/styles.css`
- packaged: `<DATA_DIR>/modules/coc7/assets/styles.css` after `module:package`
  copies `assets/` and writes `assets/coc7.tailwind.css` as `compiledStyles`

`resolveModuleDirectory` in `src/server/security/modulePath.ts` returns null
when that folder is a symlink whose real path leaves the modules root. The
asset route then answers 404 even though `assets/styles.css` exists. The asset
route always uses `<DATA_DIR>/local/modules`, from `getLocalModulesDataDir()`.
It does not follow `SHEET_DELVER_LOCAL_MODULES`, which the UI bundler does.
Those two paths have to be the same real directory. `feat/module-lifecycle-rework`
is not on the Core remote; `main` at `829b1c4` (v0.22.5) uses this same route.

Local dev checkout, as a real directory:

```sh
cd /home/juvinious/projects/sheet-delver
if [ -L data/local/modules/coc7 ]; then rm data/local/modules/coc7; fi
if [ ! -d data/local/modules/coc7 ]; then
  git clone --branch cursor/coc7-rules-coverage https://github.com/sheetdelver/sd-coc7 data/local/modules/coc7
else
  git -C data/local/modules/coc7 fetch origin cursor/coc7-rules-coverage
  git -C data/local/modules/coc7 checkout cursor/coc7-rules-coverage
  git -C data/local/modules/coc7 pull --ff-only origin cursor/coc7-rules-coverage
fi
test ! -L data/local/modules/coc7
test -f data/local/modules/coc7/assets/styles.css
```

Restart Core so the registry selects this local source. Then:

```sh
curl -fsS -o /dev/null -w '%{http_code}\n' 'http://localhost:8100/api/modules/coc7/assets/styles.css?source=local'
```

That prints `200`. The sheet root also carries `sdk-module--coc7`, because the
actor page scopes CSS with the adapter id `CoC7` and the rules are written for
the module id. Open a character whose native system id is `CoC7`.

Hit points and magic points follow the community system's
`prepareBaseData` in `coc7/models/actor/global-system.js`. An unset current
becomes the maximum only when the stored current and stored maximum were
already equal, including both empty. A blank current next to a stored
maximum stays blank.

The dossier lists characteristics, skills, resources, weapons, and conditions.
Type a d100 in Grade a percentile. Check asks the host to roll `1d100`. An
owner can spend luck, apply Sanity loss, apply one hit of damage, and toggle
conditions. Opposed rolls, chases, spells, books, and creation stay marked as
placeholders.

## Next steps

1. The owner can try `cursor/coc7-rules-coverage` with the local trial above.
2. Do not add copyrighted game text. The module avoids a fan-use sign-off by
   not using that material.
3. Opposed rolls, combined rolls, chases, spells, books, and creation remain
   placeholders in [ADR-0002](docs/adr/0002-rules-coverage.md).
4. Do not merge or open a pull request unless the owner asks.
5. The owner still needs to decide whether these leftover `coc7` names should
   change. They were left in place: repository `sheetdelver/sd-coc7`; module id
   `coc7`; native system id `CoC7`; branches `cursor/coc7-rules-coverage` and
   `cursor/coc7-scaffold-934f`; files `docs/coc7-foundry-data-model.md`,
   `docs/audits/2026-12-01-coc7-foundry.md`, `docs/adr/0001-coc7-scaffold.md`,
   and `.github/workflows/ci-coc7.yaml`; CSS scope `.sdk-module--coc7`; upstream
   URL `https://github.com/Miskatonic-Investigative-Society/CoC7-FoundryVTT`.
   The rules also match the community flag id `i.skill.cthulhu-mythos` when a
   player's own actor already has it. That flag is not bundled sample data.
