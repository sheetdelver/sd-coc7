# Releases

No release has been published. This repository is a pre-release. Version numbers
will follow published tags; unreleased notes stay in Unreleased until a release
is authorized.

## Unreleased

- Optional configured percentile dialog
- Paper-themed shared roll controls
- Core 0.24.0 → 0.25.0; UI API 3.6.0 → 3.8.0. Module API 1.8.0 and roll API 1.0.0 are unchanged.
  The configured roll form needs the published Core 0.25.0 types. Bonus and penalty dice are 0–2 and cancel one for one.
- Show stored credit-rating rows, mythos flags, recorded sanity-loss events, and a development check that succeeds only when the d100 is higher than the skill.
- Treat tens 0 plus units 0 as 100 before choosing the bonus or penalty result, and post that total. Bonus and penalty counts are radio choices. Hit points, Sanity, Luck, and magic points can be edited on the sheet.
- Post normal percentile checks through Core's actor roll again so 3D dice can animate `1d100`. Bonus and penalty checks attach the recorded tens and units dice. Typed results stay constants and do not throw dice.

- Adopt native system prerequisites
- Core 0.22.3 → 0.24.0; module API 1.7.0 → 1.8.0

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
- Use the SDK page header and group the dossier into Investigator, Skills, Combat, Gear, and Backstory.
- Use standard Tailwind utilities for the dossier panel, characteristic grid, and resource bars.
- Tint the dossier with paper, ink, and accent variables, and resolve the portrait through Core's image helper.
- Open characteristic, skill, Luck, Sanity, weapon, and damage rolls in the shared roll dialog. Advantage and disadvantage are one bonus or penalty tens die. Show money, carried names, weapon range, and skill improvement marks.
