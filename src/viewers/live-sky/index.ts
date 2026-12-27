import type { ViewerParts } from "../viewer.ts";
import { LiveSky } from "./LiveSky.ts";

/** Starts the viewer. */
export function mount(parts: ViewerParts): void {
  new LiveSky(parts);
}
