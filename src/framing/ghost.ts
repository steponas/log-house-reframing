import * as THREE from "three";
import { CONFIG } from "../config";
import { axisBoxMember, type Member, type NameParams } from "../geometry";
import type { TranslationKey } from "../i18n";

export function generateGhostHouse(): Member[] {
  const c = CONFIG;
  const halfLength = c.mainHouse.length / 2;
  const halfDepth = c.mainHouse.depth / 2;
  const wall = c.mainHouse.logWallThickness;
  const height = c.mainHouse.wallHeight;
  const members: Member[] = [];
  const add = (
    nameKey: TranslationKey,
    nameParams: NameParams | undefined,
    size: [number, number, number],
    center: THREE.Vector3,
  ) => {
    members.push(
      axisBoxMember({
        nameKey,
        nameParams,
        layer: "Ghost house",
        assembly: "ghost house",
        section: "S5x15",
        size,
        center,
        color: c.colors.ghost,
        cutLength: Math.max(...size),
        transparent: true,
        opacity: 0.15,
      }),
    );
  };

  add("member.ghostFloor", undefined, [c.mainHouse.length, 10, c.mainHouse.depth], new THREE.Vector3(0, -5, 0));
  add("member.ghostWall", { pos: "front" }, [c.mainHouse.length, height, wall], new THREE.Vector3(0, height / 2, halfDepth - wall / 2));
  add("member.ghostWall", { pos: "back" }, [c.mainHouse.length, height, wall], new THREE.Vector3(0, height / 2, -halfDepth + wall / 2));
  add("member.ghostWall", { pos: "left" }, [wall, height, c.mainHouse.depth], new THREE.Vector3(-halfLength + wall / 2, height / 2, 0));
  add("member.ghostWall", { pos: "right" }, [wall, height, c.mainHouse.depth], new THREE.Vector3(halfLength - wall / 2, height / 2, 0));
  return members;
}
