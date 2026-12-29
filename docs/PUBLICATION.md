# First-publication checklist

Status checked **2026-12-29**: this repository is private, no releases exist, and
[PR #1](https://github.com/sheetdelver/sd-coc7/pull/1) is open against `main`.
Implementation commit `a5ed545` passed
[Validate Module](https://github.com/sheetdelver/sd-coc7/actions/runs/52451311871).
Documentation cleanup follows that checkpoint and needs validation on its final head.

This is a preparation checklist, not a record of publication. Version selection,
visibility, merging, catalog writes and release execution remain owner decisions.
Keep `experimental: true` for the initial investigator release. The supported scope
is in the [README](../README.md); remaining verification limits are in the
[readiness audit](audits/2026-12-28-investigator-readiness.md).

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
and stable release-history path will expose it. No tooling change or version choice
is made by this checklist.
