import * as THREE from "three";
import { formatCm, round, type Member } from "./geometry";

export interface Measurement {
  start: THREE.Vector3;
  end: THREE.Vector3;
  distance: number;
  delta: THREE.Vector3;
}

export class MeasureTool {
  readonly group = new THREE.Group();
  readonly hoverDot: THREE.Mesh;
  active = false;
  measurements: Measurement[] = [];
  private pending?: THREE.Vector3;
  private readonly raycaster = new THREE.Raycaster();

  constructor(
    private readonly camera: THREE.Camera,
    private readonly canvas: HTMLCanvasElement,
    private readonly members: Member[],
    private readonly onChange: (measurement?: Measurement) => void,
  ) {
    this.hoverDot = new THREE.Mesh(
      new THREE.SphereGeometry(6, 16, 16),
      new THREE.MeshBasicMaterial({ color: "#00e5ff" }),
    );
    this.hoverDot.visible = false;
    this.group.add(this.hoverDot);
  }

  setActive(active: boolean): void {
    this.active = active;
    this.pending = undefined;
    this.hoverDot.visible = false;
  }

  handleMove(event: PointerEvent): void {
    if (!this.active) return;
    const snap = this.snapFromEvent(event);
    this.hoverDot.visible = Boolean(snap);
    if (snap) this.hoverDot.position.copy(snap);
  }

  handleClick(event: PointerEvent): boolean {
    if (!this.active) return false;
    const snap = this.snapFromEvent(event);
    if (!snap) return true;
    if (!this.pending) {
      this.pending = snap;
      return true;
    }
    const measurement = {
      start: this.pending,
      end: snap,
      distance: this.pending.distanceTo(snap),
      delta: snap.clone().sub(this.pending),
    };
    this.measurements.push(measurement);
    this.drawMeasurement(measurement);
    this.pending = undefined;
    this.onChange(measurement);
    return true;
  }

  clear(): void {
    this.measurements = [];
    this.pending = undefined;
    [...this.group.children].forEach((child) => {
      if (child !== this.hoverDot) this.group.remove(child);
    });
    this.onChange(undefined);
  }

  /** Redraws all dimension lines and label sprites, e.g. after a language change. */
  redraw(): void {
    [...this.group.children].forEach((child) => {
      if (child !== this.hoverDot) this.group.remove(child);
    });
    this.measurements.forEach((measurement) => this.drawMeasurement(measurement));
  }

  private snapFromEvent(event: PointerEvent): THREE.Vector3 | undefined {
    const rect = this.canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(pointer, this.camera);
    const corners = this.visibleCorners();
    let best: { point: THREE.Vector3; distance: number } | undefined;
    corners.forEach((corner) => {
      const projected = corner.clone().project(this.camera);
      const sx = ((projected.x + 1) / 2) * rect.width + rect.left;
      const sy = ((-projected.y + 1) / 2) * rect.height + rect.top;
      const distance = Math.hypot(event.clientX - sx, event.clientY - sy);
      if (distance <= 25 && (!best || distance < best.distance)) {
        best = { point: corner.clone(), distance };
      }
    });
    return best?.point;
  }

  private visibleCorners(): THREE.Vector3[] {
    const corners: THREE.Vector3[] = [];
    this.members.forEach((member) => {
      if (!member.mesh.visible) return;
      member.mesh.updateMatrixWorld();
      const geometry = member.mesh.geometry;
      geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      if (!box) return;
      const min = box.min;
      const max = box.max;
      corners.push(
        new THREE.Vector3(min.x, min.y, min.z).applyMatrix4(member.mesh.matrixWorld),
        new THREE.Vector3(min.x, min.y, max.z).applyMatrix4(member.mesh.matrixWorld),
        new THREE.Vector3(min.x, max.y, min.z).applyMatrix4(member.mesh.matrixWorld),
        new THREE.Vector3(min.x, max.y, max.z).applyMatrix4(member.mesh.matrixWorld),
        new THREE.Vector3(max.x, min.y, min.z).applyMatrix4(member.mesh.matrixWorld),
        new THREE.Vector3(max.x, min.y, max.z).applyMatrix4(member.mesh.matrixWorld),
        new THREE.Vector3(max.x, max.y, min.z).applyMatrix4(member.mesh.matrixWorld),
        new THREE.Vector3(max.x, max.y, max.z).applyMatrix4(member.mesh.matrixWorld),
      );
    });
    return corners;
  }

  private drawMeasurement(measurement: Measurement): void {
    const geometry = new THREE.BufferGeometry().setFromPoints([measurement.start, measurement.end]);
    const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: "#111827", linewidth: 2 }));
    const label = makeTextSprite(
      `${formatCm(measurement.distance)}  ΔX ${round(measurement.delta.x, 1)} ΔY ${round(measurement.delta.y, 1)} ΔZ ${round(measurement.delta.z, 1)}`,
    );
    label.position.copy(measurement.start).add(measurement.end).multiplyScalar(0.5).add(new THREE.Vector3(0, 18, 0));
    this.group.add(line, label);
  }
}

function makeTextSprite(text: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  canvas.width = 512;
  canvas.height = 96;
  if (context) {
    context.fillStyle = "rgba(20,22,26,0.88)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#dfe3e8";
    context.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
    context.fillStyle = "#ffffff";
    context.font = "28px system-ui, sans-serif";
    context.fillText(text, 18, 58);
  }
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false }));
  sprite.scale.set(190, 36, 1);
  return sprite;
}
