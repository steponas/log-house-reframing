import * as THREE from "three";
import { CONFIG } from "../config";
import {
  axisBoxMember,
  beamMember,
  degToRad,
  derivedGeometry,
  mainRafterPositions,
  type Member,
} from "../geometry";

export function generateMainRoof(): Member[] {
  const c = CONFIG;
  const d = derivedGeometry();
  const members: Member[] = [];
  const halfDepth = c.mainHouse.depth / 2;
  const pitch = degToRad(c.mainHouse.roofPitchDeg);
  const eaveY = c.mainHouse.wallHeight - c.mainHouse.eaveOverhang * Math.tan(pitch);
  const rafterCut = d.mainCommonWithOverhang;

  members.push(
    axisBoxMember({
      nameKey: "member.mainRidgeBoard",
      layer: "Main roof",
      assembly: "main roof",
      section: "S5x15",
      size: [c.mainHouse.length, 15, 5],
      center: new THREE.Vector3(0, d.mainRidgeHeight - 7.5, 0),
      color: c.colors.ridges,
      cutLength: c.mainHouse.length,
      anglesKey: "angles.ridgeSquare",
    }),
  );

  mainRafterPositions().forEach((x, index) => {
    const isOpening = Math.abs(x) < c.crossGable.width / 2;
    if (isOpening) {
      members.push(mainValleyJack(x, "front", index));
      members.push(mainValleyJack(x, "back", index));
      return;
    }
    members.push(
      fullCommon(x, "front", index, halfDepth + c.mainHouse.eaveOverhang, eaveY, rafterCut),
      fullCommon(x, "back", index, halfDepth + c.mainHouse.eaveOverhang, eaveY, rafterCut),
      collarTie(x, index),
    );
  });

  [-220, 220].forEach((x) => {
    members.push(
      doubledTrimmer(x, "front", halfDepth + c.mainHouse.eaveOverhang, eaveY, rafterCut),
      doubledTrimmer(x, "back", halfDepth + c.mainHouse.eaveOverhang, eaveY, rafterCut),
    );
  });

  return members;

  function fullCommon(
    x: number,
    side: "front" | "back",
    index: number,
    absTailZ: number,
    tailY: number,
    cutLength: number,
  ): Member {
    const sign = side === "front" ? 1 : -1;
    return beamMember({
      nameKey: "member.mainCommonRafter",
      nameParams: { index: index + 1 },
      layer: "Main roof",
      assembly: "main roof",
      side,
      section: "S5x15",
      start: new THREE.Vector3(x, d.mainRidgeHeight, 0),
      end: new THREE.Vector3(x, tailY, sign * absTailZ),
      color: c.colors.commonRafters,
      cutLength,
      anglesKey: "angles.mainCommon",
    });
  }

  function mainValleyJack(x: number, side: "front" | "back", index: number): Member {
    const sign = side === "front" ? 1 : -1;
    const lower = valleyPointForX(Math.abs(x), sign);
    return beamMember({
      nameKey: "member.mainValleyJack",
      nameParams: { index: index + 1 },
      layer: "Main roof",
      assembly: "main roof",
      side,
      section: "S5x15",
      start: new THREE.Vector3(x, d.mainRidgeHeight, 0),
      end: new THREE.Vector3(x, lower.y, lower.z),
      color: c.colors.commonRafters,
      anglesKey: "angles.mainJack",
      noteKey: "note.jack",
    });
  }

  function doubledTrimmer(
    x: number,
    side: "front" | "back",
    absTailZ: number,
    tailY: number,
    cutLength: number,
  ): Member {
    const sign = side === "front" ? 1 : -1;
    return beamMember({
      nameKey: "member.mainTrimmer",
      nameParams: { x },
      layer: "Main roof",
      assembly: "main roof",
      side,
      section: "D5x15",
      start: new THREE.Vector3(x, d.mainRidgeHeight, 0),
      end: new THREE.Vector3(x, tailY, sign * absTailZ),
      color: c.colors.structural,
      cutLength,
      anglesKey: "angles.trimmer",
      noteKey: "note.trimmer",
    });
  }

  function collarTie(x: number, index: number): Member {
    const collarY = 565;
    const collarZRun = halfDepth - (collarY - c.mainHouse.wallHeight) / Math.tan(pitch);
    const collarLength = 2 * collarZRun;
    return axisBoxMember({
      nameKey: "member.collarTie",
      nameParams: { index: index + 1 },
      layer: "Main roof",
      assembly: "main roof",
      section: "S5x10",
      size: [5, 10, collarLength],
      center: new THREE.Vector3(x, collarY, 0),
      color: c.colors.collarTies,
      cutLength: collarLength,
      anglesKey: "angles.collar",
    });
  }

  function valleyPointForX(absX: number, sign: number): THREE.Vector3 {
    const t = absX / (c.crossGable.width / 2);
    const z = d.crossRidgeMeetZ + t * (209.0 - d.crossRidgeMeetZ);
    const y = d.crossRidgeHeight + t * (d.crossRakeBottomHeight - d.crossRidgeHeight);
    return new THREE.Vector3(absX, y, sign * z);
  }
}
