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
    model: "Character menu: skills, perks, quests and a journal. Move through menu categories with the arrow keys.",
    hints: [
      "↑↓ select menu category",
      "←→ move within lists",
      "Enter open / inspect",
      "Esc close panel, exit when closed",
    ],
    component: SkyrimGame,
  },
  {
    id: "minecraft",
    name: "Minecraft",
    inspiration: "Inspired by Minecraft",
    model: "Inventory exploration: projects as builds and crafted objects, skills in the hotbar, a crafting table that shows what each build is made of.",
    hints: [
      "Click a slot to inspect",
      "Tab switches inventory / crafting",
      "←→↑↓ move slot cursor",
      "Esc exit",
    ],
    component: MinecraftGame,
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk 2077",
    inspiration: "Inspired by Cyberpunk 2077",
    model: "A Night-City character screen: attributes, cyberware-inspired capabilities, completed gigs and street-cred milestones.",
    hints: ["←→ switch tabs", "↑↓ move in list", "Enter open gig", "Esc exit"],
    component: CyberpunkGame,
  },
  {
    id: "kingdom-come",
    name: "Kingdom Come",
    inspiration: "Inspired by Kingdom Come: Deliverance II",
    model: "A grounded medieval journal: skills learned through documented experience, projects as completed activities, education as a ledger.",
    hints: ["↑↓ choose entry", "←→ switch pages", "Enter read entry", "Esc exit"],
    component: KingdomComeGame,
  },
  {
    id: "halo",
    name: "Halo",
    inspiration: "Inspired by Halo: Combat Evolved",
    model: "Campaign navigation: projects as missions with briefing screens and mission reports, progress drawn only from recorded status.",
    hints: ["↑↓ select mission", "Enter briefing / report", "Backspace return", "Esc exit"],
    component: HaloGame,
  },
  {
    id: "counter-strike",
    name: "CS:GO",
    inspiration: "Inspired by Counter-Strike: Global Offensive",
    model: "A tactical loadout: skills as equipment slots, projects as operation records. No competitive statistics are fabricated.",
    hints: ["←→ switch panel", "↑↓ move list", "Enter inspect", "Esc exit"],
    component: CounterStrikeGame,
  },
  {
    id: "pokemon",
    name: "Pokémon PC",
    inspiration: "Inspired by the Pokémon PC Box system",
    model: "Storage boxes for every project and discipline — inspect entries, build a party of featured work.",
    hints: ["←→↑↓ move cursor", "A / Enter inspect", "P toggle party", "Esc exit"],
    component: PokemonGame,
  },
  {
    id: "god-of-war",
    name: "God of War",
    inspiration: "Inspired by God of War (Norse saga) — original design",
    model: "A Norse-flavoured journal: journeys, completed trials and a skill ledger, navigated like a travel record.",
    hints: ["↑↓ select", "←→ journeys / trials / skills", "Enter read", "Esc exit"],
    component: GodOfWarGame,
  },
  {
    id: "ratchet-clank",
    name: "Ratchet & Clank",
    inspiration: "Inspired by Ratchet & Clank 3",
    model: "A gadget vendor: skills as tools and gadgets, projects as completed missions, each tool lists the missions it was used in.",
    hints: ["←→ vendor / missions", "↑↓ select", "Enter inspect", "Esc exit"],
    component: RatchetClankGame,
  },
  {
    id: "budokai-tenkaichi",
    name: "Budokai Tenkaichi",
    inspiration: "Inspired by Dragon Ball Z: Budokai Tenkaichi 3",
    model: "A character-select roster: disciplines as selectable fighters with recorded stats, projects as battle records. No invented power levels.",
    hints: ["←→↑↓ pick fighter", "Enter select", "B battle records", "Esc exit"],
    component: BudokaiGame,
  },
  {
    id: "gta-v",
    name: "GTA V",
    inspiration: "Inspired by Grand Theft Auto V",
    model: "An open-world map of real places the work happened — switch between working modes, pick locations, open missions and activities.",
    hints: ["←→↑↓ move on map", "Enter open location", "C switch character", "Esc exit"],
    component: GtaGame,
  },
];

export const GAME_IDS = GAMES.map((g) => g.id);
