# Install

## World Clock for JetBrains
JDK 21; `./gradlew buildPlugin test`. Install zip via Settings > Plugins > Install Plugin from Disk.

## World Clock for Chrome
`chrome://extensions` > Developer mode > Load unpacked > repo root. Tests: `node --test tests/clock.test.mjs`.

## World Clock for Omarchy
Copy to Omarchy plugins dir, enable `sumoward.world-clock`. Capture real `preview.png` on Omarchy before submission. Tests: `python3 -m unittest discover -s tests`.

## World Clock for Herdr / Pi Swarm
Copy `world-clock` to `~/.local/bin/` and paste `tmux.conf.snippet` into `~/.tmux.conf`. Tests: `python3 -m unittest discover -s tests`.

[Home](Home) · [Install](Install) · [Configure](Configure) · [Publish](Publish)
