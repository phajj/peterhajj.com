import { Stage3D } from "../Stage3D.ts";
import { find, prefersReducedMotion, type ViewerParts } from "../viewer.ts";
import { DriveModel } from "./DriveModel.ts";
import { FAILURE_RATES, SPIN_SPEEDS, type SpinSpeed } from "./failure-rates.ts";

const SLOWDOWN = 200; // A real drive turns about 100 times a second, too fast to see
const CHART_MAX = 5.1; // Percent a year. The highest range in the data ends at 5.04
const FIELD_OF_VIEW = 32;

const CONTROLS = `
<div class="control">
  <label for="drive-age">Age of the drive</label>
  <input id="drive-age" type="range" min="0" max="${FAILURE_RATES.length - 1}" value="0" />
</div>
<fieldset class="choices">
  <legend>Speed of the drive in the picture</legend>
  ${SPIN_SPEEDS.map((speed) => `<label><input type="radio" name="drive-speed" value="${speed}" ${speed === 7200 ? "checked" : ""} /> ${speed} RPM</label>`).join("")}
</fieldset>
<button type="button" data-spin></button>
<div class="viewer-readout" role="status"></div>
<p class="meta">The line on each bar is the 95% range. The picture spins ${SLOWDOWN} times slower than a real drive.</p>`;

/**
 * A spinning hard drive, with the failure rate for each spin speed at any age.
 * @author Peter Hajj
 */
export class SpinningDrive {
  private readonly stage3D: Stage3D;
  private readonly model = new DriveModel();
  private readonly ageInput: HTMLInputElement;
  private readonly spinButton: HTMLButtonElement;
  private readonly readout: HTMLElement;
  private speed: SpinSpeed = 7200;
  private isSpinning = !prefersReducedMotion();

  /** @param parts - Where to put the picture and the controls */
  constructor({ stage, panel }: ViewerParts) {
    this.stage3D = new Stage3D(stage, FIELD_OF_VIEW);
    this.stage3D.canvas.setAttribute("aria-hidden", "true"); // Decoration: the rates are in the text
    this.model.rotation.y = -Math.PI / 2; // Long side across the picture
    this.stage3D.scene.add(this.model);
    this.stage3D.camera.position.set(0, 9.5, 7);
    this.stage3D.camera.lookAt(0, 0, 0.1);

    panel.innerHTML = CONTROLS;
    this.ageInput = find(panel, "#drive-age");
    this.spinButton = find(panel, "[data-spin]");
    this.readout = find(panel, ".viewer-readout");
    this.ageInput.addEventListener("input", () => this.showRates());
    this.spinButton.addEventListener("click", () => this.setSpinning(!this.isSpinning));
    panel.querySelectorAll<HTMLInputElement>("[name=drive-speed]").forEach((input) => {
      input.addEventListener("change", () => (this.speed = Number(input.value) as SpinSpeed));
    });

    this.showRates();
    this.setSpinning(this.isSpinning);
  }

  private setSpinning(isSpinning: boolean): void {
    this.isSpinning = isSpinning;
    this.spinButton.textContent = isSpinning ? "Stop the drive" : "Spin the drive";
    this.stage3D.animate(isSpinning ? (seconds) => this.spin(seconds) : null);
  }

  private spin(seconds: number): void {
    const turnsPerSecond = this.speed / 60 / SLOWDOWN;
    this.model.spin(turnsPerSecond * 2 * Math.PI * seconds);
  }

  /** Shows the rates for the chosen age as bars with their numbers. */
  private showRates(): void {
    const { age, rates } = FAILURE_RATES[this.ageInput.valueAsNumber]!;
    this.ageInput.setAttribute("aria-valuetext", age);
    const percent = (value: number) => `${(value / CHART_MAX) * 100}%`;
    const rows = SPIN_SPEEDS.map((speed) => {
      const { rate, low, high } = rates[speed];
      return `<div class="rate">
        <span>${speed} RPM</span>
        <span class="rate-bar" aria-hidden="true">
          <span class="rate-fill" style="width: ${percent(rate)}"></span>
          <span class="rate-range" style="left: ${percent(low)}; width: ${percent(high - low)}"></span>
        </span>
        <span>${rate.toFixed(2)}% a year</span>
      </div>`;
    });
    this.readout.innerHTML = `<p><strong>${age}:</strong> share of drives that fail</p>${rows.join("")}`;
  }
}
