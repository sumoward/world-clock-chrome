# Install

# Install

## World Clock for JetBrains
JDK 21; `./gradlew buildPlugin test` (add wrapper once with `gradle wrapper`). Install zip via Settings > Plugins > Install Plugin from Disk.

## World Clock for Chrome
chrome://extensions > Developer mode > Load unpacked > chrome/. Tests: `node chrome/tests/clock.test.mjs`.

## World Clock for Omarchy
Copy to Omarchy plugins dir, enable sumoward.world-clock. Capture real preview.png on Dell. Tests: python3 -m unittest discover -s omarchy/tests.

## World Clock for Herdr / Pi Swarm
Copy world-clock to PATH, paste tmux.conf.snippet. Tests: python3 -m unittest discover -s herdr/tests.


[Home](Home) · [Install](Install) · [Configure](Configure) · [Publish](Publish)
