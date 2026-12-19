import type { ComponentType } from "react";
import type { GameId } from "../games/registry";

export type DeviceId = "desktop" | "psp" | "ps2" | "vita" | "xbox" | "nds";

export interface DeviceProps {
  /** Launch a game interface with a console-flavoured transition. */
  onLaunch: (id: GameId, flavor: string) => void;
  /** Jump to another selector console. */
  onDevice: (d: DeviceId) => void;
  /** Open the shared about drawer. */
  onAbout: () => void;
}

export interface DeviceMeta {
  id: DeviceId;
  /** Name shown in the dock and the device's own chrome. */
  name: string;
  /** One-line description of the metaphor. */
  kind: string;
  component: ComponentType<DeviceProps>;
}
