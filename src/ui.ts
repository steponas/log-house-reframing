import type * as THREE from "three";
import { cutListCsv, cutListRows } from "./cutlist";
import {
  formatCm,
  keyDimensionRows,
  layerKey,
  memberName,
  round,
  sectionLabel,
  type Layer,
  type Member,
} from "./geometry";
import { getLang, onLangChange, setLang, t, type Lang, type TranslationKey } from "./i18n";
import type { Measurement } from "./measure";

export interface UiApi {
  setMember(member: Member | undefined): void;
  setMeasurement(measurement: Measurement | undefined): void;
  setMeasureActive(active: boolean): void;
}

const ALL_LAYERS: [Layer, TranslationKey][] = [
  ["Ghost house", "layer.ghost"],
  ["Main roof", "layer.mainRoof"],
  ["End gables", "layer.endGables"],
  ["Extension walls", "layer.extWalls"],
  ["Extension roofs", "layer.extRoofs"],
  ["Cross gables", "layer.crossGables"],
];

const VIEWS: [TranslationKey, [number, number, number]][] = [
  ["view.front", [0, 360, 1500]],
  ["view.back", [0, 360, -1500]],
  ["view.left", [-1500, 360, 0]],
  ["view.right", [1500, 360, 0]],
  ["view.top", [0, 1700, 0.1]],
  ["view.iso", [1300, 900, 1300]],
];

type TabId = "info" | "dimensions" | "cutlist";

export function createUi(options: {
  members: Member[];
  camera: THREE.PerspectiveCamera;
  controls: { target: THREE.Vector3; update: () => void };
  onLayerChange: (layers: Set<Layer>, sides: Set<"front" | "back">) => void;
  onMeasureToggle: (active: boolean) => void;
  onClearMeasurements: () => void;
}): UiApi {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) throw new Error("Missing #app root.");

  const left = document.createElement("aside");
  left.className = "panel panel-left";
  const right = document.createElement("aside");
  right.className = "panel panel-right";
  const footer = document.createElement("footer");
  footer.className = "footer-note";
  const mobileBar = document.createElement("div");
  mobileBar.className = "mobile-bar";
  app.append(left, right, footer, mobileBar);

  // UI state survives full re-renders on language change.
  const layers = new Set<Layer>(ALL_LAYERS.map(([layer]) => layer));
  const sides = new Set<"front" | "back">(["front", "back"]);
  let measureActive = false;
  let activeTab: TabId = "info";
  let currentMember: Member | undefined;
  let lastMeasurement: Measurement | undefined;

  renderAll();
  onLangChange(renderAll);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && measureActive) {
      measureActive = false;
      options.onMeasureToggle(false);
      renderLeft();
    }
  });

  function renderAll(): void {
    document.title = t("app.title");
    document.documentElement.lang = getLang();
    footer.textContent = t("footer.disclaimer");
    renderMobileBar();
    renderLeft();
    renderRight();
  }

  function renderMobileBar(): void {
    mobileBar.innerHTML = `
      <button data-panel="left" class="${left.classList.contains("open") ? "active" : ""}">${t("mobile.controls")}</button>
      <button data-panel="right" class="${right.classList.contains("open") ? "active" : ""}">${t("mobile.details")}</button>
    `;
    mobileBar.querySelectorAll<HTMLButtonElement>("button").forEach((button) => {
      button.addEventListener("click", () => {
        const panel = button.dataset.panel === "left" ? left : right;
        const other = button.dataset.panel === "left" ? right : left;
        const willOpen = !panel.classList.contains("open");
        panel.classList.toggle("open", willOpen);
        other.classList.remove("open");
        renderMobileBar();
      });
    });
  }

  function renderLeft(): void {
    left.innerHTML = `
      <div class="panel-header">
        <h1>${t("app.heading")}</h1>
        <div class="lang-switch">
          <button data-lang="en" class="${getLang() === "en" ? "active" : ""}">EN</button>
          <button data-lang="lt" class="${getLang() === "lt" ? "active" : ""}">LT</button>
        </div>
      </div>
      <section><h2>${t("ui.layers")}</h2><div id="layer-controls"></div></section>
      <section><h2>${t("ui.sides")}</h2><div id="side-controls"></div></section>
      <section><h2>${t("ui.views")}</h2><div id="view-controls" class="button-grid"></div></section>
      <section><h2>${t("ui.tools")}</h2>
        <button id="measure-toggle" class="${measureActive ? "active" : ""}">${t(measureActive ? "ui.measureOn" : "ui.measureOff")}</button>
        <button id="clear-measurements">${t("ui.clearMeasurements")}</button>
      </section>
    `;

    left.querySelectorAll<HTMLButtonElement>(".lang-switch button").forEach((button) => {
      button.addEventListener("click", () => setLang(button.dataset.lang as Lang));
    });

    const layerControls = left.querySelector<HTMLDivElement>("#layer-controls");
    const sideControls = left.querySelector<HTMLDivElement>("#side-controls");
    const viewControls = left.querySelector<HTMLDivElement>("#view-controls");
    if (!layerControls || !sideControls || !viewControls) throw new Error("UI controls failed to initialize.");

    ALL_LAYERS.forEach(([layer, labelKey]) => {
      layerControls.append(
        toggle(t(labelKey), layers.has(layer), (checked) => {
          checked ? layers.add(layer) : layers.delete(layer);
          options.onLayerChange(layers, sides);
        }),
      );
    });
    (["front", "back"] as const).forEach((side) => {
      sideControls.append(
        toggle(t(`side.${side}`), sides.has(side), (checked) => {
          checked ? sides.add(side) : sides.delete(side);
          options.onLayerChange(layers, sides);
        }),
      );
    });

    VIEWS.forEach(([labelKey, position]) => {
      const button = document.createElement("button");
      button.textContent = t(labelKey);
      button.addEventListener("click", () => {
        options.camera.position.set(...position);
        options.controls.target.set(0, 350, 0);
        options.controls.update();
      });
      viewControls.append(button);
    });

    left.querySelector<HTMLButtonElement>("#measure-toggle")?.addEventListener("click", () => {
      measureActive = !measureActive;
      options.onMeasureToggle(measureActive);
      renderLeft();
    });
    left.querySelector<HTMLButtonElement>("#clear-measurements")?.addEventListener("click", options.onClearMeasurements);
  }

  function renderRight(): void {
    right.innerHTML = `
      <div class="tabs">
        <button data-tab="info" class="${activeTab === "info" ? "active" : ""}">${t("tab.info")}</button>
        <button data-tab="dimensions" class="${activeTab === "dimensions" ? "active" : ""}">${t("tab.dimensions")}</button>
        <button data-tab="cutlist" class="${activeTab === "cutlist" ? "active" : ""}">${t("tab.cutlist")}</button>
      </div>
      <section id="info" class="tab ${activeTab === "info" ? "active" : ""}"></section>
      <section id="dimensions" class="tab ${activeTab === "dimensions" ? "active" : ""}"></section>
      <section id="cutlist" class="tab ${activeTab === "cutlist" ? "active" : ""}"></section>
    `;

    right.querySelectorAll<HTMLButtonElement>(".tabs button").forEach((button) => {
      button.addEventListener("click", () => {
        activeTab = button.dataset.tab as TabId;
        right.querySelectorAll(".tabs button, .tab").forEach((node) => node.classList.remove("active"));
        button.classList.add("active");
        right.querySelector<HTMLElement>(`#${activeTab}`)?.classList.add("active");
      });
    });

    renderInfo();
    renderDimensions();
    renderCutList();
  }

  function renderInfo(): void {
    const info = right.querySelector<HTMLElement>("#info");
    if (!info) return;
    if (!currentMember) {
      info.innerHTML = `<p class="muted">${t("info.empty")}</p><div id="measure-readout"></div>`;
    } else {
      const m = currentMember;
      info.innerHTML = `
        <dl>
          <dt>${t("info.name")}</dt><dd>${memberName(m)}</dd>
          <dt>${t("info.layer")}</dt><dd>${t(layerKey(m.layer))}</dd>
          <dt>${t("info.section")}</dt><dd>${sectionLabel(m.section)}</dd>
          <dt>${t("info.cutLength")}</dt><dd>${formatCm(m.cutLength)}</dd>
          <dt>${t("info.angles")}</dt><dd>${m.anglesKey ? t(m.anglesKey, m.anglesParams) : t("info.anglesDefault")}</dd>
          <dt>${t("info.note")}</dt><dd>${m.noteKey ? t(m.noteKey) : t("info.noteDefault")}</dd>
        </dl>
        <div id="measure-readout"></div>
      `;
    }
    renderMeasureReadout();
  }

  function renderMeasureReadout(): void {
    const readout = right.querySelector<HTMLDivElement>("#measure-readout");
    if (!readout) return;
    if (!lastMeasurement) {
      readout.innerHTML = "";
      return;
    }
    readout.innerHTML = `
      <h2>${t("measure.last")}</h2>
      <dl>
        <dt>${t("measure.distance")}</dt><dd>${formatCm(lastMeasurement.distance)}</dd>
        <dt>${t("measure.delta")}</dt><dd>ΔX ${round(lastMeasurement.delta.x, 1)} / ΔY ${round(lastMeasurement.delta.y, 1)} / ΔZ ${round(lastMeasurement.delta.z, 1)}</dd>
      </dl>
    `;
  }

  function renderDimensions(): void {
    const target = right.querySelector<HTMLElement>("#dimensions");
    if (!target) return;
    target.innerHTML = `<table><thead><tr><th>${t("dim.col.label")}</th><th>${t("dim.col.computed")}</th><th>${t("dim.col.expected")}</th></tr></thead><tbody></tbody></table>`;
    const body = target.querySelector("tbody");
    keyDimensionRows().forEach((row) => {
      const tr = document.createElement("tr");
      const ok = Math.abs(row.value - row.expected) <= 0.5;
      tr.innerHTML = `<td>${t(row.labelKey)}</td><td class="${ok ? "ok" : "bad"}">${round(row.value, 1).toFixed(1)} ${row.unit}</td><td>${row.expected.toFixed(1)} ${row.unit}</td>`;
      body?.append(tr);
    });
  }

  function renderCutList(): void {
    const target = right.querySelector<HTMLElement>("#cutlist");
    if (!target) return;
    const rows = cutListRows(options.members);
    target.innerHTML = `
      <button id="copy-csv">${t("cut.copyCsv")}</button>
      <table><thead><tr><th>${t("cut.col.name")}</th><th>${t("cut.col.section")}</th><th>${t("cut.col.length")}</th><th>${t("cut.col.count")}</th><th>${t("cut.col.total")}</th></tr></thead><tbody></tbody></table>
      <p class="muted">${t("cut.footer")}</p>
    `;
    const body = target.querySelector("tbody");
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${t(row.nameKey)}</td><td>${sectionLabel(row.section)}</td><td>${row.length.toFixed(1)}</td><td>${row.count}</td><td>${row.totalM.toFixed(2)}</td>`;
      body?.append(tr);
    });
    target.querySelector<HTMLButtonElement>("#copy-csv")?.addEventListener("click", async () => {
      await navigator.clipboard.writeText(cutListCsv(rows));
    });
  }

  return {
    setMember(member: Member | undefined): void {
      currentMember = member;
      renderInfo();
    },
    setMeasurement(measurement: Measurement | undefined): void {
      lastMeasurement = measurement;
      renderMeasureReadout();
    },
    setMeasureActive(active: boolean): void {
      measureActive = active;
      renderLeft();
    },
  };
}

function toggle(label: string, checked: boolean, onChange: (checked: boolean) => void): HTMLLabelElement {
  const wrapper = document.createElement("label");
  wrapper.className = "toggle";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => onChange(input.checked));
  wrapper.append(input, document.createTextNode(label));
  return wrapper;
}
