import { find, type ViewerParts } from "../viewer.ts";
import { formatEastern, fromEastern, toEastern } from "./eastern-time.ts";
import { moonLitFraction, moonPhase, moonPhaseName, moonPosition, sunPosition, type SkyPosition } from "./sky-math.ts";
import { SkyPainter } from "./SkyPainter.ts";

const REFRESH_INTERVAL = 60 * 1000; // Once a minute, while showing the current time
const COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];

const CONTROLS = `
<div class="control">
  <label for="sky-day">Day of the year</label>
  <input id="sky-day" type="range" min="0" max="364" />
</div>
<div class="control">
  <label for="sky-time">Time of day</label>
  <input id="sky-time" type="range" min="0" max="1435" step="5" />
</div>
<button type="button" data-now>Show the sky right now</button>
<p class="viewer-readout" role="status"></p>`;

/** Describes where something is, such as "24° up in the south". */
function describePosition({ altitude, azimuth }: SkyPosition): string {
  if (altitude < 0) return "below the horizon";
  return `${Math.round(altitude)}° up in the ${COMPASS[Math.round(azimuth / 45) % 8]}`;
}

/**
 * The sky over Merrimack, now or at any other time this year.
 * @author Peter Hajj
 */
export class LiveSky {
  private readonly painter: SkyPainter;
  private readonly dayInput: HTMLInputElement;
  private readonly timeInput: HTMLInputElement;
  private readonly readout: HTMLElement;
  private date = new Date();
  private isLive = true; // False once the visitor picks a time

  /** @param parts - Where to put the picture and the controls */
  constructor({ stage, panel }: ViewerParts) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true"); // The readout says the same in words
    this.painter = new SkyPainter(canvas);
    stage.append(canvas);
    panel.innerHTML = CONTROLS;
    this.dayInput = find(panel, "#sky-day");
    this.timeInput = find(panel, "#sky-time");
    this.readout = find(panel, ".viewer-readout");

    this.dayInput.addEventListener("input", () => this.readSliders());
    this.timeInput.addEventListener("input", () => this.readSliders());
    find(panel, "[data-now]").addEventListener("click", () => this.showNow());
    new ResizeObserver(() => this.painter.draw(this.date)).observe(canvas);
    setInterval(() => this.isLive && !document.hidden && this.showNow(), REFRESH_INTERVAL);
    this.showNow();
  }

  /** Goes back to the current time and stays there. */
  private showNow(): void {
    this.isLive = true;
    this.date = new Date();
    const { year, dayIndex, minutes } = toEastern(this.date);
    const isLeapYear = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
    this.dayInput.max = isLeapYear ? "365" : "364"; // Counting from 0
    this.dayInput.value = String(dayIndex);
    this.timeInput.value = String(minutes);
    this.update();
  }

  /** Shows the time picked with the sliders, in the current year. */
  private readSliders(): void {
    this.isLive = false;
    const { year } = toEastern(new Date());
    this.date = fromEastern({ year, dayIndex: this.dayInput.valueAsNumber, minutes: this.timeInput.valueAsNumber });
    this.update();
  }

  private update(): void {
    this.painter.draw(this.date);
    const phase = moonPhase(this.date);
    const lit = Math.round(moonLitFraction(phase) * 100);
    const when = formatEastern(this.date);
    this.dayInput.setAttribute("aria-valuetext", when);
    this.timeInput.setAttribute("aria-valuetext", when);
    this.readout.innerHTML = `<strong>${when}${this.isLive ? " (now)" : ""}, Eastern time.</strong>
      The sun is ${describePosition(sunPosition(this.date))}.
      The moon (${moonPhaseName(phase)}, ${lit}% lit) is ${describePosition(moonPosition(this.date))}.`;
  }
}
