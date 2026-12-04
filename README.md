# Staircase Calculator

A React app for designing staircases and checking them against building codes. It calculates step geometry for straight, L-shaped, U-shaped and spiral stairs, and draws a dimensioned elevation and plan. It also renders an interactive 3D model.

## Live demo

- https://kristianmatreolsen.github.io/staircase-calculator/

## Features

- **Four stair types:** straight, L-shaped (90° turn on a landing), U-shaped (180° turn on a full-width landing) and spiral.
- **Automatic riser count:** picks the number of risers that satisfies every requirement of the selected code, and is closest to the code's comfort target. You can override the count.
- **Compliance checks** with the code clause behind each one. There are concrete suggestions when a design fails, such as the range of total going that works for a given rise.
- **2D drawings at true scale:** elevation (with the upper-floor slab, the minimum stairwell opening and the headroom line) and plan (tread numbering and walking line). Includes a title block and scale bar. You can export a PNG or print. The print layout uses a light, ink-friendly palette.
- **3D model** with treads, risers, stringers, handrails, landings and floor slabs. Drag to orbit, scroll to zoom. Works with touch.
- Inputs are validated per field and remembered between visits.

## Geometry conventions

All lengths are in millimetres.

| Term | Meaning |
|------|---------|
| `n` | number of risers. A flight with *k* risers has *k − 1* treads, because the top riser lands on the floor or landing above. |
| Riser `R` | `total rise / n` (all risers equal) |
| Going `G` | horizontal tread depth, nosing to nosing, measured on the walkline |
| Pitch | `atan(R / G)` |
| Step formula | `2R + G` |
| Total going | face of first riser to face of last riser = `(n − 1) × G` for a straight stair |
| L / U stairs | `n − 2` treads in total, split between the two flights |
| Spiral | going measured on the walkline. Headroom per turn = `(360° / rotation per tread) × R − tread thickness` |
| Stairwell opening | the slab underside must be at least the minimum headroom above the pitch line through the nosings |

## Building codes

Each code covers its most common stair category. Values live in [`src/config/buildingCodes.js`](src/config/buildingCodes.js).

| Code | Riser | Going | 2R + G | Width | Headroom | Other |
|------|-------|-------|--------|-------|----------|-------|
| TEK17 § 12-14, inside dwelling | – | ≥ 250 | 600–640 | ≥ 800 (+100 not straight) | ≥ 2000 | landing ≥ width; landing when rise > 3.3 m |
| TEK17 § 12-14, general | – | ≥ 250 | 600–640 | ≥ 900 (+100 not straight) | ≥ 2100 | as above |
| IRC 2021 R311.7 | ≤ 196.8 (7¾ in) | ≥ 254 (10 in) | – | ≥ 914 (36 in) | ≥ 2032 | flight rise ≤ 151 in; spiral: width 26 in, going 6¾ in at walkline, riser 9½ in, headroom 78 in |
| IBC 2021 § 1011 | 102–178 | ≥ 279 | – | ≥ 1118 (44 in) | ≥ 2032 | flight rise ≤ 12 ft |
| Approved Document K, private | 150–220 | 220–300 | 550–700 | – | ≥ 2000 | pitch ≤ 42° |
| DIN 18065, dwelling ≤ 2 units | 140–200 | 230–370 | 590–650 | ≥ 800 | ≥ 2000 | ≤ 18 risers per flight |
| DIN 18065, other buildings | 140–190 | 260–370 | 590–650 | ≥ 1000 | ≥ 2000 | ≤ 18 risers per flight |

Sources: TEK17 § 12-14 with guidance ([dibk.no](https://www.dibk.no/regelverk/byggteknisk-forskrift-tek17/12/iii/12-14)), the ICC International Residential Code and International Building Code (2021), Approved Document K (gov.uk), and DIN 18065.

> This is a planning aid. Always verify against the edition adopted locally and any project-specific requirements, such as occupant load, universal design or escape routes.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173/staircase-calculator/
npm test         # calculation tests (Node's built-in test runner)
npm run build    # production build in dist/
npm run preview
```

### GitHub Pages deployment

The workflow in `.github/workflows/gh-pages.yml` runs the tests, builds the app and publishes `dist/` to the `gh-pages` branch on every push to `main`.

## Project structure

```
src/
├── main.jsx                  # React bootstrap
├── App.jsx                   # State, toolbar, PNG export, persistence
├── config/
│   ├── buildingCodes.js      # Code limits, clause references, stair types
│   └── fields.js             # Input field definitions, defaults and validation
├── utils/
│   ├── calculations.js       # Geometry, compliance checks, recommendations
│   └── calculations.test.js  # Unit tests
├── components/
│   ├── Sidebar.jsx
│   ├── StairTypeSelector.jsx
│   ├── InputPanel.jsx
│   └── ResultsPanel.jsx
├── views/
│   ├── Blueprint2D.jsx       # SVG elevation and plan drawings
│   └── Model3D.jsx           # Three.js model
└── styles/
    └── app.css               # Design tokens, layout, print styles
```

## Technologies

React 18, Vite, Three.js.
