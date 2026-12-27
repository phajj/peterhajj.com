const WIDTH = 2048; // A flat 360 photo is always twice as wide as it is tall
const HEIGHT = 1024;
const LINE_EVERY = 15; // Degrees between grid lines
const DIRECTIONS = ["Front", "Right", "Back", "Left"];

/**
 * Draws a stand-in for a 360 photo: a grid that shows how the flat picture bends around you.
 * @returns The flat picture
 */
export function drawTestPhoto(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't draw on a canvas.");

  // Sky above the horizon, floor below it
  const background = context.createLinearGradient(0, 0, 0, HEIGHT);
  background.addColorStop(0, "#1b2450");
  background.addColorStop(0.5, "#4d6aa8");
  background.addColorStop(0.5, "#2b3350");
  background.addColorStop(1, "#151830");
  context.fillStyle = background;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  const perDegree = WIDTH / 360;
  for (let degrees = 0; degrees < 360; degrees += LINE_EVERY) {
    const isMain = degrees % 90 === 0;
    context.fillStyle = isMain ? "#f28c38" : "rgb(163 201 238 / 0.55)";
    context.fillRect(degrees * perDegree - (isMain ? 2 : 1), 0, isMain ? 4 : 2, HEIGHT);
    if (degrees >= 180) continue;
    const isHorizon = degrees === 90;
    context.fillStyle = isHorizon ? "#f28c38" : "rgb(163 201 238 / 0.55)";
    context.fillRect(0, degrees * perDegree - (isHorizon ? 2 : 1), WIDTH, isHorizon ? 4 : 2);
  }

  // Front is in the middle of the picture, and back is split across its two ends
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = '700 84px "Atkinson Hyperlegible Next", system-ui, sans-serif';
  DIRECTIONS.forEach((label, index) => {
    const x = (WIDTH / 2 + (index * WIDTH) / 4) % WIDTH;
    for (const offset of [0, WIDTH]) {
      context.fillStyle = "#151830";
      const width = context.measureText(label).width + 48;
      context.fillRect(x + offset - width / 2, HEIGHT / 2 - 62, width, 124);
      context.fillStyle = "#fff";
      context.fillText(label, x + offset, HEIGHT / 2 + 4);
    }
  });
  return canvas;
}
