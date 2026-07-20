import * as THREE from "three";
import { CONFIG } from "../config";
import {
  axisBoxMember,
  beamMember,
  degToRad,
  derivedGeometry,
  halfMoonFaceMember,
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
    const sideSign = faceZ > 0 ? 1 : -1;
    const faceBottom = c.mainHouse.wallHeight + 5;
    const section = "S5x15" as const;
    const sectionDepth = c.timber[section].depth;
    const rectangular = c.windows.crossGable.rectangular;
    const halfMoon = c.windows.crossGable.halfMoon;
    const extensionRoofAtWindowInnerEdge =
      d.extensionRidgeHeight -
      (rectangular.sideCenterX - rectangular.width / 2) * Math.tan(degToRad(c.extension.roofPitchDeg));
    const rectangularSillY =
      extensionRoofAtWindowInnerEdge + rectangular.minClearanceAboveExtensionRoof;
    const rectangularHeadY = rectangularSillY + rectangular.height;
    const rectangularHeaderTopY = rectangularHeadY + sectionDepth;
    const halfMoonSpringlineY = rectangularHeadY + halfMoon.gapAboveRectangularHeads;
    const halfMoonHeaderBottomY = halfMoonSpringlineY - sectionDepth;
    const halfMoonOuterWidth = halfMoon.width + 2 * halfMoon.frameThickness;
    const halfMoonOuterHeight = halfMoon.height + halfMoon.frameThickness;

    members.push(
      axisBoxMember({
        nameKey: "member.crossFaceBottomPlate",
        layer: "Cross gables",
        assembly: `cross gables ${side}`,
        side,
        section,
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
          section,
          start: new THREE.Vector3(xSign * halfWidth, d.crossRakeBottomHeight, faceZ),
          end: new THREE.Vector3(0, d.crossRidgeHeight, faceZ),
          color: c.colors.plates,
          anglesKey: "angles.faceRake",
          noteKey: "note.face",
        }),
      );
    });

    [-halfWidth, halfWidth].forEach((x) => {
      addFaceStud("member.crossFaceStud", x, faceBottom, topYAtX(x), "angles.faceStud");
    });
    [-rectangular.sideCenterX, rectangular.sideCenterX].forEach((centerX) => {
      addRectangularWindow(centerX);
    });
    addHalfMoonWindow();

    function topYAtX(x: number): number {
      return d.crossRidgeHeight - Math.abs(x) * Math.tan(crossPitch) - 5;
    }

    function addFaceStud(
      nameKey:
        | "member.crossFaceStud"
        | "member.crossWindowKingStud"
        | "member.crossWindowJackStud"
        | "member.crossWindowCripple",
      x: number,
      bottomY: number,
      topY: number,
      anglesKey: "angles.faceStud" | "angles.windowStud",
    ) {
      const length = Math.max(5, topY - bottomY);
      members.push(
        axisBoxMember({
          nameKey,
          nameParams: { x },
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section,
          size: [5, length, 15],
          center: new THREE.Vector3(x, bottomY + length / 2, faceZ),
          color: nameKey === "member.crossFaceStud" ? c.colors.gable : c.colors.windowFraming,
          cutLength: length,
          anglesKey,
          noteKey: nameKey === "member.crossFaceStud" ? "note.face" : "note.windowOpening",
        }),
      );
    }

    function addRectangularWindow(centerX: number) {
      const openingLeft = centerX - rectangular.width / 2;
      const openingRight = centerX + rectangular.width / 2;
      const leftJackX = openingLeft - 2.5;
      const rightJackX = openingRight + 2.5;
      const leftKingX = openingLeft - 7.5;
      const rightKingX = openingRight + 7.5;

      [leftKingX, rightKingX].forEach((x) => {
        addFaceStud("member.crossWindowKingStud", x, faceBottom, topYAtX(x), "angles.windowStud");
      });
      [leftJackX, rightJackX].forEach((x) => {
        addFaceStud("member.crossWindowJackStud", x, rectangularSillY, rectangularHeadY, "angles.windowStud");
      });

      members.push(
        axisBoxMember({
          nameKey: "member.crossWindowHeader",
          nameParams: { x: centerX },
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section,
          size: [rectangular.width + 20, sectionDepth, 15],
          center: new THREE.Vector3(centerX, rectangularHeadY + sectionDepth / 2, faceZ),
          color: c.colors.windowFraming,
          cutLength: rectangular.width + 20,
          anglesKey: "angles.windowHeader",
          noteKey: "note.windowOpening",
        }),
        axisBoxMember({
          nameKey: "member.crossWindowSill",
          nameParams: { x: centerX },
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section,
          size: [rectangular.width, 5, 15],
          center: new THREE.Vector3(centerX, rectangularSillY - 2.5, faceZ),
          color: c.colors.windowFraming,
          cutLength: rectangular.width,
          anglesKey: "angles.squareEnds",
          noteKey: "note.windowOpening",
        }),
        axisBoxMember({
          nameKey: "member.crossWindowGlazing",
          nameParams: { x: centerX },
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section,
          size: [rectangular.width, rectangular.height, 1],
          center: new THREE.Vector3(
            centerX,
            rectangularSillY + rectangular.height / 2,
            faceZ + sideSign * 8.1,
          ),
          color: c.colors.glazing,
          cutLength: 0,
          anglesKey: "angles.glazing",
          noteKey: "note.glazing",
          transparent: true,
          opacity: 0.4,
          includeInCutList: false,
        }),
      );

      addFaceStud(
        "member.crossWindowCripple",
        centerX,
        faceBottom,
        rectangularSillY - 5,
        "angles.windowStud",
      );
      addFaceStud(
        "member.crossWindowCripple",
        centerX,
        rectangularHeaderTopY,
        topYAtX(centerX),
        "angles.windowStud",
      );
    }

    function addHalfMoonWindow() {
      const kingX = halfMoonOuterWidth / 2 + 2.5;
      const halfMoonHeaderWidth = halfMoonOuterWidth + 10;

      [-kingX, kingX].forEach((x) => {
        addFaceStud("member.crossWindowKingStud", x, faceBottom, topYAtX(x), "angles.windowStud");
      });
      addFaceStud(
        "member.crossWindowCripple",
        0,
        faceBottom,
        halfMoonHeaderBottomY,
        "angles.windowStud",
      );

      members.push(
        axisBoxMember({
          nameKey: "member.crossWindowHeader",
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section: "D5x15",
          size: [halfMoonHeaderWidth, sectionDepth, 10],
          center: new THREE.Vector3(0, halfMoonHeaderBottomY + sectionDepth / 2, faceZ),
          color: c.colors.windowFraming,
          cutLength: halfMoonHeaderWidth,
          anglesKey: "angles.windowHeader",
          noteKey: "note.windowOpening",
        }),
        halfMoonFaceMember({
          nameKey: "member.crossHalfMoonHead",
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section,
          width: halfMoonOuterWidth,
          height: halfMoonOuterHeight,
          bandThickness: halfMoon.frameThickness,
          depth: 15,
          originX: 0,
          springlineY: halfMoonSpringlineY,
          faceZ,
          sideSign,
          color: c.colors.windowFraming,
          anglesKey: "angles.halfMoonHead",
          noteKey: "note.windowOpening",
        }),
        halfMoonFaceMember({
          nameKey: "member.crossWindowGlazing",
          layer: "Cross gables",
          assembly: `cross gables ${side}`,
          side,
          section,
          width: halfMoon.width,
          height: halfMoon.height,
          depth: 1,
          originX: 0,
          springlineY: halfMoonSpringlineY,
          faceZ: faceZ + sideSign * 8,
          sideSign,
          color: c.colors.glazing,
          cutLength: 0,
          anglesKey: "angles.glazing",
          noteKey: "note.glazing",
          transparent: true,
          opacity: 0.4,
          includeInCutList: false,
        }),
      );

      [-30, 0, 30].forEach((x) => {
        const archY =
          halfMoonSpringlineY +
          halfMoonOuterHeight * Math.sqrt(1 - (x / (halfMoonOuterWidth / 2)) ** 2);
        addFaceStud("member.crossWindowCripple", x, archY, topYAtX(x), "angles.windowStud");
      });
    }
  }
}
