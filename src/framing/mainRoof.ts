import * as THREE from "three";
import { CONFIG } from "../config";
import {
  axisBoxMember,
  beamMember,
  chimneyExclusionZones,
  chimneyZoneForRafterBand,
  degToRad,
  derivedGeometry,
  mainRafterPositions,
  mainRoofYAtZ,
  type ChimneyExclusionZone,
  type Member,
} from "../geometry";

export function generateMainRoof(): Member[] {
  const c = CONFIG;
  const d = derivedGeometry();
  const members: Member[] = [];
  const halfLength = c.mainHouse.length / 2;
  const halfDepth = c.mainHouse.depth / 2;
  const halfCrossWidth = c.crossGable.width / 2;
  const pitch = degToRad(c.mainHouse.roofPitchDeg);
  const eaveY = c.mainHouse.wallHeight - c.mainHouse.eaveOverhang * Math.tan(pitch);
  const rafterCut = d.mainCommonWithOverhang;
  const absTailZ = halfDepth + c.mainHouse.eaveOverhang;
  const doubledWidth = c.timber.D5x15.width;
  const zones = [...chimneyExclusionZones()].sort((a, b) => a.minX - b.minX);

  // Main cross-gable trimmers sit at the opening edges; if a chimney exclusion
  // zone touches a trimmer's band, relocate it outboard flush with the zone.
  const mainTrimmerXs = [-halfCrossWidth, halfCrossWidth].map((x) => {
    const zone = zones.find(
      (z) => x + doubledWidth / 2 >= z.minX && x - doubledWidth / 2 <= z.maxX,
    );
    if (!zone) return x;
    return x < 0 ? zone.minX - doubledWidth / 2 : zone.maxX + doubledWidth / 2;
  });

  // Ridge board split into segments between the chimney exclusion zones.
  const ridgeSegments: { start: number; end: number }[] = [];
  let ridgeCursor = -halfLength;
  for (const zone of zones) {
    ridgeSegments.push({ start: ridgeCursor, end: zone.minX });
    ridgeCursor = zone.maxX;
  }
  ridgeSegments.push({ start: ridgeCursor, end: halfLength });

  ridgeSegments.forEach((segment, index) => {
    const length = segment.end - segment.start;
    members.push(
      axisBoxMember({
        nameKey: "member.mainRidgeBoard",
        nameParams: { index: index + 1 },
        layer: "Main roof",
        assembly: "main roof",
        section: "S5x15",
        size: [length, 15, 5],
        center: new THREE.Vector3((segment.start + segment.end) / 2, d.mainRidgeHeight - 7.5, 0),
        color: c.colors.ridges,
        cutLength: length,
        anglesKey: "angles.ridgeSquare",
      }),
    );
  });

  mainRafterPositions().forEach((x, index) => {
    const isOpening = Math.abs(x) < halfCrossWidth;
    const zone = chimneyZoneForRafterBand(x);

    if (zone) {
      const centerInsideZone = x > zone.minX && x < zone.maxX;
      if (!centerInsideZone) {
        // Band only grazes the zone edge: this rafter is replaced by the
        // doubled support member emitted with the zone framing below.
        return;
      }
      const headerY = mainRoofYAtZ(zone.maxZ);
      if (isOpening) {
        members.push(
          chimneyHeadedValleyJack(x, "front", index, headerY, zone.maxZ),
          chimneyHeadedValleyJack(x, "back", index, headerY, zone.maxZ),
        );
      } else {
        // Full common interrupted by the chimney; its collar tie is dropped.
        members.push(
          chimneyHeaderJack(x, "front", index, headerY, zone.maxZ, absTailZ, eaveY),
          chimneyHeaderJack(x, "back", index, headerY, zone.maxZ, absTailZ, eaveY),
        );
      }
      return;
    }

    if (isOpening) {
      members.push(mainValleyJack(x, "front", index), mainValleyJack(x, "back", index));
      return;
    }

    members.push(
      fullCommon(x, "front", index, absTailZ, eaveY, rafterCut),
      fullCommon(x, "back", index, absTailZ, eaveY, rafterCut),
      collarTie(x, index),
    );
  });

  mainTrimmerXs.forEach((x) => {
    const relocated = Math.abs(Math.abs(x) - halfCrossWidth) > 0.01;
    members.push(
      doubledTrimmer(x, "front", absTailZ, eaveY, rafterCut, relocated),
      doubledTrimmer(x, "back", absTailZ, eaveY, rafterCut, relocated),
    );
  });

  zones.forEach((zone, zoneIndex) => {
    const chimneyIndex = zoneIndex + 1;
    const headerY = mainRoofYAtZ(zone.maxZ);
    // Headers span across the doubled supports flanking the zone.
    const headerStartX = zone.minX - doubledWidth;
    const headerEndX = zone.maxX + doubledWidth;
    const supportXs = [zone.minX - doubledWidth / 2, zone.maxX + doubledWidth / 2];

    supportXs.forEach((supportX) => {
      // A (possibly relocated) main trimmer already provides this support.
      if (mainTrimmerXs.some((tx) => Math.abs(tx - supportX) < 0.01)) return;
      const isJack = Math.abs(supportX) < halfCrossWidth;
      (["front", "back"] as const).forEach((side) => {
        members.push(
          isJack
            ? chimneyTrimmerJack(supportX, side)
            : chimneyTrimmer(supportX, side, absTailZ, eaveY, rafterCut),
        );
      });
    });

    (["front", "back"] as const).forEach((side) => {
      members.push(chimneyHeader(headerStartX, headerEndX, side, chimneyIndex, headerY, zone));
    });
  });

  return members;

  function fullCommon(
    x: number,
    side: "front" | "back",
    index: number,
    tailAbsZ: number,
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
      end: new THREE.Vector3(x, tailY, sign * tailAbsZ),
      color: c.colors.commonRafters,
      cutLength,
      anglesKey: "angles.mainCommon",
    });
  }

  function chimneyHeaderJack(
    x: number,
    side: "front" | "back",
    index: number,
    startY: number,
    headerAbsZ: number,
    tailAbsZ: number,
    tailY: number,
  ): Member {
    const sign = side === "front" ? 1 : -1;
    const start = new THREE.Vector3(x, startY, sign * headerAbsZ);
    const end = new THREE.Vector3(x, tailY, sign * tailAbsZ);
    return beamMember({
      nameKey: "member.chimneyHeaderJack",
      nameParams: { index: index + 1 },
      layer: "Main roof",
      assembly: "main roof",
      side,
      section: "S5x15",
      start,
      end,
      color: c.colors.commonRafters,
      cutLength: start.distanceTo(end),
      anglesKey: "angles.chimneyHeaderJack",
      noteKey: "note.chimneyClearance",
    });
  }

  function chimneyHeadedValleyJack(
    x: number,
    side: "front" | "back",
    index: number,
    startY: number,
    headerAbsZ: number,
  ): Member {
    const sign = side === "front" ? 1 : -1;
    const lower = valleyPointForX(Math.abs(x), sign);
    const start = new THREE.Vector3(x, startY, sign * headerAbsZ);
    return beamMember({
      nameKey: "member.chimneyHeaderJack",
      nameParams: { index: index + 1 },
      layer: "Main roof",
      assembly: "main roof",
      side,
      section: "S5x15",
      start,
      end: lower,
      color: c.colors.commonRafters,
      cutLength: start.distanceTo(lower),
      anglesKey: "angles.chimneyHeaderJack",
      noteKey: "note.chimneyClearance",
    });
  }

  function chimneyTrimmerJack(x: number, side: "front" | "back"): Member {
    const sign = side === "front" ? 1 : -1;
    const lower = valleyPointForX(x, sign);
    return beamMember({
      nameKey: "member.chimneyTrimmer",
      nameParams: { x },
      layer: "Main roof",
      assembly: "main roof",
      side,
      section: "D5x15",
      start: new THREE.Vector3(x, d.mainRidgeHeight, 0),
      end: lower,
      color: c.colors.structural,
      cutLength: new THREE.Vector3(x, d.mainRidgeHeight, 0).distanceTo(lower),
      anglesKey: "angles.chimneyTrimmer",
      noteKey: "note.chimneyClearance",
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
    tailAbsZ: number,
    tailY: number,
    cutLength: number,
    isRelocated: boolean,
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
      end: new THREE.Vector3(x, tailY, sign * tailAbsZ),
      color: c.colors.structural,
      cutLength,
      anglesKey: "angles.trimmer",
      noteKey: isRelocated ? "note.trimmerRightCheek" : "note.trimmer",
    });
  }

  function chimneyTrimmer(
    x: number,
    side: "front" | "back",
    tailAbsZ: number,
    tailY: number,
    cutLength: number,
  ): Member {
    const sign = side === "front" ? 1 : -1;
    return beamMember({
      nameKey: "member.chimneyTrimmer",
      nameParams: { x },
      layer: "Main roof",
      assembly: "main roof",
      side,
      section: "D5x15",
      start: new THREE.Vector3(x, d.mainRidgeHeight, 0),
      end: new THREE.Vector3(x, tailY, sign * tailAbsZ),
      color: c.colors.structural,
      cutLength,
      anglesKey: "angles.chimneyTrimmer",
      noteKey: "note.chimneyClearance",
    });
  }

  function chimneyHeader(
    xStart: number,
    xEnd: number,
    side: "front" | "back",
    chimneyIndex: number,
    y: number,
    zone: ChimneyExclusionZone,
  ): Member {
    const sign = side === "front" ? 1 : -1;
    const length = xEnd - xStart;
    return beamMember({
      nameKey: "member.chimneyHeader",
      nameParams: { index: chimneyIndex },
      layer: "Main roof",
      assembly: "main roof",
      side,
      section: "D5x15",
      start: new THREE.Vector3(xStart, y, sign * zone.maxZ),
      end: new THREE.Vector3(xEnd, y, sign * zone.maxZ),
      color: c.colors.structural,
      cutLength: length,
      roll: sign * pitch,
      anglesKey: "angles.chimneyHeader",
      noteKey: "note.chimneyClearance",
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
