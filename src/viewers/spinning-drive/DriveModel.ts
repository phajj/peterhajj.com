import { CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshStandardMaterial, Shape } from "three";

const CASE_WIDTH = 5;
const CASE_LENGTH = 7;
const CASE_HEIGHT = 0.5;
const PLATTER_RADIUS = 2.25;
const PLATTER_Z = -0.95; // The platters sit toward one end of the case
const ARM_X = 1.75; // Where the arm turns
const ARM_Z = 2.35;
const ARM_LENGTH = 3.05;
const ARM_ANGLE = 2.13; // Radians, reaches over the platter
const SCREW_COUNT = 6;

const METAL = new MeshStandardMaterial({ color: 0xc3ccdf, metalness: 0.55, roughness: 0.28 });
const DARK = new MeshStandardMaterial({ color: 0x343a56, metalness: 0.3, roughness: 0.6 });
const HUB = new MeshStandardMaterial({ color: 0x45578a, metalness: 0.4, roughness: 0.4 });
const ORANGE = new MeshStandardMaterial({ color: 0xf28c38, metalness: 0.1, roughness: 0.5 });

/** A flat disc lying on its side. */
function disc(radius: number, height: number, material: MeshStandardMaterial, y: number): Mesh {
  const mesh = new Mesh(new CylinderGeometry(radius, radius, height, 96), material);
  mesh.position.y = y;
  return mesh;
}

/** A rounded rectangle centered on 0. */
function roundedRectangle(width: number, length: number, corner: number): Shape {
  const x = width / 2;
  const y = length / 2;
  return new Shape()
    .moveTo(-x + corner, -y)
    .lineTo(x - corner, -y).quadraticCurveTo(x, -y, x, -y + corner)
    .lineTo(x, y - corner).quadraticCurveTo(x, y, x - corner, y)
    .lineTo(-x + corner, y).quadraticCurveTo(-x, y, -x, y - corner)
    .lineTo(-x, -y + corner).quadraticCurveTo(-x, -y, -x + corner, -y);
}

/**
 * An open hard drive, built from simple shapes.
 * @author Peter Hajj
 */
export class DriveModel extends Group {
  private readonly platters = new Group();

  constructor() {
    super();
    this.addCase();
    this.addPlatters();
    this.addArm();
    this.addLights();
  }

  /**
   * Turns the platters.
   * @param radians - How far to turn
   */
  spin(radians: number): void {
    this.platters.rotation.y -= radians;
  }

  private addCase(): void {
    const outline = new ExtrudeGeometry(roundedRectangle(CASE_WIDTH, CASE_LENGTH, 0.35), {
      depth: CASE_HEIGHT, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3,
    });
    const box = new Mesh(outline, DARK);
    box.rotation.x = -Math.PI / 2; // Lay it flat
    box.position.y = -CASE_HEIGHT;
    this.add(box);

    // A screw in each corner
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      const screw = disc(0.13, 0.08, METAL, 0.08);
      screw.position.set(x * (CASE_WIDTH / 2 - 0.3), 0.08, z * (CASE_LENGTH / 2 - 0.3));
      this.add(screw);
    }
  }

  private addPlatters(): void {
    this.platters.add(disc(PLATTER_RADIUS, 0.06, METAL, 0.2), disc(PLATTER_RADIUS, 0.06, METAL, 0.42));
    this.platters.add(disc(0.62, 0.62, HUB, 0.25));
    // The screws in the hub make the spin visible, since the platter looks the same from every side
    for (let i = 0; i < SCREW_COUNT; i++) {
      const angle = (i / SCREW_COUNT) * 2 * Math.PI;
      const screw = disc(0.085, 0.05, i === 0 ? ORANGE : METAL, 0.58);
      screw.position.x = Math.cos(angle) * 0.42;
      screw.position.z = Math.sin(angle) * 0.42;
      this.platters.add(screw);
    }
    this.platters.position.z = PLATTER_Z;
    this.add(this.platters);
  }

  private addArm(): void {
    const arm = new Group();
    arm.add(disc(0.42, 0.7, ORANGE, 0.35), disc(0.16, 0.06, METAL, 0.73));
    // Narrow at the tip, where the read and write head is
    const shape = new Shape().moveTo(0, -0.26).lineTo(ARM_LENGTH, -0.07).lineTo(ARM_LENGTH, 0.07).lineTo(0, 0.26);
    const beam = new Mesh(new ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: false }), ORANGE);
    beam.rotation.x = -Math.PI / 2;
    beam.position.y = 0.56;
    arm.add(beam);
    arm.position.set(ARM_X, 0, ARM_Z);
    arm.rotation.y = ARM_ANGLE;
    this.add(arm);
  }

  private addLights(): void {
    this.add(new HemisphereLight(0xffffff, 0x8d97b3, 2.4));
    const lamp = new DirectionalLight(0xffffff, 2.6);
    lamp.position.set(-4, 7, -5);
    this.add(lamp);
  }
}
