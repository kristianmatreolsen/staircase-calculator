<div align="center">

# Staircase Calculator

**Design a staircase, check it against the building code, and get true-scale drawings and a 3D model, in the browser.**

[![Build and deploy](https://github.com/kristianmatreolsen/staircase-calculator/actions/workflows/gh-pages.yml/badge.svg)](https://github.com/kristianmatreolsen/staircase-calculator/actions/workflows/gh-pages.yml)
![Version](https://img.shields.io/badge/version-2.0.0-4fa8ef)
![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.160-000000?logo=threedotjs&logoColor=white)

### [▶ Open the live app](https://kristianmatreolsen.github.io/staircase-calculator/)

![L-shaped stair with balanced winders: plan view, results and compliance checks](docs/screenshots/hero-winders-plan.png)

</div>

---

## What it does

Enter the floor-to-floor height and the space you have. The calculator then:

1. **Chooses the number of risers** that satisfies every rule in the selected building code and is closest to its comfort target.
2. **Checks the design** against that code: riser, going, step formula, pitch, width, landings, flight height, headroom, winders, open risers and nosings. Each check cites its clause.
3. **Suggests fixes** with real numbers when something fails, for example *"15 risers of 180 mm → total going 3500–3920 mm"*.
4. **Draws it** as a dimensioned elevation (or a section along the walkline) and a plan, at true scale, ready to print or save as PNG.
5. **Builds a 3D model** you can orbit, with treads, risers, stringers, handrails, newels and floor slabs.

## Stair types

| | Variants | Direction |
|---|---|---|
| **Straight** | single flight · with mid-landing | — |
| **L-shaped** (quarter turn) | with landing · with **winders** | left / right |
| **U-shaped** (half turn) | with landing · with **winders** | left / right |
| **Spiral** | central column | clockwise / anticlockwise |

**Winders** are "balanced": every tread has the same going on the walkline, and the narrowing is spread over the treads nearest the turn instead of all meeting at the newel post. The calculator picks the smallest balancing zone that still meets the code's minimum on the inner side.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/3d-u-winders.png" alt="3D model of a U-shaped stair with winders" /></td>
    <td width="50%"><img src="docs/screenshots/3d-spiral.png" alt="3D model of a spiral stair" /></td>
  </tr>
  <tr>
    <td align="center"><sub>U-shaped stair with balanced winders</sub></td>
    <td align="center"><sub>Spiral stair: rotation chosen for going and headroom</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/elevation-straight.png" alt="Elevation drawing with stairwell opening and headroom" /></td>
    <td width="50%"><img src="docs/screenshots/compliance-suggestions.png" alt="Failing design with suggestions" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Elevation with upper floor slab, minimum opening and headroom</sub></td>
    <td align="center"><sub>Too short for the IRC: what fails, and what would work</sub></td>
  </tr>
</table>

## Built for real use

- 🇳🇴 🇬🇧 **English and Norwegian**, using the terms of the trade (opptrinn, inntrinn, ganglinje, repos …)
- 📏 **Millimetres or inches.** Imperial values are shown in fractions to 1/16″, and all calculations stay in mm.
- 🌗 **Light and dark theme** that follows your system, or set manually. Drawings print on a light, ink-friendly palette.
- 🪵 **Floor finishes and tread details:** floor finish above and below, open or closed risers, tread thickness and nosing projection.
- 📐 **Measuring grid:** 100 mm / 1 m lines (3″ / 1 ft in imperial) with the origin at the lower floor and first riser, labelled axes, and a matching scale bar. Also shown on the 3D floor, and can be switched off.
- 🔍 **Zoom and pan** on the drawings, **PNG export** and **print**
- 📱 **Responsive:** three columns on wide screens with results always visible, and stacks on phones.
- 💾 **Remembers** your inputs and settings between visits.

<table>
  <tr>
    <td width="72%"><img src="docs/screenshots/light-norwegian-plan.png" alt="Norwegian interface in light theme" /></td>
    <td width="28%"><img src="docs/screenshots/mobile.png" alt="Mobile layout" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Norwegian, light theme: U-shaped stair with landing</sub></td>
    <td align="center"><sub>Mobile</sub></td>
  </tr>
</table>

## Building codes

| Code | Riser | Going | 2R + G | Width | Headroom | Also checked |
|------|-------|-------|--------|-------|----------|--------------|
| **TEK17 § 12-14**, inside dwelling | – | ≥ 250 | 600–640 | ≥ 800 (+100 winders/spiral) | ≥ 2000 | landing ≥ width, ≥ 1.8 m in straight stairs · landing when rise > 3.3 m · inner walkline ≥ 150 · openings ≤ 100 |
| **TEK17 § 12-14**, general | – | ≥ 250 | 600–640 | ≥ 900 (+100) | ≥ 2100 | as above |
| **IRC 2021** R311.7 | ≤ 7¾″ | ≥ 10″ | – | ≥ 36″ | ≥ 6′8″ | flight ≤ 151″ · winders ≥ 6″ at narrow end · nosing ¾–1¼″ · open risers 4″ sphere · spiral rules |
| **IBC 2021** § 1011 | 4–7″ | ≥ 11″ | – | ≥ 44″ | ≥ 80″ | flight ≤ 12′ · winders 11″ at walkline / 10″ minimum |
| **Approved Document K**, private | 150–220 | 220–300 | 550–700 | – | ≥ 2000 | pitch ≤ 42° · tapered treads ≥ 50 at the narrow end · open risers 100 sphere, 16 overlap |
| **DIN 18065**, dwelling ≤ 2 units | 140–200 | 230–370 | 590–650 | ≥ 800 | ≥ 2000 | ≤ 18 risers per flight · open risers ≤ 120 |
| **DIN 18065**, other buildings | 140–190 | 260–370 | 590–650 | ≥ 1000 | ≥ 2000 | as above |

<sub>Millimetres unless marked. Sources: [TEK17 § 12-14 with guidance (DiBK)](https://www.dibk.no/regelverk/byggteknisk-forskrift-tek17/12/iii/12-14), ICC International Residential Code and International Building Code 2021, Approved Document K (gov.uk), DIN 18065. Checks whose value could not be confirmed against the published text are marked as advisory. The values live in [`src/config/buildingCodes.js`](src/config/buildingCodes.js).</sub>

> [!IMPORTANT]
> This is a planning aid, not a substitute for the regulations. Verify against the edition adopted locally and any project-specific requirements, such as occupant load, universal design or escape routes.

## How the maths works

| Term | Definition |
|------|------------|
| Risers `n` | A flight with *k* risers has *k − 1* treads, because the top riser lands on the floor or landing above. |
| Riser `R` | finished rise / `n`, where finished rise = measured rise − finish below + finish above |
| Going `G` | horizontal tread depth, nosing to nosing, measured on the walkline |
| Pitch | `atan(R / G)`, and the step formula is `2R + G` |
| Landing stairs | `n − 2` treads in total, split between the flights |
| Winders | Walkline at a constant distance from the inner edge (arcs around the newels). `G = walkline length / (n − 1)`. Each nosing line passes through its walkline point. |
| Spiral | Going on the walkline. Headroom per turn = `(360° / rotation per tread) × R − tread thickness`. |
| Stairwell opening | The slab underside must be at least the minimum headroom above the pitch line through the nosings. |
| Open risers | opening = `R − tread thickness` |

The automatic riser count tries every possible count. It picks the one with the fewest failed requirements, then the smallest violation, then the closest fit to the code's comfort target.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173/staircase-calculator/
npm test         # calculation tests (Node's built-in test runner, no extra dependencies)
npm run build    # production build in dist/
npm run preview  # serve the production build
```

### Deployment

[`.github/workflows/gh-pages.yml`](.github/workflows/gh-pages.yml) runs the tests and the build on every pull request. On every push to `main` it also publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves. It can also be started manually from the Actions tab.

## Project structure

```
src/
├── App.jsx                   # State, settings, layout, toolbar, export
├── i18n.js                   # English / Norwegian strings
├── config/
│   ├── buildingCodes.js      # Code limits, clause references, stair families
│   └── fields.js             # Input fields, defaults and validation
├── utils/
│   ├── calculations.js       # Geometry, compliance checks, recommendations
│   ├── winders.js            # Balanced winder geometry
│   ├── units.js              # mm / inch formatting and conversion
│   └── calculations.test.js  # Unit tests
├── components/               # Sidebar, type selector, inputs, results
├── views/
│   ├── Blueprint2D.jsx       # SVG elevation, section and plan drawings
│   ├── ZoomPan.jsx           # Zoom and pan for the drawings
│   └── Model3D.jsx           # Three.js model
└── styles/app.css            # Design tokens (light / dark), layout, print
```

Screenshots in this README are in [`docs/screenshots/`](docs/screenshots/).
