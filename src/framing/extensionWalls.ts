import * as THREE from "three";
import { CONFIG } from "../config";
import {
  axisBoxMember,
  beamMember,
  centerOutPositions,
  derivedGeometry,
  layoutPositions,
  type Member,
  type NameParams,
} from "../geometry";
import type { TranslationKey } from "../i18n";

export function generateExtensionWalls(): Member[] {
  const c = CONFIG;
  const d = derivedGeometry();
  const members: Member[] = [];
  const halfWidth = c.extension.width / 2;
  const halfDepth = c.mainHouse.depth / 2;

  [1, -1].forEach((sign) => {
    const side = sign > 0 ? "front" : "back";
    const wallZ = sign * (halfDepth + c.extension.projection);
    const houseZ = sign * halfDepth;

    addPlate("member.extFrontBottomPlate", undefined, [c.extension.width, 5, 15], new THREE.Vector3(0, 2.5, wallZ), c.extension.width, side);
    addPlate("member.extFrontTopPlate", undefined, [c.extension.width, 10, 15], new THREE.Vector3(0, 315, wallZ), c.extension.width, side);
    layoutPositions(-halfWidth, halfWidth, c.spacing.studs).forEach((x) => {
      addStud("member.extFrontStud", { x }, new THREE.Vector3(x, 157.5, wallZ), [5, 305, 15], 305, side);
    });

    [-halfWidth, halfWidth].forEach((x) => {
      addPlate("member.extSideBottomPlate", { x }, [15, 5, c.extension.projection], new THREE.Vector3(x, 2.5, sign * (halfDepth + c.extension.projection / 2)), c.extension.projection, side);
      addPlate("member.extSideTopPlate", { x }, [15, 10, c.extension.projection], new THREE.Vector3(x, 315, sign * (halfDepth + c.extension.projection / 2)), c.extension.projection, side);
      layoutPositions(halfDepth, halfDepth + c.extension.projection, c.spacing.studs).forEach((absZ) => {
        addStud("member.extSideStud", { x, z: sign * absZ }, new THREE.Vector3(x, 157.5, sign * absZ), [15, 305, 5], 305, side);
      });
    });

    [-halfWidth, halfWidth].forEach((x) => {
      [-7, 0, 7].forEach((offset) => {
        addStud("member.extCornerStud", { x, offset }, new THREE.Vector3(x + Math.sign(x) * offset, 157.5, wallZ), [5, 305, 15], 305, side);
      });
    });

    addGableTriangle(side, wallZ);
    addHouseEndStuds(side, houseZ);
  });

  return members;

  function addPlate(
    nameKey: TranslationKey,
    nameParams: NameParams | undefined,
    size: [number, number, number],
    center: THREE.Vector3,
    cutLength: number,
    side: "front" | "back",
  ) {
    members.push(
      axisBoxMember({
        nameKey,
        nameParams,
        layer: "Extension walls",
        assembly: `extension walls ${side}`,
        side,
        section: "S5x15",
        size,
        center,
        color: c.colors.plates,
        cutLength,
      }),
    );
  }

  function addStud(
    nameKey: TranslationKey,
    nameParams: NameParams | undefined,
    center: THREE.Vector3,
    size: [number, number, number],
    cutLength: number,
    side: "front" | "back",
  ) {
    members.push(
      axisBoxMember({
        nameKey,
        nameParams,
        layer: "Extension walls",
        assembly: `extension walls ${side}`,
        side,
        section: "S5x15",
        size,
        center,
        color: c.colors.studs,
        cutLength,
      }),
    );
  }

  function addGableTriangle(side: "front" | "back", wallZ: number) {
    [-1, 1].forEach((xSign) => {
      members.push(
        beamMember({
          nameKey: "member.extGableRakePlate",
          nameParams: { pos: xSign < 0 ? "left" : "right" },
          layer: "Extension walls",
          assembly: `extension walls ${side}`,
          side,
          section: "S5x15",
          start: new THREE.Vector3(xSign * halfWidth, c.extension.wallHeight, wallZ),
          end: new THREE.Vector3(0, d.extensionRidgeHeight, wallZ),
          color: c.colors.plates,
          anglesKey: "angles.extRake",
        }),
      );
    });
    centerOutPositions(halfWidth, c.spacing.studs).forEach((x) => {
      const topY = d.extensionRidgeHeight - Math.abs(x) * Math.tan((c.extension.roofPitchDeg * Math.PI) / 180) - 5;
      const length = Math.max(5, topY - c.extension.wallHeight);
      members.push(
        axisBoxMember({
          nameKey: "member.extGableStud",
          nameParams: { x },
          layer: "Extension walls",
          assembly: `extension walls ${side}`,
          side,
          section: "S5x10",
          size: [5, length, 10],
          center: new THREE.Vector3(x, c.extension.wallHeight + length / 2, wallZ),
          color: c.colors.gable,
          cutLength: length,
          anglesKey: "angles.extGableStud",
        }),
      );
    });
  }

  function addHouseEndStuds(side: "front" | "back", houseZ: number) {
    [-halfWidth, halfWidth].forEach((x) => {
      addStud("member.extEndStud", { x }, new THREE.Vector3(x, 157.5, houseZ), [15, 305, 5], 305, side);
    });
  }
}
