import { LATITUDE, moonPhase, moonPosition, skyPosition, sunDeclination, sunPosition, solarTime, type SkyPosition } from "./sky-math.ts";

type Color = [red: number, green: number, blue: number];

// The simulation's sky colors, each reached at one sun altitude and blended in between
const SKY_COLORS: [altitude: number, color: Color][] = [
  [-10, [10, 10, 26]], // Night, a little lighter than the simulation's black
  [-5, [43, 29, 74]], // Deep purple twilight
  [0, [69, 87, 138]], // Dusky blue, sun on the horizon
  [12, [95, 168, 211]], // Day blue
];
const GLOW_COLORS: [altitude: number, color: Color][] = [
  [-2, [192, 96, 126]], // Pink
  [1, [216, 67, 47]], // Red
  [4, [242, 140, 56]], // Orange
];
const GROUND_NIGHT: Color = [27, 29, 56];
const GROUND_DAY: Color = [58, 84, 72];

// The picture is a panorama facing south, wide enough for a summer sunrise and sunset
const AZIMUTH_MIN = 45; // Northeast
const AZIMUTH_MAX = 315; // Northwest
const ALTITUDE_TOP = 84;
const HORIZON = 0.84; // How far down the picture the horizon is
const STAR_COUNT = 260;
const DIRECTIONS: [label: string, azimuth: number][] = [["East", 90], ["South", 180], ["West", 270]];

/** Blends from 0 to 1 between two values, slowing down at both ends. */
function smoothstep(from: number, to: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

const mix = (a: Color, b: Color, t: number): Color => [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * t) as Color;
const css = (color: Color, alpha = 1) => `rgb(${color.map(Math.round).join(" ")} / ${alpha})`;

/** Picks the color for a sun altitude from a list of altitudes and colors. */
function colorAt(stops: [number, Color][], altitude: number): Color {
  const above = stops.findIndex(([stop]) => altitude <= stop);
  if (above === 0) return stops[0]![1];
  if (above === -1) return stops.at(-1)![1];
  const [low, lowColor] = stops[above - 1]!;
  const [high, highColor] = stops[above]!;
  return mix(lowColor, highColor, smoothstep(low, high, altitude));
}

/**
 * Draws the sky over Merrimack onto a canvas.
 * @author Peter Hajj
 */
export class SkyPainter {
  private readonly context: CanvasRenderingContext2D;
  private readonly stars: { x: number; y: number; size: number }[] = [];
  private width = 0;
  private height = 0;

  /** @param canvas - The canvas to draw on */
  constructor(private readonly canvas: HTMLCanvasElement) {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser can't draw on a canvas.");
    this.context = context;
    this.placeStars();
  }

  /** Scatters the stars the same way every time. They are decoration, not a star map. */
  private placeStars(): void {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < STAR_COUNT; i++)
      this.stars.push({ x: random(), y: random() * HORIZON, size: 0.4 + random() * 1.1 });
  }

  /** Matches the canvas to its size on the page. */
  private resize(): void {
    const scale = Math.min(devicePixelRatio, 2); // Sharper than 2x isn't visible, only slower
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    this.canvas.width = this.width * scale;
    this.canvas.height = this.height * scale;
    this.context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  /** Turns a place in the sky into a point on the canvas. */
  private toPoint({ azimuth, altitude }: SkyPosition): { x: number; y: number } {
    const horizon = this.height * HORIZON;
    return {
      x: ((azimuth - AZIMUTH_MIN) / (AZIMUTH_MAX - AZIMUTH_MIN)) * this.width,
      y: horizon - (altitude / ALTITUDE_TOP) * horizon,
    };
  }

  /**
   * Draws the sky at one moment.
   * @param date - The moment to show
   */
  draw(date: Date): void {
    this.resize();
    const sun = sunPosition(date);
    const moon = moonPosition(date);
    this.drawBackground(sun);
    this.drawStars(sun);
    this.drawSunPath(date);
    this.drawSun(sun);
    this.drawMoon(moon, moonPhase(date), sun);
    this.drawGround(sun);
  }

  private drawBackground(sun: SkyPosition): void {
    const sky = colorAt(SKY_COLORS, sun.altitude);
    this.context.fillStyle = css(sky);
    this.context.fillRect(0, 0, this.width, this.height);

    // Around sunrise and sunset, the sky near the sun glows
    const strength = smoothstep(-8, -2, sun.altitude) * (1 - smoothstep(4, 15, sun.altitude));
    if (strength === 0) return;
    const { x } = this.toPoint(sun);
    const horizon = this.height * HORIZON;
    const glow = this.context.createRadialGradient(x, horizon, 0, x, horizon, this.width * 0.5);
    const color = colorAt(GLOW_COLORS, sun.altitude);
    glow.addColorStop(0, css(color, strength));
    glow.addColorStop(0.45, css(color, strength * 0.45));
    glow.addColorStop(1, css(color, 0));
    this.context.fillStyle = glow;
    this.context.fillRect(0, 0, this.width, this.height);
  }

  private drawStars(sun: SkyPosition): void {
    const brightness = 1 - smoothstep(-12, -4, sun.altitude);
    if (brightness === 0) return;
    this.context.fillStyle = `rgb(255 255 255 / ${0.75 * brightness})`;
    for (const { x, y, size } of this.stars) this.fillCircle(x * this.width, y * this.height, size);
  }

  /** A dotted line along the sun's path that day. */
  private drawSunPath(date: Date): void {
    const { dayOfYear, daysInYear } = solarTime(date);
    const declination = sunDeclination(dayOfYear, daysInYear);
    this.context.fillStyle = "rgb(255 255 255 / 0.4)";
    for (let hourAngle = -180; hourAngle < 180; hourAngle += 4) {
      const position = skyPosition(declination, hourAngle, LATITUDE);
      if (position.altitude < 0) continue;
      const { x, y } = this.toPoint(position);
      this.fillCircle(x, y, 1.2);
    }
  }

  private drawSun(sun: SkyPosition): void {
    const { x, y } = this.toPoint(sun);
    const radius = this.bodyRadius();
    const color = mix([255, 74, 26], [255, 242, 160], smoothstep(0, 20, sun.altitude)); // Red-orange when low
    const halo = this.context.createRadialGradient(x, y, radius, x, y, radius * 4);
    halo.addColorStop(0, css(color, 0.45));
    halo.addColorStop(1, css(color, 0));
    this.context.fillStyle = halo;
    this.fillCircle(x, y, radius * 4);
    this.context.fillStyle = css(color);
    this.fillCircle(x, y, radius);
  }

  /** The moon, with its lit side facing right while it grows and left while it shrinks. */
  private drawMoon(moon: SkyPosition, phase: number, sun: SkyPosition): void {
    const { context } = this;
    const { x, y } = this.toPoint(moon);
    const radius = this.bodyRadius();
    const daylight = smoothstep(-6, 8, sun.altitude);
    context.save();
    context.translate(x, y);
    if (phase > 0.5) context.scale(-1, 1);

    context.fillStyle = `rgb(200 204 212 / ${0.14 * (1 - daylight)})`; // The dark side, only just visible at night
    this.fillCircle(0, 0, radius);

    // The lit part is half a circle, plus or minus half an ellipse
    const curve = Math.cos(2 * Math.PI * phase);
    context.beginPath();
    context.arc(0, 0, radius, -Math.PI / 2, Math.PI / 2);
    context.ellipse(0, 0, Math.abs(curve) * radius, radius, 0, Math.PI / 2, -Math.PI / 2, curve > 0);
    context.fillStyle = `rgb(243 241 228 / ${1 - 0.45 * daylight})`;
    context.fill();
    context.restore();
  }

  private drawGround(sun: SkyPosition): void {
    const { context, width, height } = this;
    const horizon = height * HORIZON;
    context.beginPath();
    context.moveTo(0, height);
    for (let x = 0; x <= width; x += 4) {
      const t = x / width;
      context.lineTo(x, horizon - 4 - 5 * Math.sin(t * 9) - 3 * Math.sin(t * 23 + 1));
    }
    context.lineTo(width, height);
    context.fillStyle = css(mix(GROUND_NIGHT, GROUND_DAY, smoothstep(-6, 20, sun.altitude)));
    context.fill();

    context.fillStyle = "#fff";
    context.font = `600 ${Math.max(13, height * 0.032)}px "Atkinson Hyperlegible Next", system-ui, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    for (const [label, azimuth] of DIRECTIONS)
      context.fillText(label, this.toPoint({ azimuth, altitude: 0 }).x, (horizon + height) / 2 + 4);
  }

  /** The sun and moon are drawn far larger than life, so they're easy to see. */
  private bodyRadius(): number {
    return Math.max(11, this.height * 0.036);
  }

  private fillCircle(x: number, y: number, radius: number): void {
    this.context.beginPath();
    this.context.arc(x, y, radius, 0, 2 * Math.PI);
    this.context.fill();
  }
}
