# World Clock for Chrome

Manifest V3 extension: FT popup, toolbar badge, chrome.storage.sync config.

Defaults: **Bangalore** (Asia/Kolkata), **Dublin** (Europe/Dublin), and **New York** (America/New_York). Add, remove, reorder, or label zones in **Settings**. The picker lists common zones and other IANA zones provided by Chrome. Choose 12/24-hour time, optional seconds, and `theme: auto|light|dark`.

Click a clock row, or focus it with Tab and press Enter or Space, to copy its label, time, date, and UTC offset. In **Settings**, **Swap New York ↔ Toronto** appears only when either zone is configured. It preserves custom labels and keeps the badge on the swapped row if that row was selected.

The toolbar badge shows one selected zone (Dublin by default) in 24-hour time as four digits (`HHMM`). Hover over the toolbar icon to see the times for all configured zones.

Financial Times look: salmon #fff1e5, ink, claret and teal accents, serif, and a dark variant. Clocks use national colours where available, with per-zone overrides in **Settings**.

## Install / try
chrome://extensions > Developer mode > Load unpacked > this repo root. Tests: `node --test tests/clock.test.mjs`.

## Configure
See [docs/configure.md](docs/configure.md) and [wiki draft](docs/wiki/Configure.md).

## Publish
Chrome Web Store developer account ($5 one-off), zip folder, submit. Nothing published without Brian's approval.

## Licence

World Clock family: [VS Code](https://github.com/sumoward/world-clock-vscode) · [JetBrains](https://github.com/sumoward/world-clock-jetbrains) · [Herdr](https://github.com/sumoward/world-clock-herdr) · [Chrome](https://github.com/sumoward/world-clock-chrome) · [Omarchy](https://github.com/sumoward/omarchy-world-clock).
