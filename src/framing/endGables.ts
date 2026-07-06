import * as THREE from "three";
import { CONFIG } from "../config";
import { axisBoxMember, beamMember, derivedGeometry, mainRoofYAtZ, type Member } from "../geometry";

export function generateEndGables(): Member[] {
  const c = CONFIG;
  const d = derivedGeometry();
  const members: Member[] = [];
  const halfLength = c.mainHouse.length / 2;
  const halfDepth = c.mainHouse.depth / 2;

  [-halfLength, halfLength].forEach((x) => {
    const endPos = x < 0 ? "left" : "right";
    members.push(
      axisBoxMember({
        nameKey: "member.endGableBottomPlate",
        nameParams: { pos: endPos },
        layer: "End gables",
        assembly: "end gables",
        section: "S5x15",
        size: [5, 5, c.mainHouse.depth],
        center: new THREE.Vector3(x, 352.5, 0),
        color: c.colors.plates,
        cutLength: c.mainHouse.depth,
        anglesKey: "angles.squareEnds",
      }),
    );

    [-1, 1].forEach((sign) => {
      members.push(
        beamMember({
          nameKey: "member.endRakePlate",
          nameParams: { pos: endPos },
          layer: "End gables",
          assembly: "end gables",
          side: sign > 0 ? "front" : "back",
          section: "S5x15",
          start: new THREE.Vector3(x, c.mainHouse.wallHeight, sign * halfDepth),
          end: new THREE.Vector3(x, d.mainRidgeHeight, 0),
          color: c.colors.plates,
          anglesKey: "angles.endRake",
        }),
      );
    });

    const zPositions = [-305, -270, -210, -150, -90, -30, 30, 90, 150, 210, 270, 305];
    zPositions.forEach((z) => {
      const topY = mainRoofYAtZ(Math.abs(z)) - 5;
      members.push(
        axisBoxMember({
          nameKey: "member.endGableStud",
          nameParams: { pos: endPos, z },
          layer: "End gables",
          assembly: "end gables",
          side: z >= 0 ? "front" : "back",
          section: "S5x10",
          size: [5, Math.max(5, topY - 355), 10],
          center: new THREE.Vector3(x, 355 + Math.max(5, topY - 355) / 2, z),
          color: c.colors.gable,
          cutLength: Math.max(5, topY - 355),
          anglesKey: "angles.gableStudRake",
        }),
      );
    });
  });

  return members;
}
