import type { ViewerParts } from "../viewer.ts";
import { VoicePath } from "./VoicePath.ts";

/** Starts the viewer. */
export function mount(parts: ViewerParts): void {
  new VoicePath(parts);
}
