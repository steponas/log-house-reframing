export const CONFIG = {
  mainHouse: {
    length: 1490,
    depth: 610,
    wallHeight: 350,
    roofPitchDeg: 47,
    logWallThickness: 20,
    eaveOverhang: 40,
  },
  extension: {
    width: 440,
    projection: 300,
    wallHeight: 320,
    roofPitchDeg: 25,
    eaveOverhang: 30,
  },
  crossGable: {
    width: 440,
    pitchDeg: 28,
    ridgeRunFromMainRidge: 46,
  },
  windows: {
    crossGable: {
      rectangular: {
        width: 80,
        height: 110,
        sideCenterX: 135,
        minClearanceAboveExtensionRoof: 18,
      },
      halfMoon: {
        width: 103,
        height: 50,
        gapAboveRectangularHeads: 20,
        frameThickness: 5,
      },
    },
  },
  timber: {
    S5x15: { width: 5, depth: 15 },
    S5x10: { width: 5, depth: 10 },
    D5x15: { width: 10, depth: 15 },
  },
  spacing: {
    studs: 60,
    rafters: 60,
  },
  chimneys: {
    size: 50,
    clearance: 5,
    centers: [-310, 190],
  },
  colors: {
    plates: "#4caf50",
    studs: "#e0c341",
    commonRafters: "#e07b39",
    ridges: "#d32f2f",
    structural: "#7e57c2",
    collarTies: "#26a69a",
    gable: "#9ccc65",
    windowFraming: "#5d4037",
    glazing: "#78c8ea",
    ghost: "#8899aa",
    chimney: "#b85c38",
  },
} as const;

export type TimberKey = keyof typeof CONFIG.timber;
