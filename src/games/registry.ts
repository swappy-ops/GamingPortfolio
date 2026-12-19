import type { ComponentType } from "react";
import { SkyrimGame } from "./skyrim/Skyrim";
import { MinecraftGame } from "./minecraft/Minecraft";
import { CyberpunkGame } from "./cyberpunk/Cyberpunk";
import { KingdomComeGame } from "./kingdom-come/KingdomCome";
import { HaloGame } from "./halo/Halo";
import { CounterStrikeGame } from "./counter-strike/CounterStrike";
import { PokemonGame } from "./pokemon/Pokemon";
import { GodOfWarGame } from "./god-of-war/GodOfWar";
import { RatchetClankGame } from "./ratchet-clank/RatchetClank";
import { BudokaiGame } from "./budokai-tenkaichi/Budokai";
import { GtaGame } from "./gta-v/Gta";

export type GameId =
  | "skyrim"
  | "minecraft"
  | "cyberpunk"
  | "kingdom-come"
  | "halo"
  | "counter-strike"
  | "pokemon"
  | "god-of-war"
  | "ratchet-clank"
  | "budokai-tenkaichi"
  | "gta-v";

export interface GameMeta {
  id: GameId;
  /** Menu label. */
  name: string;
  /** What inspired it (the game it is modelled on). */
  inspiration: string;
  /** How the visitor interacts with the portfolio here. */
  model: string;
  /** Visible instruction line inside the interface. */
  hints: string[];
  component: ComponentType<{ onExit: () => void }>;
}

export const GAMES: GameMeta[] = [
  {
    id: "skyrim",
    name: "Skyrim",
    inspiration: "Inspired by The Elder Scrolls V: Skyrim",
    model: "The movement menu: ridge skybox, compass ribbon and curved gauges; skills, powers, quests and a journal behind the tabs. Location-discovered toasts on every page.",
    hints: [
      "←→ switch menu",
      "↑↓ move in list",
      "E / Enter examine quest",
      "Esc SYSTEM → quit dialog",
    ],
    component: SkyrimGame,
  },
  {
    id: "minecraft",
    name: "Minecraft",
    inspiration: "Inspired by Minecraft",
    model: "Title screen loads a real world: hearts for the recorded works, a tool hotbar, inventory grid with tooltips and a crafting table where each project is the output of its documented ingredients.",
    hints: [
      "Enter loads the world",
      "E / Tab inventory",
      "C crafting table",
      "1-9 hotbar · Esc quits to title",
    ],
    component: MinecraftGame,
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk 2077",
    inspiration: "Inspired by Cyberpunk 2077",
    model: "The Night City pause menu: hex attribute diagram drawn from recorded counts, cyberware chips, gig list with live status, glitch type and a news ticker built from the timeline.",
    hints: ["←→ tabs", "↑↓ move in list", "Enter play gig braindance", "Esc exit"],
    component: CyberpunkGame,
  },
  {
    id: "kingdom-come",
    name: "Kingdom Come",
    inspiration: "Inspired by Kingdom Come: Deliverance II",
    model: "Kingdom Come's desk: ribbon compass, candle-lit parchment books that turn on the page, an alchemy bench of tinctures per skill group and save-slot chronicles.",
    hints: ["←→ turn book", "↑↓ move entry", "Enter read chronicle", "Esc exit"],
    component: KingdomComeGame,
  },
  {
    id: "halo",
    name: "Halo",
    inspiration: "Inspired by Halo: Combat Evolved",
    model: "Campaign select beneath the ring: motion tracker sweep, segmented shields over verified records, waypoint markers and a typed mission briefing for every project.",
    hints: ["↑↓ select mission", "Enter briefing / report", "Backspace return", "Esc exit"],
    component: HaloGame,
  },
  {
    id: "counter-strike",
    name: "CS:GO",
    inspiration: "Inspired by Counter-Strike: Global Offensive",
    model: "Round-live HUD: radar with sweep, killfeed of timeline events, CT/T score, HP/AP bars over real record counts, buy-menu loadout and the TAB scoreboard. No competitive statistics are fabricated.",
    hints: ["B buy loadout", "Tab scoreboard", "↑↓ move", "Enter inspect", "Esc exit"],
    component: CounterStrikeGame,
  },
  {
    id: "pokemon",
    name: "Pokémon PC",
    inspiration: "Inspired by the Pokémon PC Box system",
    model: "A full battle screen: wild PROJECTS appear with animated HP-integrity bars, a typewriter text box, a party of featured works, PC boxes by category and a bag of tool stacks.",
    hints: ["↑↓ menu, ←→ swap wild", "F fight · B bag · T team · S store", "Space advance text", "R run to selector"],
    component: PokemonGame,
  },
  {
    id: "god-of-war",
    name: "God of War",
    inspiration: "Inspired by God of War (Norse saga) · original design",
    model: "The Norse pause menu: drifting ash, rune tabs that stroke themselves open, a runic skill tree, a constellation map of realms and saga pages.",
    hints: ["←→ change page", "↑↓ contemplate", "Enter open", "Esc exit"],
    component: GodOfWarGame,
  },
  {
    id: "ratchet-clank",
    name: "Ratchet & Clank",
    inspiration: "Inspired by Ratchet & Clank 3",
    model: "The gadget vendor: bolt counter, springy chrome tool grid, honest stat bars and comic mission cards tagged by planet. Each debrief is an archive record.",
    hints: ["←→ vendor / missions", "↑↓ select", "Enter debrief", "Esc exit"],
    component: RatchetClankGame,
  },
  {
    id: "budokai-tenkaichi",
    name: "Budokai Tenkaichi",
    inspiration: "Inspired by Dragon Ball Z: Budokai Tenkaichi 3",
    model: "Character select: an aura-lit fighter carousel over a ki-burst arena, stats that are literally archive record counts, slam-in names and a battle-record reel.",
    hints: ["←→ cycle fighters", "Enter lock in", "B battle records", "Esc exit"],
    component: BudokaiGame,
  },
  {
    id: "gta-v",
    name: "GTA V",
    inspiration: "Inspired by Grand Theft Auto V",
    model: "The pause map: districts and roads of an original Los Santos-style coastline, blinking mission pins, radio-work ticker, heat stars and the character-switch wheel for the three working modes.",
    hints: ["↑↓ job list", "Enter start job", "C switch mode", "Esc leave pause"],
    component: GtaGame,
  },
];

export const GAME_IDS = GAMES.map((g) => g.id);
