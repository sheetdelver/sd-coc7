# Handoff

Tracked repository handoff for the pre-release Call of Cthulhu 7th edition
module. Replace the current-task section when the owner selects the next task.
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
- No Chaosium or Paizo text was copied, and no Foundry system code was copied.
  SheetDelver is free, open-source (MIT), and never paid or commercial: a
  free, non-commercial, open-source fan project, unaffiliated with and not
  endorsed by Chaosium or Paizo. Chaosium fan-use sign-off is still pending
  with the owner. Paizo community use (2024-08-22) is non-commercial, with
  community-use attribution and limits on stored mechanics text.
- No pull request, release, tag, or settings change is authorized.
- Build-first ranking is closed in ADR-0001: build Call of Cthulhu 7e first.
  After the owner accepts Chaosium fan-use, the first playable slice is a
  read-only investigator of stored values plus one regular percentile check.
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

- Chaosium fan-use sign-off for this free, non-commercial module is still
  pending with the owner.
- Whether a usable first version should cover investigators only.
- Whether the owner will merge `cursor/coc7-scaffold-934f`.

## Permissions

- This handoff does not authorize a merge, a pull request, a force-push, a
  release, a tag, or a change to repository settings or visibility.
- Do not write to any repository other than `sheetdelver/sd-coc7`.
- Commits are authored and committed as
  `juvinious <581120+juvinious@users.noreply.github.com>` with trailer
  `Co-authored-by: Grok Bot <grok-bot@localhost>`.

## Local trial

From a SheetDelver Core checkout at 0.22.3 or newer, with a Foundry world that
has the Call of Cthulhu 7th edition system:

```sh
git fetch origin cursor/coc7-rules-coverage
git checkout cursor/coc7-rules-coverage
mkdir -p /path/to/sheetdelver/data/local/modules
ln -s "$(pwd)" /path/to/sheetdelver/data/local/modules/coc7
```

Start Core the usual way and open a character whose native system id is `CoC7`.
The dossier lists characteristics, skills, resources, weapons, and conditions.
Type a d100 in Grade a percentile. Check asks the host to roll `1d100`. An
owner can spend luck, apply Sanity loss, apply one hit of damage, and toggle
conditions. Opposed rolls, chases, spells, books, and creation stay marked as
placeholders.

## Next steps

1. The owner can try `cursor/coc7-rules-coverage` with the local trial above.
2. Chaosium fan-use sign-off is still pending. Do not add game text or a
   catalog entry before that decision.
3. Opposed rolls, combined rolls, chases, spells, books, and creation remain
   placeholders in [ADR-0002](docs/adr/0002-rules-coverage.md).
4. Do not merge or open a pull request unless the owner asks.
