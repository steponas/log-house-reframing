import * as THREE from "three";
import { CONFIG, type TimberKey } from "./config";
import { t, type TranslationKey } from "./i18n";

export type Layer =
  | "Ghost house"
  | "Main roof"
  | "End gables"
  | "Extension walls"
  | "Extension roofs"
  | "Cross gables";

export type Side = "front" | "back" | "both";

export interface NameParams {
  index?: number;
  x?: number;
  z?: number;
  offset?: number;
  pos?: "left" | "right" | "front" | "back";
}

export interface Member {
  mesh: THREE.Mesh;
  nameKey: TranslationKey;
  nameParams?: NameParams;
  section: TimberKey;
  cutLength: number;
  anglesKey?: TranslationKey;
  anglesParams?: Record<string, string | number>;
  noteKey?: TranslationKey;
  layer: Layer;
  assembly: string;
  side: Side;
  includeInCutList?: boolean;
}

const LAYER_KEYS: Record<Layer, TranslationKey> = {
  "Ghost house": "layer.ghost",
  "Main roof": "layer.mainRoof",
  "End gables": "layer.endGables",
  "Extension walls": "layer.extWalls",
  "Extension roofs": "layer.extRoofs",
  "Cross gables": "layer.crossGables",
};

export function layerKey(layer: Layer): TranslationKey {
  return LAYER_KEYS[layer];
}

/** Full display name in the active language, e.g. "Main common rafter #14 — front". */
export function memberName(member: Member): string {
  let name = t(member.nameKey);
  const p = member.nameParams;
  if (p?.index !== undefined) name += ` #${p.index}`;
  if (p?.pos) name += `, ${t(`pos.${p.pos}`)}`;
  if (p?.x !== undefined) name += `, x=${p.x}`;
  if (p?.z !== undefined) name += `, z=${p.z}`;
  if (p?.offset !== undefined) name += ` (${t("word.offset")} ${p.offset})`;
  if (member.side !== "both") name += ` — ${t(`pos.${member.side}`)}`;
  return name;
}

/** Grouped (cut-list) name in the active language, without index/side/position suffixes. */
export function memberGroupName(member: Member): string {
  return t(member.nameKey);
}

export interface DerivedGeometry {
  mainRidgeHeight: number;
  mainCommonSlope: number;
  mainCommonWithOverhang: number;
  crossRidgeHeight: number;
  crossRakeBottomHeight: number;
  crossRidgeMeetZ: number;
  crossRidgeLength: number;
  valleyLength: number;
  valleyPlanAngle: number;
  valleySlopeAngle: number;
  crossCommon: number;
  extensionRidgeHeight: number;
  extensionCommon: number;
  extensionRafterWithOverhang: number;
  extensionLogWallCrossX: number;
}

export interface DimensionRow {
  labelKey: TranslationKey;
  value: number;
  expected: number;
  unit: string;
}

const xAxis = new THREE.Vector3(1, 0, 0);
const yAxis = new THREE.Vector3(0, 1, 0);

export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function round(value: number, digits = 1): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function derivedGeometry(): DerivedGeometry {
  const mainHalfDepth = CONFIG.mainHouse.depth / 2;
  const extensionHalfWidth = CONFIG.extension.width / 2;
  const mainPitch = degToRad(CONFIG.mainHouse.roofPitchDeg);
  const crossPitch = degToRad(CONFIG.crossGable.pitchDeg);
  const extensionPitch = degToRad(CONFIG.extension.roofPitchDeg);
  const mainRidgeHeight = CONFIG.mainHouse.wallHeight + mainHalfDepth * Math.tan(mainPitch);
  const crossRidgeMeetZ = CONFIG.crossGable.ridgeRunFromMainRidge;
  const crossRidgeHeight =
    CONFIG.mainHouse.wallHeight + (mainHalfDepth - crossRidgeMeetZ) * Math.tan(mainPitch);
  const crossRakeBottomHeight = crossRidgeHeight - extensionHalfWidth * Math.tan(crossPitch);
  const crossRidgeLength = mainHalfDepth - crossRidgeMeetZ;
  const lowerValleyZ =
    mainHalfDepth - (crossRakeBottomHeight - CONFIG.mainHouse.wallHeight) / Math.tan(mainPitch);
  const valleyLength = new THREE.Vector3(0, crossRidgeHeight, crossRidgeMeetZ).distanceTo(
    new THREE.Vector3(extensionHalfWidth, crossRakeBottomHeight, lowerValleyZ),
  );
  const valleyPlanRun = Math.hypot(extensionHalfWidth, lowerValleyZ - crossRidgeMeetZ);

  return {
    mainRidgeHeight,
    mainCommonSlope: mainHalfDepth / Math.cos(mainPitch),
    mainCommonWithOverhang:
      (mainHalfDepth + CONFIG.mainHouse.eaveOverhang) / Math.cos(mainPitch),
    crossRidgeHeight,
    crossRakeBottomHeight,
    crossRidgeMeetZ,
    crossRidgeLength,
    valleyLength,
    valleyPlanAngle: Math.atan2(lowerValleyZ - crossRidgeMeetZ, extensionHalfWidth),
    valleySlopeAngle: Math.atan2(crossRidgeHeight - crossRakeBottomHeight, valleyPlanRun),
    crossCommon: extensionHalfWidth / Math.cos(crossPitch),
    extensionRidgeHeight: CONFIG.extension.wallHeight + extensionHalfWidth * Math.tan(extensionPitch),
    extensionCommon: extensionHalfWidth / Math.cos(extensionPitch),
    extensionRafterWithOverhang:
      (extensionHalfWidth + CONFIG.extension.eaveOverhang) / Math.cos(extensionPitch),
    extensionLogWallCrossX:
      extensionHalfWidth -
      (CONFIG.mainHouse.wallHeight - CONFIG.extension.wallHeight) / Math.tan(extensionPitch),
  };
}

export function keyDimensionRows(): DimensionRow[] {
  const d = derivedGeometry();
  const rows: [TranslationKey, number, number][] = [
    ["dim.mainRidge", d.mainRidgeHeight, 677.1],
    ["dim.mainCommon", d.mainCommonSlope, 447.2],
    ["dim.mainCommonOverhang", d.mainCommonWithOverhang, 505.9],
    ["dim.crossRidge", d.crossRidgeHeight, 627.7],
    ["dim.crossRidgeMeet", d.crossRidgeMeetZ, 46.0],
    ["dim.crossRakeBottom", d.crossRakeBottomHeight, 510.8],
    ["dim.crossRidgeRun", d.crossRidgeLength, 259.0],
    ["dim.valleyLength", d.valleyLength, 272.0],
    ["dim.crossCommon", d.crossCommon, 249.2],
    ["dim.extRidge", d.extensionRidgeHeight, 422.6],
    ["dim.extCommon", d.extensionCommon, 242.7],
    ["dim.extRafterOverhang", d.extensionRafterWithOverhang, 275.9],
    ["dim.extCrossX", d.extensionLogWallCrossX, 155.7],
  ];
  return rows.map(([labelKey, value, expected]) => ({ labelKey, value, expected, unit: "cm" }));
}

export function mainRoofYAtZ(absZ: number): number {
  const halfDepth = CONFIG.mainHouse.depth / 2;
  return CONFIG.mainHouse.wallHeight + (halfDepth - absZ) * Math.tan(degToRad(CONFIG.mainHouse.roofPitchDeg));
}

export interface ChimneyExclusionZone {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Chimney masonry plus clearance exclusion intervals (shared by main roof and ghost). */
export function chimneyExclusionZones(): ChimneyExclusionZone[] {
  const { size, clearance, centers } = CONFIG.chimneys;
  const halfFootprint = size / 2;
  const extent = halfFootprint + clearance;
  return centers.map((center) => ({
    minX: center - extent,
    maxX: center + extent,
    minZ: -extent,
    maxZ: extent,
  }));
}

/** The chimney exclusion zone (if any) that a 5 cm-wide rafter band at x intersects. */
export function chimneyZoneForRafterBand(x: number): ChimneyExclusionZone | undefined {
  const halfWidth = CONFIG.timber.S5x15.width / 2;
  return chimneyExclusionZones().find(
    (zone) => x + halfWidth >= zone.minX && x - halfWidth <= zone.maxX,
  );
}

export function sectionLabel(section: TimberKey): string {
  return t(`section.${section}`);
}

export function material(color: string, transparent = false, opacity = 1): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({
    color,
    transparent,
    opacity,
  });
}

export function axisBoxMember(options: {
  nameKey: TranslationKey;
  nameParams?: NameParams;
  layer: Layer;
  assembly: string;
  side?: Side;
  section: TimberKey;
  size: [number, number, number];
  center: THREE.Vector3;
  color: string;
  cutLength: number;
  anglesKey?: TranslationKey;
  anglesParams?: Record<string, string | number>;
  noteKey?: TranslationKey;
  transparent?: boolean;
  opacity?: number;
  includeInCutList?: boolean;
}): Member {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(options.size[0], options.size[1], options.size[2]),
    material(options.color, options.transparent, options.opacity),
  );
  mesh.position.copy(options.center);
  const member = makeMember(mesh, options);
  return member;
}

export function beamMember(options: {
  nameKey: TranslationKey;
  nameParams?: NameParams;
  layer: Layer;
  assembly: string;
  side?: Side;
  section: TimberKey;
  start: THREE.Vector3;
  end: THREE.Vector3;
  color: string;
  roll?: number;
  anglesKey?: TranslationKey;
  anglesParams?: Record<string, string | number>;
  noteKey?: TranslationKey;
  cutLength?: number;
  includeInCutList?: boolean;
}): Member {
  const section = CONFIG.timber[options.section];
  const length = options.start.distanceTo(options.end);
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(length, section.width, section.depth),
    material(options.color),
  );
  const direction = options.end.clone().sub(options.start).normalize();
  const ey = new THREE.Vector3().crossVectors(yAxis, direction);
  if (ey.lengthSq() < 1e-8) {
    ey.crossVectors(xAxis, direction);
  }
  ey.normalize();
  const ez = new THREE.Vector3().crossVectors(direction, ey).normalize();
  const basis = new THREE.Matrix4().makeBasis(direction, ey, ez);
  const align = new THREE.Quaternion().setFromRotationMatrix(basis);
  const roll = new THREE.Quaternion().setFromAxisAngle(xAxis, options.roll ?? 0);
  mesh.quaternion.copy(align.multiply(roll));
  mesh.position.copy(options.start).add(options.end).multiplyScalar(0.5);
  return makeMember(mesh, { ...options, cutLength: options.cutLength ?? length });
}

/**
 * A face-plane half-ellipse, used either as the curved timber head or as a glazing pane.
 * The origin is the center of its flat springline; depth is normal to the gable face.
 */
export function halfMoonFaceMember(options: {
  nameKey: TranslationKey;
  layer: Layer;
  assembly: string;
  side: Side;
  section: TimberKey;
  width: number;
  height: number;
  bandThickness?: number;
  depth: number;
  originX: number;
  springlineY: number;
  faceZ: number;
  sideSign: 1 | -1;
  color: string;
  transparent?: boolean;
  opacity?: number;
  cutLength?: number;
  anglesKey?: TranslationKey;
  noteKey?: TranslationKey;
  includeInCutList?: boolean;
}): Member {
  const shape = halfEllipseShape(options.width, options.height, options.bandThickness);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: options.depth,
    bevelEnabled: false,
    curveSegments: 32,
  });
  const faceMaterial = material(options.color, options.transparent, options.opacity);
  faceMaterial.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(geometry, faceMaterial);
  mesh.position.set(
    options.originX,
    options.springlineY,
    options.faceZ - (options.sideSign * options.depth) / 2,
  );
  if (options.sideSign < 0) mesh.rotation.y = Math.PI;

  return makeMember(mesh, {
    ...options,
    cutLength: options.cutLength ?? halfEllipseLength(options.width / 2, options.height),
  });
}

function halfEllipseShape(width: number, height: number, bandThickness?: number): THREE.Shape {
  const outerRadiusX = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-outerRadiusX, 0);

  for (let index = 1; index <= 32; index += 1) {
    const angle = Math.PI - (index * Math.PI) / 32;
    shape.lineTo(outerRadiusX * Math.cos(angle), height * Math.sin(angle));
  }

  if (!bandThickness) return shape;

  const innerRadiusX = outerRadiusX - bandThickness;
  const innerHeight = height - bandThickness;
  if (innerRadiusX <= 0 || innerHeight <= 0) {
    throw new Error("Half-moon frame thickness must be smaller than its outer dimensions.");
  }

  shape.lineTo(innerRadiusX, 0);
  for (let index = 1; index <= 32; index += 1) {
    const angle = (index * Math.PI) / 32;
    shape.lineTo(innerRadiusX * Math.cos(angle), innerHeight * Math.sin(angle));
  }
  shape.lineTo(-outerRadiusX, 0);
  return shape;
}

function halfEllipseLength(radiusX: number, radiusY: number): number {
  let length = 0;
  let previous = new THREE.Vector2(-radiusX, 0);
  for (let index = 1; index <= 64; index += 1) {
    const angle = Math.PI - (index * Math.PI) / 64;
    const point = new THREE.Vector2(radiusX * Math.cos(angle), radiusY * Math.sin(angle));
    length += point.distanceTo(previous);
    previous = point;
  }
  return length;
}

function makeMember(
  mesh: THREE.Mesh,
  options: {
    nameKey: TranslationKey;
    nameParams?: NameParams;
    layer: Layer;
    assembly: string;
    side?: Side;
    section: TimberKey;
    cutLength: number;
    anglesKey?: TranslationKey;
    anglesParams?: Record<string, string | number>;
    noteKey?: TranslationKey;
    includeInCutList?: boolean;
  },
): Member {
  const member: Member = {
    mesh,
    nameKey: options.nameKey,
    nameParams: options.nameParams,
    section: options.section,
    cutLength: options.cutLength,
    anglesKey: options.anglesKey,
    anglesParams: options.anglesParams,
    noteKey: options.noteKey,
    layer: options.layer,
    assembly: options.assembly,
    side: options.side ?? "both",
    includeInCutList: options.includeInCutList,
  };
  mesh.userData.member = member;
  return member;
}

export function layoutPositions(start: number, end: number, spacing: number): number[] {
  const positions: number[] = [];
  const min = Math.min(start, end);
  const max = Math.max(start, end);
  for (let p = min; p <= max + 0.001; p += spacing) {
    positions.push(round(p, 4));
  }
  if (Math.abs(positions[positions.length - 1] - max) > 0.001) {
    positions.push(max);
  }
  return start <= end ? positions : positions.reverse();
}

export function mainRafterPositions(): number[] {
  const halfLength = CONFIG.mainHouse.length / 2;
  return layoutPositions(-halfLength + 2.5, halfLength - 2.5, CONFIG.spacing.rafters);
}

export function centerOutPositions(half: number, spacing: number, includeCenter = true): number[] {
  const positions = includeCenter ? [0] : [];
  for (let p = spacing; p < half; p += spacing) {
    positions.unshift(-p);
    positions.push(p);
  }
  if (!positions.includes(-half)) positions.unshift(-half);
  if (!positions.includes(half)) positions.push(half);
  return positions;
}

export function formatCm(value: number): string {
  return `${round(value, 1).toFixed(1)} cm`;
}
