# Releases

No release has been published. This repository is a pre-release. Version numbers
will follow published tags; unreleased notes stay in Unreleased until a release
is authorized.

## Unreleased

- Open the repository for an investigator module.
- Record that the module avoids a fan-use sign-off by not using copyrighted material.
- Add the experimental scaffold and placeholder sheet.
- Add investigator characteristics, skill totals, and percentile checks.
- Add derived resources, pushed rolls, luck, Sanity, weapons, and wounds.
- Match community-system skill totals, fumble lines, and halved damage bonuses.
- Restore the display title to Call of Cthulhu 7th Edition. The install folder must be named coc7.
- Scope the dossier stylesheet under `.sdk-module--coc7` on the sheet root, and fill an unset hit-point or magic-point current only when it already matched the stored maximum.
- Serve `assets/styles.css` from a real `data/local/modules/coc7` directory. A symlink outside that root makes Core's asset route return 404.
- Style the dossier with Tailwind utilities so local dev's module scan and the packaged stylesheet both include the layout.
