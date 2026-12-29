import { find, type ViewerParts } from "../viewer.ts";
import { followCommand, WAKE_WORD, type Step } from "./command.ts";

const COMMANDS = ["play night drive", "pause", "play something else"];

const CONTROLS = `
<fieldset class="choices">
  <legend>What you say</legend>
  ${COMMANDS.map((command, index) => `<label><input type="radio" name="voice-command" value="${command}" ${index === 0 ? "checked" : ""} /> "${WAKE_WORD}, ${command}"</label>`).join("")}
</fieldset>
<div class="button-row">
  <button type="button" data-back>Back</button>
  <button type="button" data-next>Next step</button>
</div>`;

/**
 * Follows a voice command through the music player, one step at a time.
 * It never uses the microphone.
 * @author Peter Hajj
 */
export class VoicePath {
  private readonly list = document.createElement("ol");
  private readonly detail = document.createElement("div");
  private readonly backButton: HTMLButtonElement;
  private readonly nextButton: HTMLButtonElement;
  private steps: Step[] = followCommand(COMMANDS[0]!);
  private current = 0;

  /** @param parts - Where to put the steps and the controls */
  constructor({ stage, panel }: ViewerParts) {
    this.list.className = "path-steps";
    this.detail.className = "path-detail";
    this.detail.setAttribute("role", "status");
    stage.classList.add("path-stage");
    stage.append(this.list, this.detail);

    panel.innerHTML = CONTROLS;
    this.backButton = find(panel, "[data-back]");
    this.nextButton = find(panel, "[data-next]");
    this.backButton.addEventListener("click", () => this.goTo(this.current - 1));
    this.nextButton.addEventListener("click", () => this.goTo((this.current + 1) % this.steps.length));
    panel.querySelectorAll<HTMLInputElement>("[name=voice-command]").forEach((input) => {
      input.addEventListener("change", () => this.choose(input.value));
    });
    this.addSteps();
    this.goTo(0);
  }

  /** Starts over with another command. */
  private choose(command: string): void {
    this.steps = followCommand(command);
    this.goTo(0);
  }

  /** Adds a button for each step, so visitors can also jump straight to one. */
  private addSteps(): void {
    this.steps.forEach((step, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = step.title;
      button.addEventListener("click", () => this.goTo(index));
      item.append(button);
      this.list.append(item);
    });
  }

  private goTo(index: number): void {
    this.current = index;
    const step = this.steps[index]!;
    this.list.querySelectorAll("button").forEach((button, position) => {
      button.classList.toggle("is-done", position < index);
      if (position === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    this.detail.innerHTML = `<p class="path-place">${step.place} · ${step.isMine ? "my part" : "teammates' part"}</p>
      <p class="path-data">${step.data}</p>
      <p>${step.text}</p>`;
    this.backButton.disabled = index === 0;
    this.nextButton.textContent = index === this.steps.length - 1 ? "Start over" : "Next step";
  }
}
