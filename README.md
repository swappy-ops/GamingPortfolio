# Swappy — Gaming Portfolio

An interactive, gaming-inspired portfolio for **Swapnil S. Karki** ("Swappy").
Eleven game-inspired interfaces — each with its own interaction model — over
**one shared portfolio data model**.

**Source of truth:** [swappy-ops/FinalPortfolio](https://github.com/swappy-ops/FinalPortfolio) ·
[Live original](https://swappy-ops.github.io/FinalPortfolio/) ·
[Biodata](https://swappy-ops.github.io/FinalPortfolio/biodata)

## The idea

The games are not skins. Each interface interprets the same portfolio through
its own mechanics — a Skyrim character menu, a Minecraft inventory and
crafting table, a Cyberpunk gig list, a Kingdom Come journal, a Halo
campaign, a CS:GO loadout, a Pokémon PC box, a God of War travel journal, a
Ratchet & Clank gadget vendor, a Budokai Tenkaichi character-select roster
and a GTA V open-world map of real places. A project stays the same project
in every interface.

Nothing is invented. Facts, dates, skills and statuses come verbatim from the
archive copy in `src/data/archive/` (extracted from FinalPortfolio). Where
the archive is silent — skill levels, metrics, missing months — the
interfaces say so instead of guessing.

## The eleven interfaces

| # | Interface | Inspired by | Interaction model |
|---|-----------|-------------|-------------------|
| 1 | Skyrim | The Elder Scrolls V | Character menu: skills, attributes, inventory, quests (projects), journal (timeline) |
| 2 | Minecraft | Minecraft | Inventory slots, hotbar of skill groups, crafting table of recorded "ingredients" |
| 3 | Cyberpunk 2077 | Cyberpunk 2077 | Attributes, cyberware-style capability slots, gigs, street-cred milestones |
| 4 | Kingdom Come | Kingdom Come: Deliverance II | Grounded medieval journal: skills, activities, ledger, chronicle |
| 5 | Halo | Halo: Combat Evolved | Campaign missions with briefing screens and mission reports |
| 6 | CS:GO | Counter-Strike: Global Offensive | Loadout slots per skill group, operation records, honest scoreboard counts |
| 7 | Pokémon PC | Pokémon PC Box | Boxes per category, cursor inspection, a party of featured work |
| 8 | God of War | God of War (Norse) | Journeys → trials → ledger, original design |
| 9 | Ratchet & Clank | Ratchet & Clank 3 | Gadget vendor: skills as tools, cross-referenced with missions |
| 10 | Budokai Tenkaichi | DBZ: Budokai Tenkaichi 3 | Disciplines as selectable fighters, battle records, no invented power levels |
| 11 | GTA V | Grand Theft Auto V | World map of real locations, character switching, missions/activities |

## Navigation

Every interface supports **keyboard** (arrows, Enter, Esc — Esc closes a
detail panel first, then exits to the selector), **mouse** and **touch**.
Visible hints are shown in the footer bar of every interface. The landing
page is a selector with live previews of each interaction model.

## Architecture

```
src/
  data/
    archive/        # verbatim source-of-truth copy from FinalPortfolio
    portfolio.ts    # shared typed model derived from the archive (the only content source)
  components/       # GameShell, ProjectDetail, keyboard helpers
  selector/         # landing: game selector with live previews
  games/            # one module per interface + themes.css
  styles/global.css
```

Every game module consumes only `src/data/portfolio.ts`. No portfolio
content is duplicated inside game modules.

## Copyright

Original implementations inspired by the interaction patterns and atmosphere
of the named games. No proprietary artwork, logos, textures, renders,
screenshots, music or other assets from any game are used.

## Build

```bash
npm install
npm run dev      # http://localhost:5173/GamingPortfolio/
npm run build    # tsc -b && vite build → dist/
npm run preview  # serve dist/
```

Deployed to GitHub Pages via `.github/workflows/deploy.yml` (base path
`/GamingPortfolio/`).
