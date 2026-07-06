import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import "./style.css";
import { assemblyCounts } from "./cutlist";
import { generateCrossGables } from "./framing/crossGable";
import { generateEndGables } from "./framing/endGables";
import { generateExtensionRoof } from "./framing/extensionRoof";
import { generateExtensionWalls } from "./framing/extensionWalls";
import { generateGhostHouse } from "./framing/ghost";
import { generateMainRoof } from "./framing/mainRoof";
import { type Layer, type Member } from "./geometry";
import { onLangChange } from "./i18n";
import { MeasureTool } from "./measure";
import { Picker } from "./picking";
import { createUi } from "./ui";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("Missing #app root.");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#dfe3e8");

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 5000);
camera.position.set(1300, 900, 1300);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
app.append(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 350, 0);
controls.enableDamping = true;
controls.update();

scene.add(new THREE.HemisphereLight("#ffffff", "#778899", 1.6));
const sun = new THREE.DirectionalLight("#ffffff", 1.2);
sun.position.set(600, 1100, 700);
scene.add(sun);

const grid = new THREE.GridHelper(1800, 36, "#9aa4af", "#c6ccd2");
scene.add(grid);

const members: Member[] = [
  ...generateGhostHouse(),
  ...generateMainRoof(),
  ...generateEndGables(),
  ...generateExtensionWalls(),
  ...generateExtensionRoof(),
  ...generateCrossGables(),
];
members.forEach((member) => scene.add(member.mesh));

const measure = new MeasureTool(camera, renderer.domElement, members, (measurement) => ui.setMeasurement(measurement));
scene.add(measure.group);

const ui = createUi({
  members,
  camera,
  controls,
  onLayerChange: applyVisibility,
  onMeasureToggle: (active) => measure.setActive(active),
  onClearMeasurements: () => measure.clear(),
});

const picker = new Picker(camera, renderer.domElement, members, (member) => ui.setMember(member));

onLangChange(() => measure.redraw());

renderer.domElement.addEventListener("pointermove", (event) => measure.handleMove(event));
renderer.domElement.addEventListener("pointerdown", (event) => {
  if (measure.handleClick(event)) return;
  picker.handleClick(event);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

applyVisibility(
  new Set<Layer>(["Ghost house", "Main roof", "End gables", "Extension walls", "Extension roofs", "Cross gables"]),
  new Set(["front", "back"]),
);

console.info("Member counts by assembly", assemblyCounts(members));
animate();

function applyVisibility(activeLayers: Set<Layer>, activeSides: Set<"front" | "back">): void {
  members.forEach((member) => {
    const sideVisible = member.side === "both" || activeSides.has(member.side);
    member.mesh.visible = activeLayers.has(member.layer) && sideVisible;
  });
}

function animate(): void {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
