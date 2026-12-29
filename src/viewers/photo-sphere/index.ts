import type { ViewerParts } from "../viewer.ts";
import { PhotoSphere } from "./PhotoSphere.ts";

/** Starts the viewer. */
export function mount(parts: ViewerParts): void {
  new PhotoSphere(parts);
}
