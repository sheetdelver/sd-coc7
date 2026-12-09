# Handoff

Tracked repository handoff for the pre-release investigator module. Replace
the current-task section when the owner selects the next task.
Do not treat this file as a second copy of the decision record.

## Current pilot — December 8, 2026

Approved branch `feat/shared-roll-input-pilot`, isolated worktree
`/tmp/sd-coc7-shared-roll-pilot`, based on `20c0cac` from
`cursor/coc7-rules-coverage`. Owner's checkout remains unchanged. User approved
this branch and checkpoint commits, not push/merge/publication.
[ADR-0004](docs/adr/0004-shared-roll-input-pilot.md) owns the bounded SDK pilot.
Original rules audit remains the module audit; this is not expanded rules coverage.

Verified: module/source/release-tool tests, compliance, candidate archive and four
isolated browser cases pass against supporting Core ADR-0082. No native/operator
or installed archive acceptance. See ADR for behavior and evidence limits.
Runtime minima unchanged: Core0.24→0.24, moduleAPI1.8→1.8, UI3.6→3.6, roll1.0→1.0.
New optional type introduction SDK3.10/UI3.8 requires the supporting authoring SDK.
CI/release pins remain published Core0.24; switch to a published supporting Core
before integrating/releasing this pilot. No versions/tags changed. Core release
number is undecided and Core must publish first.

Updated README/AGENTS/architecture/CHANGELOG/handoff/ADR; RELEASING checked and
unchanged. CLAUDE delegates to AGENTS. Local Markdown targets/whitespace checked.
No public screenshot embeds changed; fixture captures are local evidence only.

## Historical rules/scaffold facts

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

## Current reconciliation

On December 3 the owner authorized local branch reconciliation after Core 0.24.0.
The local adoption commit 4e2be6b is combined with upstream ca99742 and b261672
on cursor/coc7-rules-coverage. The upstream dossier implementation is preserved;
compatibility assertions retain the new Core/API floors. This is not module
completion or permission to merge to main, publish, or retire the working branch.

## Permissions

- This handoff does not authorize a merge, a pull request, a force-push, a
  release, a tag, or a change to repository settings or visibility.
- Do not write to any repository other than `sheetdelver/sd-coc7`.
- Retain existing commit authorship and co-author trailers; reconciliation does
  not rewrite the user’s or another agent’s commits.

## Local trial — reconciled for Core 0.24.0

Core 0.24.0 is published. This branch requires Core >=0.24.0 and module API
>=1.8.0; UI >=3.6.0 and roll API >=1.0.0 are unchanged (ADR-0003).
Native matching is explicitly CoC7 >=9.2; the integration ID stays coc7.
Existing experimental rules and user configuration are preserved.

Core takes the integration ID from info.json, not the checkout directory name.
Keep development sources in the configured local/modules root and managed
installations in modules. Admin rescan refreshes discovery; Forget removes an
absent local record without deleting files or migration history. Enabling remains
an explicit Admin choice. The older mandatory rename/restart instructions are
superseded. Do not bypass asset path confinement with an external symlink.

## Dossier styling

The user's latest dossier changes use Tailwind utility classes in module TSX.
Local development scans those sources; packaging compiles the module stylesheet.
`module/ui.tsx` no longer declares `assets/styles.css`, and the presentation test
checks that omission. The older asset-route troubleshooting described the earlier
explicit stylesheet implementation, not the current dossier. Keep the real local
checkout and the `sdk-module--coc7` sheet scope. No CSS redesign or runtime behavior
change was added during contract reconciliation.

Hit points and magic points follow the community system's
`prepareBaseData` in `coc7/models/actor/global-system.js`. An unset current
becomes the maximum only when the stored current and stored maximum were
already equal, including both empty. A blank current next to a stored
maximum stays blank.

The sheet uses the SDK `PageHeader` for the dashboard link, then groups the
dossier into Investigator, Skills, Combat, Gear, and Backstory. Type a d100
on Combat. Check asks the host to roll `1d100`. An owner can spend luck,
apply Sanity loss, apply one hit of damage, and toggle conditions. Opposed
rolls, chases, spells, books, gear, and creation stay marked as placeholders.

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
