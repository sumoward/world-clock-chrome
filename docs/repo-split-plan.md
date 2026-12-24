# Repo-split plan

Recommendation: **four repos** (marketplaces want one plugin per repo; Omarchy requires root manifest/preview), plus optional umbrella.

1. `sumoward/world-clock-jetbrains` — jetbrains/ contents at root
2. `sumoward/world-clock-chrome` — chrome/ at root
3. `sumoward/omarchy-world-clock` — omarchy/ at root (matches sumoward.world-clock id; alternative sumoward/world-clock-omarchy)
4. `sumoward/world-clock-herdr` — herdr/ at root
5. Optional `sumoward/world-clock` umbrella: root README, docs, wiki drafts, links, shared design tokens.

Each repo: README with screenshot, MIT, CoC, CONTRIBUTING, SECURITY, templates, wiki (Home/Install/Configure/Publish), Pages linking repo+wiki, topics, release v0.1.0.
Brian creates repos (GitHub App 403 on create); Muse pushes after. Do not push/publish without approval.
