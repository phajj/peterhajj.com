import { Timeline } from "./Timeline.ts";

// The roles are already in the page. Without JavaScript or with reduced motion, they simply show.
const container = document.querySelector<HTMLElement>(".timeline-area");
const isMotionReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (container && !isMotionReduced) new Timeline(container);
