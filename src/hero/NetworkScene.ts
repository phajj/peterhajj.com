import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DynamicDrawUsage, Group,
  LineBasicMaterial, LineSegments, Plane, Points, PointsMaterial, Raycaster, Vector2, Vector3,
} from "three";
import { Stage3D } from "../viewers/Stage3D.ts";
import { buildNetwork, hopsFrom, type Network, type Point } from "./network.ts";

const FIELD_OF_VIEW = 50; // Degrees
const CAMERA_DISTANCE = 15;
const SPACE: Point = [36, 16, 7]; // Wide enough for an ultrawide screen. Narrow screens see the middle
const NODE_COUNT = 230;
const LINKS_PER_NODE = 3;
const PACKET_COUNT = 26; // Small lights that always travel along the links

const DRIFT = 0.28; // How far nodes float around their place
const REACH = 4.4; // How far around the pointer nodes light up
const PUSH = 0.75; // How far the pointer pushes them away
const TILT = 0.13; // Radians the network leans toward the pointer
const EASE_TIME = 0.35; // Seconds the lean and light take to catch up

const HOP_TIME = 0.13; // Seconds for a signal to reach the next node
const SIGNAL_FADE = 0.75; // Seconds a node stays lit after a signal
const FIRST_SIGNAL_DELAY = 0.5; // Seconds, so the network is seen at rest first

const NODE_COLOR = new Color(0x5ea2ff);
const POINTER_COLOR = new Color(0x9fd0ff);
const SIGNAL_COLOR = new Color(0xffb52e); // The sun on the timeline
const LINK_BRIGHTNESS = 0.6; // Links are dimmer than nodes

/** A signal that spreads through the network, one hop at a time. */
interface Signal {
  startTime: number;
  hops: number[];
  lastHop: number;
}

/** A light on its way along one link. */
interface Packet {
  from: number;
  to: number;
  progress: number; // From 0 to 1
  speed: number; // Links per second
}

/** A soft round dot, since points are square by default. */
function dotTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d")!;
  const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgb(255 255 255)");
  glow.addColorStop(0.3, "rgb(255 255 255 / 0.9)");
  glow.addColorStop(0.5, "rgb(255 255 255 / 0.22)");
  glow.addColorStop(1, "rgb(255 255 255 / 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

/** Geometry whose positions and colors change on every frame. */
function changingGeometry(pointCount: number): BufferGeometry {
  const geometry = new BufferGeometry();
  for (const name of ["position", "color"])
    geometry.setAttribute(name, new BufferAttribute(new Float32Array(pointCount * 3), 3).setUsage(DynamicDrawUsage));
  return geometry;
}

/**
 * The network behind the greeting. Nodes light up around the pointer,
 * and a click sends a signal from the nearest one through every link.
 * @author Peter Hajj
 */
export class NetworkScene {
  private readonly stage3D: Stage3D;
  private readonly network: Network = buildNetwork(NODE_COUNT, SPACE, LINKS_PER_NODE);
  private readonly group = new Group();
  private readonly nodeGeometry = changingGeometry(NODE_COUNT);
  private readonly linkGeometry = changingGeometry(this.network.links.length * 2);
  private readonly packetGeometry = changingGeometry(PACKET_COUNT);
  private readonly current: Vector3[] = this.network.nodes.map((node) => new Vector3(...node));
  private readonly nodeColors: Color[] = this.network.nodes.map(() => new Color());
  private readonly packets: Packet[] = Array.from({ length: PACKET_COUNT }, () => this.newPacket());

  private readonly raycaster = new Raycaster();
  private readonly pointer = new Vector2(); // From -1 to 1 across the screen
  private readonly pointerInSpace = new Vector3();
  private pointerStrength = 0; // Fades in and out as the pointer enters and leaves
  private isPointerInside = false;
  private signals: Signal[] = [];
  private time = 0;

  /**
   * @param stage - The element to fill
   * @param area - The element that reacts to the pointer
   */
  constructor(stage: HTMLElement, area: HTMLElement) {
    this.stage3D = new Stage3D(stage, FIELD_OF_VIEW);
    this.stage3D.canvas.setAttribute("aria-hidden", "true"); // Decoration
    this.stage3D.camera.position.z = CAMERA_DISTANCE;
    this.addMeshes();
    this.listen(area);
    this.sendSignal(0, FIRST_SIGNAL_DELAY);
    this.update(0);
  }

  /**
   * Starts or stops all motion. While stopped, the network stays visible.
   * @param isMoving - True to move
   */
  setMoving(isMoving: boolean): void {
    this.stage3D.animate(isMoving ? (seconds) => this.update(seconds) : null);
  }

  private addMeshes(): void {
    const shared = { vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending };
    const dots = { ...shared, map: dotTexture() };
    const meshes = [
      new LineSegments(this.linkGeometry, new LineBasicMaterial(shared)),
      new Points(this.nodeGeometry, new PointsMaterial({ ...dots, size: 0.5 })),
      new Points(this.packetGeometry, new PointsMaterial({ ...dots, size: 0.42 })),
    ];
    for (const mesh of meshes) mesh.frustumCulled = false; // The points move, so its bounds would be wrong
    this.group.add(...meshes);
    this.stage3D.scene.add(this.group);
  }

  private listen(area: HTMLElement): void {
    const track = (event: MouseEvent) => {
      const box = area.getBoundingClientRect();
      this.pointer.set(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2,
      );
      this.isPointerInside = true;
    };
    area.addEventListener("pointermove", track);
    area.addEventListener("pointerleave", () => (this.isPointerInside = false));
    area.addEventListener("click", (event) => {
      if ((event.target as Element).closest("a, button")) return;
      track(event);
      this.locatePointer();
      this.sendSignal(this.nearestNode());
    });
  }

  /** Finds where the pointer is inside the network, on the plane through its middle. */
  private locatePointer(): void {
    this.raycaster.setFromCamera(this.pointer, this.stage3D.camera);
    this.raycaster.ray.intersectPlane(new Plane(new Vector3(0, 0, 1)), this.pointerInSpace);
    this.group.updateMatrixWorld();
    this.group.worldToLocal(this.pointerInSpace);
  }

  private nearestNode(): number {
    const gaps = this.current.map((node) => node.distanceToSquared(this.pointerInSpace));
    return gaps.indexOf(Math.min(...gaps));
  }

  private sendSignal(start: number, delay = 0): void {
    const hops = hopsFrom(this.network.neighbors, start);
    this.signals.push({ startTime: this.time + delay, hops, lastHop: Math.max(...hops) });
  }

  private newPacket(): Packet {
    const from = Math.floor(Math.random() * NODE_COUNT);
    return { from, to: this.randomNeighbor(from), progress: Math.random(), speed: 0.35 + Math.random() * 0.5 };
  }

  private randomNeighbor(node: number): number {
    const options = this.network.neighbors[node]!;
    return options[Math.floor(Math.random() * options.length)]!;
  }

  /** Moves everything forward. */
  private update(seconds: number): void {
    this.time += seconds;
    const ease = 1 - Math.exp(-seconds / EASE_TIME);
    this.pointerStrength += ((this.isPointerInside ? 1 : 0) - this.pointerStrength) * ease;

    // Lean toward the pointer, and sway a little without one
    const { x, y } = this.pointer;
    const targetTurn = x * TILT * this.pointerStrength + Math.sin(this.time * 0.13) * 0.06;
    const targetTilt = -y * TILT * this.pointerStrength + Math.cos(this.time * 0.17) * 0.03;
    this.group.rotation.y += (targetTurn - this.group.rotation.y) * ease;
    this.group.rotation.x += (targetTilt - this.group.rotation.x) * ease;

    this.locatePointer();
    this.signals = this.signals.filter((signal) => this.time < signal.startTime + signal.lastHop * HOP_TIME + SIGNAL_FADE);
    this.network.nodes.forEach((_, index) => this.updateNode(index));
    this.updateLinks();
    this.updatePackets(seconds);
  }

  private updateNode(index: number): void {
    const [x, y, z] = this.network.nodes[index]!;
    const node = this.current[index]!;
    // Each node floats in its own rhythm
    node.set(
      x + Math.sin(this.time * 0.5 + index * 1.7) * DRIFT,
      y + Math.cos(this.time * 0.43 + index * 2.3) * DRIFT,
      z + Math.sin(this.time * 0.37 + index * 0.9) * DRIFT,
    );

    const offsetX = node.x - this.pointerInSpace.x;
    const offsetY = node.y - this.pointerInSpace.y;
    const gap = Math.hypot(offsetX, offsetY);
    const closeness = Math.max(0, 1 - gap / REACH) * this.pointerStrength;
    if (gap > 0) {
      node.x += (offsetX / gap) * closeness * PUSH;
      node.y += (offsetY / gap) * closeness * PUSH;
    }

    const color = this.nodeColors[index]!.copy(NODE_COLOR).multiplyScalar(0.55);
    color.lerp(POINTER_COLOR, closeness).lerp(SIGNAL_COLOR, this.signalAt(index));
    this.nodeGeometry.getAttribute("position").setXYZ(index, node.x, node.y, node.z);
    this.nodeGeometry.getAttribute("color").setXYZ(index, color.r, color.g, color.b);
    if (index === NODE_COUNT - 1) this.markChanged(this.nodeGeometry);
  }

  /** How strongly signals light up a node right now, from 0 to 1. */
  private signalAt(index: number): number {
    let strength = 0;
    for (const { startTime, hops } of this.signals) {
      const age = this.time - startTime - hops[index]! * HOP_TIME;
      if (age >= 0) strength = Math.max(strength, 1 - age / SIGNAL_FADE);
    }
    return Math.max(0, strength);
  }

  /** Links take the light of the nodes at their ends. */
  private updateLinks(): void {
    const positions = this.linkGeometry.getAttribute("position");
    const colors = this.linkGeometry.getAttribute("color");
    const color = new Color();
    this.network.links.flat().forEach((node, index) => {
      const { x, y, z } = this.current[node]!;
      color.copy(this.nodeColors[node]!).multiplyScalar(LINK_BRIGHTNESS);
      positions.setXYZ(index, x, y, z);
      colors.setXYZ(index, color.r, color.g, color.b);
    });
    this.markChanged(this.linkGeometry);
  }

  private updatePackets(seconds: number): void {
    const place = new Vector3();
    this.packets.forEach((packet, index) => {
      packet.progress += packet.speed * seconds;
      if (packet.progress >= 1) {
        packet.from = packet.to;
        packet.to = this.randomNeighbor(packet.from);
        packet.progress = 0;
      }
      place.lerpVectors(this.current[packet.from]!, this.current[packet.to]!, packet.progress);
      this.packetGeometry.getAttribute("position").setXYZ(index, place.x, place.y, place.z);
      this.packetGeometry.getAttribute("color").setXYZ(index, 0.75, 0.88, 1);
    });
    this.markChanged(this.packetGeometry);
  }

  private markChanged(geometry: BufferGeometry): void {
    geometry.getAttribute("position").needsUpdate = true;
    geometry.getAttribute("color").needsUpdate = true;
  }
}
