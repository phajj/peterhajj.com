import type { ViewerParts } from "../viewer.ts";
import { PhotoSphere } from "./PhotoSphere.ts";

/** The address of every photo in src/images/360. Each one only downloads when its viewer starts. */
const PHOTO_URLS = import.meta.glob<string>("../../images/360/*.webp", { eager: true, query: "?url", import: "default" });

/**
 * Downloads a photo.
 * @param file - Its name in src/images/360
 * @returns The photo, ready to draw
 */
export async function loadPhoto(file: string): Promise<HTMLImageElement> {
  const url = PHOTO_URLS[`../../images/360/${file}`];
  if (!url) throw new Error(`There is no ${file} in src/images/360. Add it there as a WebP file.`);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch (error) {
    throw new Error(`Could not load the 360 photo from ${url}`, { cause: error });
  }
  return image;
}

/** Starts the viewer. */
export function mount(parts: ViewerParts): void {
  if (!parts.photo) throw new Error("The 360 viewer needs a photo. Add one to the viewer's photos in the project file.");
  new PhotoSphere(parts, parts.photo);
}
