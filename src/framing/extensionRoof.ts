import * as THREE from "three";
import { CONFIG } from "../config";
import { axisBoxMember, beamMember, degToRad, derivedGeometry, layoutPositions, type Member } from "../geometry";

export function generateExtensionRoof(): Member[] {
  const c = CONFIG;
  const d = derivedGeometry();
  const members: Member[] = [];
  const halfWidth = c.extension.width / 2;
  const halfDepth = c.mainHouse.depth / 2;
  const pitch = degToRad(c.extension.roofPitchDeg);
  const tailY = c.extension.wallHeight - c.extension.eaveOverhang * Math.tan(pitch);
  const cutLength = d.extensionRafterWithOverhang;

  [1, -1].forEach((sign) => {
    const side = sign > 0 ? "front" : "back";
    const zStart = sign * halfDepth;
    const zEnd = sign * (halfDepth + c.extension.projection);
    const zCenter = (zStart + zEnd) / 2;

    members.push(
      axisBoxMember({
        nameKey: "member.extRidgeBoard",
        layer: "Extension roofs",
        assembly: `extension roofs ${side}`,
        side,
        section: "S5x15",
        size: [5, 15, c.extension.projection],
        center: new THREE.Vector3(0, d.extensionRidgeHeight - 7.5, zCenter),
        color: c.colors.ridges,
        cutLength: c.extension.projection,
        anglesKey: "angles.extRidge",
      }),
    );

    layoutPositions(halfDepth, halfDepth + c.extension.projection, c.spacing.rafters).forEach((absZ, index) => {
      const z = sign * absZ;
      [-1, 1].forEach((xSign) => {
        members.push(
          beamMember({
            nameKey: "member.extCommonRafter",
            nameParams: { index: index + 1, pos: xSign < 0 ? "left" : "right" },
            layer: "Extension roofs",
            assembly: `extension roofs ${side}`,
            side,
            section: "S5x15",
            start: new THREE.Vector3(0, d.extensionRidgeHeight, z),
            end: new THREE.Vector3(xSign * (halfWidth + c.extension.eaveOverhang), tailY, z),
            color: c.colors.commonRafters,
            cutLength,
            anglesKey: "angles.extRafter",
            noteKey: absZ === halfDepth ? "note.extHouseRafter" : undefined,
          }),
        );
      });
    });

    members.push(
      axisBoxMember({
        nameKey: "member.extRidgePost",
        layer: "Extension roofs",
        assembly: `extension roofs ${side}`,
        side,
        section: "S5x15",
        size: [5, d.extensionRidgeHeight - 350 - 15, 15],
        center: new THREE.Vector3(0, 350 + (d.extensionRidgeHeight - 350 - 15) / 2, zStart),
        color: c.colors.studs,
        cutLength: d.extensionRidgeHeight - 350 - 15,
        noteKey: "note.extRidgePost",
      }),
    );
  });

  return members;
}
