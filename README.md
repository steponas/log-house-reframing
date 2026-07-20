# Log House Framing 3D

Browser-based 3D framing reference for a log house roof rebuild. It models the main 47 degree roof, two 25 degree ground-floor extension roofs, and two 28 degree cross gables with a 46 cm run from the main ridge to the cross-gable ridge. Each gable has valleys, trimmers, headers, cheek walls, and a symmetric window trio: two 80 x 110 cm rectangular windows below a centered 103 x 50 cm half-moon window. It also includes member picking, snap-to-corner measuring, key dimensions, and a generated cut list.

## Run

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npx tsc --noEmit
npm run build
```

## Notes

All dimensions in the app, code, and cut list are centimeters. This is a geometric reference for measurement and material takeoff only, not a structural engineering design. Have member sizing, connections, and load paths verified structurally before construction.

Rake overhangs are excluded from the framed model and cut list. They are assumed to be built later with battens.
