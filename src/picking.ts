import * as THREE from "three";
import type { Member } from "./geometry";

export class Picker {
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private selected?: Member;
  private originalMaterial?: THREE.Material | THREE.Material[];

  constructor(
    private readonly camera: THREE.Camera,
    private readonly canvas: HTMLCanvasElement,
    private readonly members: Member[],
    private readonly onPick: (member: Member | undefined) => void,
  ) {}

  handleClick(event: PointerEvent): boolean {
    this.pointerFromEvent(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.members.map((member) => member.mesh), false);
    const hit = hits.find((item) => item.object.visible);
    if (!hit) {
      this.clear();
      this.onPick(undefined);
      return false;
    }
    const member = hit.object.userData.member as Member | undefined;
    if (!member) return false;
    this.select(member);
    this.onPick(member);
    return true;
  }

  clear(): void {
    if (this.selected && this.originalMaterial) {
      this.selected.mesh.material = this.originalMaterial;
    }
    this.selected = undefined;
    this.originalMaterial = undefined;
  }

  private select(member: Member): void {
    this.clear();
    this.selected = member;
    this.originalMaterial = member.mesh.material;
    const highlight = (Array.isArray(member.mesh.material) ? member.mesh.material[0] : member.mesh.material).clone();
    if (highlight instanceof THREE.MeshLambertMaterial) {
      highlight.emissive = new THREE.Color("#fff176");
      highlight.emissiveIntensity = 0.55;
    }
    member.mesh.material = highlight;
  }

  private pointerFromEvent(event: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }
}
