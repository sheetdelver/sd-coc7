# First-publication checklist

## Publication progress — December 29, 2026

[PR #1](https://github.com/sheetdelver/sd-coc7/pull/1) was squash-merged as
`b9a28be`. Its final head `868632b` passed
[Validate Module](https://github.com/sheetdelver/sd-coc7/actions/runs/52549351494).
Both `cursor/coc7-rules-coverage` and the incorporated
`feat/shared-roll-input-pilot` branch were removed locally and remotely. The
repository is now public and anonymous source access was verified. Historical
tracked paths and common credential patterns were reviewed before visibility changed.

The owner authorized release and catalog publication. **0.1.1** is the selected
first experimental investigator release. The immutable `v0.1.0` tag failed source
validation because a presentation test hardcoded scaffold version 0.0.1; it was
not published. The test now compares against `info.json`, and TypeScript/all eight
source suites pass. Tag validation/publication and catalog activation are pending. The helper owns the version update. No new native tests
are implied by publication. See the [readiness audit](audits/2026-12-28-investigator-readiness.md).

The checklist below records the process used for this first publication. A catalog
entry must not become active before its release assets are available.

## Sequence

1. Review the documentation changes and commit/push them to PR #1. Require passing
   checks on that exact head. Before changing visibility, review the repository
   history and published-facing files for private configuration or unintended content;
   this documentation pass is not a complete repository-history disclosure audit.
2. Make `sheetdelver/sd-coc7` public when approved. Verify unauthenticated repository
   access. Public visibility alone does not create an installable package.
3. Prepare the official catalog entry below in the catalog's owning repository.
   It can be reviewed before release; publish it after its manifest and archive
   are anonymously downloadable. The official catalog currently has no CoC7 entry.
4. Squash-merge PR #1 after checks pass, delete its source branch, verify the merge
   and branch removal, and update local `main`. Verify main CI. The manual release
   workflow must be present on the default branch before publication.
5. Select the first release version and move Unreleased notes to its numbered
   changelog section. Follow [RELEASING.md](RELEASING.md): dry-run first, then the
   authorized helper run. Let the helper update `info.json`; do not pre-bump it.
6. Wait for exact-tag validation and confirm publication separately. Verify the
   manifest, archive, checksum and release-history assets without authentication.
   Then publish the catalog entry and verify managed installation in an isolated
   instance, including explicit enablement and native CoC7 matching.
7. Update README release/install status, this checklist and the handoff with the
   published tag and catalog evidence. Preserve the documented untested boundaries.

## Prepared catalog entry

Core's official catalog is
[`https://sheetdelver.com/module-catalog/catalog.json`](https://sheetdelver.com/module-catalog/catalog.json).
Add this under its `modules` map; do not replace the full catalog:

```json
"coc7": {
  "moduleId": "coc7",
  "title": "Call of Cthulhu 7th Edition",
  "repository": "https://github.com/sheetdelver/sd-coc7",
  "manifest": "https://github.com/sheetdelver/sd-coc7/releases/latest/download/sheet-delver-manifest.json",
  "description": "Experimental CoC7 investigator support for SheetDelver",
  "tags": ["coc7", "experimental"]
}
```

The catalog is separate from this module's runtime `info.json` and the generated
release manifest. Neither a repository URL nor raw `info.json` replaces a packaged
release manifest. Do not invent an archive checksum or publish a working-install
claim before those assets exist.

## Preliminary versus GitHub prerelease

The current helper publishes a normal GitHub Release; it does not request GitHub's
prerelease flag. An early experimental module can use that existing workflow and
the catalog's `releases/latest` URL. If the owner instead wants a GitHub prerelease,
plan the publisher/catalog behavior first: do not assume the current latest-release
and stable release-history path will expose it. The selected 0.1.1 release uses the existing normal-release path; experimental
status remains in the module manifest.
