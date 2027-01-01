import type { ViewerName } from "../content/project";
import type { ViewerModule } from "./viewer";

const LOAD_DISTANCE = "300px"; // Start loading shortly before the viewer scrolls into view

/** Each viewer is its own download, so a page only loads the one it shows. */
const VIEWERS: Record<ViewerName, () => Promise<ViewerModule>> = {
  "photo-sphere": () => import("./photo-sphere/index.ts"),
  "voice-path": () => import("./voice-path/index.ts"),
};

/**
 * Swaps the drawing for the viewer, or puts it back if something fails.
 * @param section - The viewer's section on the page
 */
async function startViewer(section: HTMLElement): Promise<void> {
  const stage = section.querySelector<HTMLElement>(".viewer-stage");
  const panel = section.querySelector<HTMLElement>(".viewer-panel");
  if (!stage || !panel) return;

  const drawing = [...stage.childNodes];
  try {
    const viewer = await VIEWERS[section.dataset.viewer as ViewerName]();
    const { photo: file, place = "" } = section.dataset;
    const image = file ? await viewer.loadPhoto?.(file) : undefined;
    stage.replaceChildren();
    viewer.mount({ stage, panel, photo: image && { image, place } });
    panel.hidden = false;
    section.classList.add("is-live");
  } catch (error) {
    stage.replaceChildren(...drawing); // For example, when WebGL is turned off
    panel.replaceChildren();
    console.info("The interactive viewer could not start, so the page shows a drawing instead.", error);
  }
}

// Wait until the viewer is close to the screen, so the text always loads first
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      void startViewer(entry.target as HTMLElement);
    }
  },
  { rootMargin: LOAD_DISTANCE },
);
document.querySelectorAll<HTMLElement>("[data-viewer]").forEach((section) => observer.observe(section));
