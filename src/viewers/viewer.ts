/** The two parts of the page that a viewer can fill. */
export interface ViewerParts {
  stage: HTMLElement; // The picture area
  panel: HTMLElement; // Controls and text below it
}

/** What every viewer's index.ts provides. */
export interface ViewerModule {
  /** Builds the viewer. If it throws, the page keeps its drawing. */
  mount(parts: ViewerParts): void;
}

/** True when the visitor asked their device for less motion. */
export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Finds an element that has to be there.
 * @param parent - Where to look
 * @param selector - CSS selector
 * @returns The element
 */
export function find<T extends HTMLElement>(parent: HTMLElement, selector: string): T {
  const element = parent.querySelector<T>(selector);
  if (!element) throw new Error(`The viewer is missing "${selector}" in its HTML.`);
  return element;
}
