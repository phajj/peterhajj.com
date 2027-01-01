import { BackSide, MathUtils, Mesh, MeshBasicMaterial, SphereGeometry, SRGBColorSpace, Texture, Vector3 } from "three";
import { Stage3D } from "../Stage3D.ts";
import { find, type LoadedPhoto, type ViewerParts } from "../viewer.ts";

const VIEW_MIN = 30; // Degrees of view when fully zoomed in
const VIEW_MAX = 90;
const VIEW_START = 70;
const PITCH_START = -10; // Degrees. Looks slightly down, at the town instead of the sky
const TURN_STEP = 10; // Degrees for each key press or button click
const ZOOM_STEP = 10;
const PITCH_LIMIT = 85; // Stops just short of straight up, where left and right would flip
const MAP_WIDTH = 720;
const OUTLINE_POINTS = 16; // Points along each edge of the view, since straight edges curve on the flat map

const CONTROLS = `
<div class="button-row">
  <button type="button" data-move="left">Turn left</button>
  <button type="button" data-move="right">Turn right</button>
  <button type="button" data-move="up">Look up</button>
  <button type="button" data-move="down">Look down</button>
  <button type="button" data-move="in">Zoom in</button>
  <button type="button" data-move="out">Zoom out</button>
</div>
<p class="viewer-readout" role="status"></p>
<figure class="flat-map">
  <canvas aria-hidden="true"></canvas>
  <figcaption>The flat picture behind the view. The outline marks the part you're looking at.</figcaption>
</figure>`;

type Move = "left" | "right" | "up" | "down" | "in" | "out";
const KEYS: Record<string, Move> = {
  ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", "+": "in", "=": "in", "-": "out",
};

/**
 * Lets the visitor look around from inside a 360 photo.
 * @author Peter Hajj
 */
export class PhotoSphere {
  private readonly stage3D: Stage3D;
  private readonly smallPhoto = document.createElement("canvas"); // Redrawn on every move, so it has to be small
  private readonly map: HTMLCanvasElement;
  private readonly readout: HTMLElement;
  private yaw = 0; // Degrees to the right of the middle of the photo
  private pitch = PITCH_START; // Degrees above the horizon

  /**
   * @param parts - Where to put the picture and the controls
   * @param photo - A flat 360 photo, twice as wide as it is tall, and where it was taken
   */
  constructor({ stage, panel }: ViewerParts, { image, place }: LoadedPhoto) {
    this.stage3D = new Stage3D(stage, VIEW_START);
    panel.innerHTML = CONTROLS;
    this.map = find(panel, "canvas");
    this.readout = find(panel, ".viewer-readout");
    this.addPhoto(image);
    this.shrinkPhoto(image);
    this.listenToButtons(panel);
    this.listenToKeys(place);
    this.listenToDragging();
    new ResizeObserver(() => this.update()).observe(stage);
    this.update();
  }

  /** Wraps the photo around the inside of a ball, with the camera at its center. */
  private addPhoto(photo: HTMLImageElement): void {
    const texture = new Texture(photo);
    texture.needsUpdate = true; // Sends the photo to the graphics card
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4; // Keeps lines sharp at an angle
    const ball = new Mesh(new SphereGeometry(10, 64, 32), new MeshBasicMaterial({ map: texture, side: BackSide }));
    ball.scale.x = -1; // Unflips the photo, which would be mirrored from the inside
    ball.rotation.y = MathUtils.degToRad(-90); // Puts the photo's middle straight ahead
    this.stage3D.scene.add(ball);
  }

  /** Makes the small copy that the flat map is drawn from. */
  private shrinkPhoto(photo: HTMLImageElement): void {
    this.smallPhoto.width = MAP_WIDTH;
    this.smallPhoto.height = MAP_WIDTH / 2;
    this.smallPhoto.getContext("2d")!.drawImage(photo, 0, 0, MAP_WIDTH, MAP_WIDTH / 2);
  }

  private listenToButtons(panel: HTMLElement): void {
    panel.querySelectorAll<HTMLButtonElement>("[data-move]").forEach((button) => {
      button.addEventListener("click", () => this.move(button.dataset.move as Move));
    });
  }

  private listenToKeys(place: string): void {
    const { canvas } = this.stage3D;
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "application"); // Tells screen readers to pass the arrow keys on
    canvas.setAttribute("aria-label", `360 photo of ${place}. Use the arrow keys to look around, and plus or minus to zoom.`);
    canvas.addEventListener("keydown", (event) => {
      const move = KEYS[event.key];
      if (!move || event.ctrlKey || event.metaKey || event.altKey) return; // Leave browser shortcuts alone
      event.preventDefault(); // The arrow keys would scroll the page too
      this.move(move);
    });
  }

  private listenToDragging(): void {
    const { canvas, camera } = this.stage3D;
    canvas.addEventListener("pointerdown", (event) => canvas.setPointerCapture(event.pointerId));
    canvas.addEventListener("pointermove", (event) => {
      if (!canvas.hasPointerCapture(event.pointerId)) return;
      const degreesPerPixel = camera.fov / canvas.clientHeight; // The photo follows the pointer
      this.turn(-event.movementX * degreesPerPixel, event.movementY * degreesPerPixel);
    });
  }

  private move(move: Move): void {
    if (move === "left") this.turn(-TURN_STEP, 0);
    if (move === "right") this.turn(TURN_STEP, 0);
    if (move === "up") this.turn(0, TURN_STEP);
    if (move === "down") this.turn(0, -TURN_STEP);
    if (move === "in") this.zoom(-ZOOM_STEP);
    if (move === "out") this.zoom(ZOOM_STEP);
  }

  private turn(right: number, up: number): void {
    this.yaw = MathUtils.euclideanModulo(this.yaw + right + 180, 360) - 180;
    this.pitch = MathUtils.clamp(this.pitch + up, -PITCH_LIMIT, PITCH_LIMIT);
    this.update();
  }

  private zoom(degrees: number): void {
    const { camera } = this.stage3D;
    camera.fov = MathUtils.clamp(camera.fov + degrees, VIEW_MIN, VIEW_MAX);
    camera.updateProjectionMatrix();
    this.update();
  }

  private update(): void {
    const { camera } = this.stage3D;
    camera.rotation.set(MathUtils.degToRad(this.pitch), MathUtils.degToRad(-this.yaw), 0, "YXZ");
    camera.updateMatrixWorld();
    this.stage3D.requestDraw();
    this.drawMap();
    this.readout.textContent = this.describeView();
  }

  /** Says where the visitor is looking, such as "Looking 30° right and level." */
  private describeView(): string {
    const yaw = Math.round(this.yaw);
    const pitch = Math.round(this.pitch);
    const sideways = yaw === 0 ? "straight ahead" : `${Math.abs(yaw)}° ${yaw > 0 ? "right" : "left"}`;
    const upDown = pitch === 0 ? "level" : `${Math.abs(pitch)}° ${pitch > 0 ? "up" : "down"}`;
    return `Looking ${sideways} and ${upDown}, with a ${Math.round(this.stage3D.camera.fov)}° view.`;
  }

  /** Outlines the current view on the flat photo. */
  private drawMap(): void {
    const { map } = this;
    map.width = MAP_WIDTH;
    map.height = MAP_WIDTH / 2;
    const context = map.getContext("2d")!;
    context.drawImage(this.smallPhoto, 0, 0);

    context.beginPath();
    let previousX: number | null = null;
    for (const [x, y] of this.outlineOnMap()) {
      const wrapsAround = previousX !== null && Math.abs(x - previousX) > map.width / 2;
      if (previousX === null || wrapsAround) context.moveTo(x, y); // Continue from the other end
      else context.lineTo(x, y);
      previousX = x;
    }
    context.lineWidth = 9;
    context.strokeStyle = "#151830"; // A dark edge keeps the outline visible on any photo
    context.stroke();
    context.lineWidth = 4;
    context.strokeStyle = "#fff2a0";
    context.stroke();
  }

  /** Follows the edge of the view, turning each point into a place on the flat photo. */
  private outlineOnMap(): [x: number, y: number][] {
    const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1], [-1, 1]] as const;
    const points: [number, number][] = [];
    for (let edge = 0; edge < 4; edge++) {
      const [fromX, fromY] = corners[edge]!;
      const [toX, toY] = corners[edge + 1]!;
      for (let step = 0; step <= OUTLINE_POINTS; step++) {
        const t = step / OUTLINE_POINTS;
        const direction = new Vector3(MathUtils.lerp(fromX, toX, t), MathUtils.lerp(fromY, toY, t), 0.5)
          .unproject(this.stage3D.camera)
          .normalize();
        const yaw = Math.atan2(direction.x, -direction.z);
        const pitch = Math.asin(direction.y);
        points.push([(yaw / (2 * Math.PI) + 0.5) * this.map.width, (0.5 - pitch / Math.PI) * this.map.height]);
      }
    }
    return points;
  }
}
