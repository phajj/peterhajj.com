import type { ViewerParts } from "../viewer.ts";
import { SpinningDrive } from "./SpinningDrive.ts";

/** Starts the viewer. */
export function mount(parts: ViewerParts): void {
  new SpinningDrive(parts);
}
