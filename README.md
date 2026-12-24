# World Clock for Chrome

![Mock preview — labelled mockup, not a screenshot](../docs/images/chrome-mock.png)

Manifest V3 extension: FT popup, toolbar badge, chrome.storage.sync config.

Defaults: **Bangalore** (Asia/Kolkata), **Dublin** (Europe/Dublin), **New York** (America/New_York; Toronto America/Toronto one-click swap). Fully configurable: add/remove/reorder zones, custom labels, 12/24-hour, seconds, `theme: auto|light|dark`.

Financial Times look: salmon #fff1e5, ink, claret day / teal night, serif; proper dark variant.

## Install / try
chrome://extensions > Developer mode > Load unpacked > chrome/. Tests: `node chrome/tests/clock.test.mjs`.

## Configure
See [../docs/configure.md](../docs/configure.md) and [wiki](../wiki/Configure.md).

## Publish
Chrome Web Store developer account ($5 one-off), zip folder, submit. Nothing published without Brian's approval.

## Licence
MIT — see [../LICENSE](../LICENSE). Part of [World Clock](../README.md).
