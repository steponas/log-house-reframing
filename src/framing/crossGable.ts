import * as THREE from "three";
import { CONFIG } from "../config";
import {
  axisBoxMember,
  beamMember,
  centerOutPositions,
  degToRad,
  derivedGeometry,
  mainRoofYAtZ,
  round,
  type Member,
} from "../geometry";

export function generateCrossGables(): Member[] {
  const c = CONFIG;
  const d = derivedGeometry();
  const members: Member[] = [];
  const halfWidth = c.crossGable.width / 2;
  const halfDepth = c.mainHouse.depth / 2;
  const lowerZ = 209.0;
  const crossPitch = degToRad(c.crossGable.pitchDeg);
  const valleyAngles = {
    plan: round((d.valleyPlanAngle * 180) / Math.PI, 1),
    slope: round((d.valleySlopeAngle * 180) / Math.PI, 1),
  };

  [1, -1].forEach((sign) => {
    const side = sign > 0 ? "front" : "back";
    const faceZ = sign * halfDepth;
    const innerZ = sign * d.crossRidgeMeetZ;
    const lowerAbsZ = lowerZ;

    members.push(
      axisBoxMember({
        nameKey: "member.crossRidgeBoard",
        layer: "Cross gables",
        assembly: `cross gables ${side}`,
        side,
        section: "S5x15",
        size: [5, 15, d.crossRidgeLength],
        center: new THREE.Vector3(0, d.crossRidgeHeight - 7.5, sign * (halfDepth + d.crossRidgeMeetZ) / 2),
        color: c.colors.ridges,
        cutLength: d.crossRidgeLength,
        anglesKey: "angles.crossRidge",
        noteKey: "note.ridgeHeader",
      }),
    );

    members.push(
      axisBoxMember({
        nameKey: "member.crossHeader",
        layer: "Cross gables",
        assembly: `cross gables ${side}`,
        side,
        section: "D5x15",
        size: [c.crossGable.width, 15, 10],
        center: new THREE.Vector3(0, d.crossRidgeHeight - 7.5, innerZ),
        color: c.colors.structural,
        cutLength: c.crossGable.width,
        anglesKey: "angles.crossHeader",
        noteKey: "note.ridgeHeader",
      }),
    );

    [-1, 1].forEach((xSign) => {
      members.push(
        beamMember({
          nameKey: "member.crossValleyRafter",
          nameParams: { pos: xSign < 0 ? "left" : "right" },
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section: "D5x15",
          start: new THREE.Vector3(0, d.crossRidgeHeight, innerZ),
          end: new THREE.Vector3(xSign * halfWidth, d.crossRakeBottomHeight, sign * lowerZ),
          color: c.colors.structural,
          cutLength: d.valleyLength,
          anglesKey: "angles.valley",
          anglesParams: valleyAngles,
          noteKey: "note.valley",
        }),
      );
    });

    [halfDepth, 245, 185, 125].forEach((absZ, index) => {
      [-1, 1].forEach((xSign) => {
        const end = crossRafterEnd(absZ, xSign, sign);
        const isCommon = absZ >= lowerAbsZ;
        members.push(
          beamMember({
            nameKey: isCommon ? "member.crossCommonRafter" : "member.crossValleyJack",
            nameParams: { index: index + 1, pos: xSign < 0 ? "left" : "right" },
            layer: "Cross gables",
            assembly: `cross gables ${side}`,
            side,
            section: "S5x15",
            start: new THREE.Vector3(0, d.crossRidgeHeight, sign * absZ),
            end,
            color: c.colors.commonRafters,
            cutLength: isCommon ? d.crossCommon : undefined,
            anglesKey: isCommon ? "angles.crossCommon" : "angles.crossJack",
            noteKey: isCommon ? undefined : "note.jack",
          }),
        );
      });
    });

    [-halfWidth, halfWidth].forEach((x) => {
      addCheekWall(side, sign, x);
    });

    addFaceWall(side, faceZ);
  });

  return members;

  function crossRafterEnd(absZ: number, xSign: number, sideSign: number): THREE.Vector3 {
    if (absZ >= lowerZ) {
      return new THREE.Vector3(xSign * halfWidth, d.crossRakeBottomHeight, sideSign * absZ);
    }
    const t = (absZ - d.crossRidgeMeetZ) / (lowerZ - d.crossRidgeMeetZ);
    const x = xSign * halfWidth * t;
    const y = d.crossRidgeHeight + t * (d.crossRakeBottomHeight - d.crossRidgeHeight);
    return new THREE.Vector3(x, y, sideSign * absZ);
  }

  function addCheekWall(side: "front" | "back", sign: number, x: number) {
    const xPos = x < 0 ? "left" : "right";
    members.push(
      beamMember({
        nameKey: "member.cheekBottomPlate",
        nameParams: { pos: xPos },
        layer: "Cross gables",
        assembly: `cross gables ${side}`,
        side,
        section: "S5x10",
        start: new THREE.Vector3(x, mainRoofYAtZ(halfDepth), sign * halfDepth),
        end: new THREE.Vector3(x, d.crossRakeBottomHeight, sign * lowerZ),
        color: c.colors.gable,
        anglesKey: "angles.cheekBottom",
        noteKey: "note.valley",
      }),
      axisBoxMember({
        nameKey: "member.cheekTopPlate",
        nameParams: { pos: xPos },
        layer: "Cross gables",
        assembly: `cross gables ${side}`,
        side,
        section: "S5x10",
        size: [10, 5, halfDepth - lowerZ],
        center: new THREE.Vector3(x, d.crossRakeBottomHeight - 2.5, sign * (halfDepth + lowerZ) / 2),
        color: c.colors.gable,
        cutLength: halfDepth - lowerZ,
        anglesKey: "angles.cheekTop",
      }),
    );

    [halfDepth, 245, lowerZ].forEach((absZ) => {
      const bottomY = mainRoofYAtZ(absZ);
      const length = d.crossRakeBottomHeight - bottomY;
      members.push(
        axisBoxMember({
          nameKey: "member.cheekStud",
          nameParams: { pos: xPos, z: sign * absZ },
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section: "S5x10",
          size: [10, Math.max(5, length), 5],
          center: new THREE.Vector3(x, bottomY + Math.max(5, length) / 2, sign * absZ),
          color: c.colors.gable,
          cutLength: Math.max(5, length),
          anglesKey: "angles.cheekStud",
        }),
      );
    });
  }

  function addFaceWall(side: "front" | "back", faceZ: number) {
    members.push(
      axisBoxMember({
        nameKey: "member.crossFaceBottomPlate",
        layer: "Cross gables",
        assembly: `cross gables ${side}`,
        side,
        section: "S5x15",
        size: [c.crossGable.width, 5, 15],
        center: new THREE.Vector3(0, 352.5, faceZ),
        color: c.colors.plates,
        cutLength: c.crossGable.width,
        noteKey: "note.face",
      }),
    );

    [-1, 1].forEach((xSign) => {
      members.push(
        beamMember({
          nameKey: "member.crossFaceRakePlate",
          nameParams: { pos: xSign < 0 ? "left" : "right" },
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section: "S5x15",
          start: new THREE.Vector3(xSign * halfWidth, d.crossRakeBottomHeight, faceZ),
          end: new THREE.Vector3(0, d.crossRidgeHeight, faceZ),
          color: c.colors.plates,
          anglesKey: "angles.faceRake",
          noteKey: "note.face",
        }),
      );
    });

    centerOutPositions(halfWidth, c.spacing.studs).forEach((x) => {
      const topY = d.crossRidgeHeight - Math.abs(x) * Math.tan(crossPitch) - 5;
      const bottom = c.mainHouse.wallHeight + 5;
      const length = Math.max(5, topY - bottom);
      members.push(
        axisBoxMember({
          nameKey: "member.crossFaceStud",
          nameParams: { x },
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section: "S5x15",
          size: [5, length, 15],
          center: new THREE.Vector3(x, bottom + length / 2, faceZ),
          color: c.colors.gable,
          cutLength: length,
          anglesKey: x === 0 ? "angles.faceCenterStud" : "angles.faceStud",
          noteKey: x === 0 ? "note.faceCenter" : "note.face",
        }),
      );
    });
  }
}
