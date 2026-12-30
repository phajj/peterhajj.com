import { YearCounter } from "./YearCounter.ts";

const SUN_HEIGHT = 0.5; // How far down the screen the sun stays, as a share of the screen's height
const CATCH_UP_TIME = 90; // Milliseconds. Higher makes the sun trail further behind the scrolling
const CLOSE_ENOUGH = 0.5; // Pixels from its target where the sun stops moving
const MAX_FRAME_TIME = 50; // Milliseconds, so the sun doesn't jump after a pause
// Entries show once they are a little way onto the screen.
// The large top margin counts everything above the screen too, after a jump down the page.
const REVEAL_MARGIN = "100000px 0px -12% 0px";

/**
 * Turns the list of roles into a trip back in time.
 * A sun follows the scrolling down the line, while a counter shows the year.
 * @author Peter Hajj
 */
export class Timeline {
  private readonly entries: HTMLElement[];
  private readonly counter = new YearCounter();
  private dotPositions: number[] = []; // Pixels from the top of the container
  private sunPosition: number | null = null; // Null until the first frame
  private activeIndex = -1;
  private frame = 0;
  private lastTime = 0;

  /** @param container - The element around the list of roles */
  constructor(private readonly container: HTMLElement) {
    this.entries = [...container.querySelectorAll<HTMLElement>(".timeline > li")];
    if (this.entries.length === 0) return;
    this.addScenery();
    container.classList.add("is-live");
    this.revealOnScroll();

    addEventListener("scroll", () => this.requestFrame(), { passive: true });
    addEventListener("resize", () => this.requestFrame());
    // Text can wrap differently once the font has loaded or the window changes
    new ResizeObserver(() => this.measure()).observe(container);
  }

  /** Adds the trail, the sun and the year. They are decoration, so screen readers skip them. */
  private addScenery(): void {
    const trail = document.createElement("div");
    trail.className = "timeline-trail";
    const sun = document.createElement("div");
    sun.className = "timeline-sun";
    for (const element of [trail, sun]) element.setAttribute("aria-hidden", "true");
    this.container.prepend(trail);
    this.container.append(this.counter.element, sun); // The glow falls over the year
  }

  /** Lets each entry swing in when it comes onto the screen. */
  private revealOnScroll(): void {
    const observer = new IntersectionObserver(
      (changes) => {
        for (const { target, isIntersecting } of changes) {
          if (!isIntersecting) continue;
          target.classList.remove("is-waiting");
          observer.unobserve(target);
        }
      },
      { rootMargin: REVEAL_MARGIN },
    );

    for (const entry of this.entries) {
      const isBelowScreen = entry.getBoundingClientRect().top > innerHeight;
      if (!isBelowScreen) continue; // Never hide something the visitor can already see
      entry.classList.add("is-waiting");
      observer.observe(entry);
    }
  }

  /** Finds where each role's dot is. */
  private measure(): void {
    const dates = this.container.querySelector(".role-dates");
    if (!dates) return;
    const dotOffset = parseFloat(getComputedStyle(dates).fontSize) * 0.8; // The middle of the dates, as in the CSS
    this.dotPositions = this.entries.map((entry) => entry.offsetTop + dotOffset);
    this.container.style.setProperty("--line-top", `${this.dotPositions[0]}px`);
    this.container.style.setProperty("--line-length", `${this.lineLength()}px`);
    this.requestFrame();
  }

  private lineLength(): number {
    return this.dotPositions.at(-1)! - this.dotPositions[0]!;
  }

  private requestFrame(): void {
    this.frame ||= requestAnimationFrame((time) => this.moveSun(time));
  }

  /** Moves the sun part of the way to its target, and keeps going until it arrives. */
  private moveSun(time: number): void {
    this.frame = 0;
    if (this.dotPositions.length === 0) return;
    const start = this.dotPositions[0]!;
    const end = this.dotPositions.at(-1)!;
    const middleOfScreen = innerHeight * SUN_HEIGHT - this.container.getBoundingClientRect().top;
    const target = Math.min(end, Math.max(start, middleOfScreen));

    const elapsed = Math.min(time - this.lastTime, MAX_FRAME_TIME);
    this.lastTime = time;
    const current = this.sunPosition ?? target;
    const next = current + (target - current) * (1 - Math.exp(-elapsed / CATCH_UP_TIME));
    const isThere = Math.abs(target - next) < CLOSE_ENOUGH;
    this.sunPosition = isThere ? target : next;

    this.container.style.setProperty("--travelled", String((this.sunPosition - start) / (end - start || 1)));
    const reached = this.dotPositions.filter((dot) => dot <= this.sunPosition! + 1); // 1 allows for rounding
    this.activate(reached.length - 1);
    if (!isThere) this.requestFrame();
  }

  /** Highlights the role the sun has reached, and turns the counter to its year. */
  private activate(index: number): void {
    if (index === this.activeIndex) return;
    this.activeIndex = index;
    this.entries.forEach((entry, position) => {
      entry.classList.toggle("is-reached", position <= index);
      entry.classList.toggle("is-active", position === index);
    });
    const start = this.entries[index]?.querySelector("time")?.dateTime; // Such as "2026-08"
    if (start) this.counter.show(start.slice(0, 4));
  }
}
