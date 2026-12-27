import { PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from "three";

const MAX_PIXEL_RATIO = 2; // Sharper than 2x isn't visible, only slower
const MAX_FRAME_SECONDS = 0.1; // Keeps motion from jumping after the tab was hidden

/**
 * A Three.js scene that fills a viewer's stage.
 * It only draws when something changed, or while an animation is running and on screen.
 * @author Peter Hajj
 */
export class Stage3D {
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;
  readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private animation: ((seconds: number) => void) | null = null;
  private isOnScreen = true;
  private frame = 0;
  private lastTime = 0;

  /**
   * @param stage - The element to fill
   * @param fieldOfView - The camera's vertical view, in degrees
   */
  constructor(stage: HTMLElement, fieldOfView: number) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true }); // Throws when WebGL is off
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_PIXEL_RATIO));
    this.camera = new PerspectiveCamera(fieldOfView, 1, 0.1, 100);
    this.canvas = this.renderer.domElement;
    stage.append(this.canvas);

    new ResizeObserver(() => this.resize(stage)).observe(stage);
    new IntersectionObserver(([entry]) => {
      this.isOnScreen = entry?.isIntersecting ?? true;
      this.requestDraw();
    }).observe(stage);
    this.resize(stage);
  }

  /** Draws once, on the next frame. */
  requestDraw(): void {
    this.frame ||= requestAnimationFrame((time) => this.draw(time));
  }

  /**
   * Starts an animation, or stops it.
   * @param animation - Called before each frame with the seconds since the last one, or null to stop
   */
  animate(animation: ((seconds: number) => void) | null): void {
    this.animation = animation;
    this.lastTime = 0;
    this.requestDraw();
  }

  private draw(time: number): void {
    this.frame = 0;
    if (this.animation && this.isOnScreen) {
      const seconds = this.lastTime ? (time - this.lastTime) / 1000 : 0;
      this.animation(Math.min(seconds, MAX_FRAME_SECONDS));
      this.lastTime = time;
      this.requestDraw();
    }
    this.renderer.render(this.scene, this.camera);
  }

  private resize(stage: HTMLElement): void {
    const { clientWidth, clientHeight } = stage;
    if (!clientWidth || !clientHeight) return;
    this.renderer.setSize(clientWidth, clientHeight, false); // CSS sets the size on the page
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    this.requestDraw();
  }
}
