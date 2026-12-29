const DIGITS = "0123456789";

/**
 * A large year whose digits roll like an odometer.
 * @author Peter Hajj
 */
export class YearCounter {
  readonly element = document.createElement("div");
  private readonly reels: HTMLElement[] = [];

  constructor() {
    this.element.className = "timeline-year";
    this.element.setAttribute("aria-hidden", "true"); // Each role already has its dates
    const year = document.createElement("div");
    for (let i = 0; i < 4; i++) {
      const slot = document.createElement("span");
      const reel = document.createElement("span");
      reel.textContent = [...DIGITS].join("\n"); // One digit per line
      slot.append(reel);
      year.append(slot);
      this.reels.push(reel);
    }
    this.element.append(year);
  }

  /**
   * Rolls to a year.
   * @param year - Four digits, such as "2026"
   */
  show(year: string): void {
    this.reels.forEach((reel, index) => {
      reel.style.transform = `translateY(-${Number(year[index]) * DIGITS.length}%)`;
    });
  }
}
