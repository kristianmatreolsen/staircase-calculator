<div align="center">

# Staircase Calculator

**Design a staircase, check it against the building code, and get true-scale drawings and a 3D model, in the browser.**

[![Build and deploy](https://github.com/kristianmatreolsen/staircase-calculator/actions/workflows/gh-pages.yml/badge.svg)](https://github.com/kristianmatreolsen/staircase-calculator/actions/workflows/gh-pages.yml)
![Version](https://img.shields.io/badge/version-2.2.0-4fa8ef)
[![License: MIT](https://img.shields.io/badge/license-MIT-3ccb7f)](LICENSE)
![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.160-000000?logo=threedotjs&logoColor=white)

### [▶ Open the live app](https://kristianmatreolsen.github.io/staircase-calculator/)

[English](https://kristianmatreolsen.github.io/staircase-calculator/) · [Norsk](https://kristianmatreolsen.github.io/staircase-calculator/no/) · [Svenska](https://kristianmatreolsen.github.io/staircase-calculator/sv/) · [Dansk](https://kristianmatreolsen.github.io/staircase-calculator/da/) · [Deutsch](https://kristianmatreolsen.github.io/staircase-calculator/de/)

![L-shaped stair with balanced winders: plan view, results and compliance checks](docs/screenshots/hero-winders-plan.png)

</div>

---

## What it does

Enter the floor-to-floor height and the space you have. The calculator then:

1. **Chooses the number of risers** that satisfies every rule in the selected building code and is closest to its comfort target.
2. **Checks the design** against that code: riser, going, step formula, pitch, width, landings, flight height, headroom, winders, open risers and nosings. Each check cites its clause.
3. **Suggests fixes** with real numbers when something fails, for example *"15 risers of 180 mm → total going 3500–3920 mm"*.
4. **Draws it** as a dimensioned elevation (or a section along the walkline) and a plan, ready to print at a true scale (1:20, 1:50 …) or export as PNG, SVG or DXF for CAD.
5. **Builds a 3D model** you can orbit, with treads, risers, stringers, handrails, newels and floor slabs.
6. **Makes a build sheet** with a cut list, stringer layout (framing-square settings), templates for every winder tread, and where the floor above must be open.
7. **Shares the design** as a link: the whole stair is stored in the URL.

## In other languages

- 🇳🇴 **[Trappekalkulator](https://kristianmatreolsen.github.io/staircase-calculator/no/)** – gratis kalkulator for å beregne trapp etter TEK17: antall trinn, opptrinn og inntrinn, trappeformelen, svingte trinn og spiraltrapp, med tegninger, 3D-modell og kappliste.
- 🇸🇪 **[Trappräknare](https://kristianmatreolsen.github.io/staircase-calculator/sv/)** – räkna ut trappa: antal steg, steghöjd och stegdjup, med ritningar och 3D-modell.
- 🇩🇰 **[Trappeberegner](https://kristianmatreolsen.github.io/staircase-calculator/da/)** – beregn trappe efter BR18: antal trin, stigning og grund, med tegninger og 3D-model.
- 🇩🇪 **[Treppenrechner](https://kristianmatreolsen.github.io/staircase-calculator/de/)** – Treppe berechnen nach DIN 18065: Stufenanzahl, Steigung und Auftritt, mit Zeichnungen und 3D-Modell.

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

## From design to build

The **Build sheet** view turns the design into what you need on site:

- **Cut list:** treads, riser boards, stringers, landing, handrail length and balusters, with sizes.
- **Stringer layout:** framing-square settings (rise / run) per flight, board length and width, and how much to drop the first step.
- **Winder templates:** the outline of every tapered tread with all edge lengths, ready to mark out. Spiral stairs get the tread template too.
- **Stairwell opening:** which treads and landings need the floor above to be open for headroom, also shaded on the plan.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/build-sheet.png" alt="Build sheet with cut list and stringer layout" /></td>
    <td width="50%"><img src="docs/screenshots/winder-templates.png" alt="Templates for winder treads" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Cut list and stringer layout</sub></td>
    <td align="center"><sub>Templates for the tapered winder treads</sub></td>
  </tr>
</table>

Drawings print at a **true scale** on A4 or A3. The largest standard scale that fits is chosen automatically, and you can pick another. **DXF export** gives architects the plan or elevation in millimetres, with layers, in their CAD tool.

## Built for real use

- 🇳🇴 🇬🇧 **English and Norwegian**, using the terms of the trade (opptrinn, inntrinn, ganglinje, repos …)
- 📏 **Millimetres or inches.** Imperial values are shown in fractions to 1/16″, and all calculations stay in mm.
- 🌗 **Light and dark theme** that follows your system, or set manually. Drawings print on a light, ink-friendly palette.
- 🪵 **Floor finishes and tread details:** floor finish above and below, upper floor thickness, open or closed risers, tread thickness and nosing projection.
- 🛡️ **Handrails and guards:** handrail height, guard height and the largest guard opening, checked against each code.
- 🔗 **Share links:** the URL always holds the current design, and there's a button to copy it.
- 📐 **Measuring grid:** 100 mm / 1 m lines (3″ / 1 ft in imperial) with the origin at the lower floor and first riser, labelled axes, and a matching scale bar. Also shown on the 3D floor, and can be switched off.
- 🔍 **Zoom and pan** on the drawings, **PNG, SVG and DXF export**, and **true-scale printing**
- ⚡ **Fast first load:** the 3D engine is downloaded only when you open the 3D view.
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

| Code | Riser | Going | 2R + G | Width | Headroom | Handrail / guard / opening | Also checked |
|------|-------|-------|--------|-------|----------|----------------------------|--------------|
| **TEK17**, inside dwelling | – | ≥ 250 | 600–640 | ≥ 800 (+100 winders/spiral) | ≥ 2000 | 800–900 / ≥ 1000 / ≤ 100 | landing ≥ width, ≥ 1.8 m in straight stairs · landing when rise > 3.3 m · inner walkline ≥ 150 |
| **TEK17**, general | – | ≥ 250 | 600–640 | ≥ 900 (+100) | ≥ 2100 | as above | as above |
| **TEK17**, main stair, several dwellings | – | ≥ 250 | 600–640 | ≥ 1100 (+100) | ≥ 2100 | as above | contrast marking, 1.5 m floor landings (listed to verify) |
| **TEK17**, universal design | – | ≥ 250 | 600–640 | ≥ 1200 | ≥ 2100 | as above | handrail extensions, warning zones (listed to verify) |
| **Sweden** BFS 2024:9 | – | ≥ 250 ᵃ | – | – | ≥ 2000 | – / ≥ 900 ᵃ / ≤ 100 | open risers ≤ 100 · landing ≥ 1300 ᵃ |
| **Denmark** BR18, common access (housing / other) | ≤ 180 | ≥ 250 / ≥ 280 | – | ≥ 1000 | ≥ 2100 | – / ≥ 900 / ≤ 89 ᵃ | spiral going ≥ 200 |
| **IRC 2021** R311.7 | ≤ 7¾″ | ≥ 10″ | – | ≥ 36″ | ≥ 6′8″ | 34–38″ / ≥ 36″ / 4″ | flight ≤ 151″ · winders ≥ 6″ at narrow end · nosing ¾–1¼″ · open risers 4″ sphere · spiral rules |
| **IBC 2021** § 1011 | 4–7″ | ≥ 11″ | – | ≥ 44″ | ≥ 80″ | 34–38″ / ≥ 42″ / 4″ | flight ≤ 12′ · winders 11″ at walkline / 10″ minimum · nosing ≤ 1¼″ |
| **Approved Document K**, private | 150–220 | 220–300 | 550–700 | – | ≥ 2000 | 900–1000 / ≥ 900 / ≤ 100 | pitch ≤ 42° · tapered treads ≥ 50 at the narrow end · open risers 100 sphere, 16 overlap |
| **DIN 18065**, dwelling ≤ 2 units | 140–200 | 230–370 | 590–650 | ≥ 800 | ≥ 2000 | 800–1150 / ≥ 900 / – | going + nosing ≥ 260 · open stairs: nosing ≥ 30 · winders ≥ 50 at the narrow end |
| **DIN 18065**, other buildings | 140–190 | 260–370 | 590–650 | ≥ 1000 | ≥ 2000 | 800–1150 / ≥ 900 / ≤ 120 | ≤ 18 risers per flight · open stairs: gap ≤ 120, nosing ≥ 30 · winders ≥ 100 at the narrow end |

<sub>Millimetres unless marked. ᵃ = guidance, checked as advisory. Sweden's binding rules (BFS 2024:9, from July 2025) set no riser, going or width dimensions; the values shown are Boverket's former general advice. BR18 regulates stairs in common access routes only, not stairs inside a single dwelling. Sources: [TEK17 §§ 12-14 and 12-15 (DiBK)](https://www.dibk.no/regelverk/byggteknisk-forskrift-tek17/12/iii/12-14), [BFS 2024:9 (Boverket)](https://rinfo.boverket.se/BFS2024-9/pdf/BFS2024-9.pdf), [BR18 §§ 57–61](https://www.bygningsreglementet.dk/tekniske-bestemmelser/02/krav/57/), ICC IRC and IBC 2021, [Approved Document K (gov.uk)](https://assets.publishing.service.gov.uk/media/60d5bdcde90e07716f516cfd/Approved_Document_K.pdf), DIN 18065:2020-08 and state building codes (§ 38 LBO). The values live in [`src/config/buildingCodes.js`](src/config/buildingCodes.js).</sub>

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
| Stairwell opening | The slab underside must be at least the minimum headroom above the pitch line through the nosings. A tread is under the opening when the pitch line over it, which rises to the next nosing, comes closer than that. |
| Open risers | opening = `R − tread thickness` |

The automatic riser count tries every possible count. It picks the one with the fewest failed requirements, then the smallest violation, then the closest fit to the code's comfort target.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173/staircase-calculator/
npm test         # calculation tests (Node's built-in test runner)
npm run test:e2e # browser tests (Playwright) against the production build
npm run build    # production build in dist/
npm run preview  # serve the production build
```

For the browser tests, run `npx playwright install chromium` once, or set `PW_CHANNEL=msedge` (or `chrome`) to use a browser you already have.

### Deployment

[`.github/workflows/gh-pages.yml`](.github/workflows/gh-pages.yml) runs the calculation tests, the build and the browser tests on every pull request. On every push to `main` it also publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves. It can also be started manually from the Actions tab.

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
│   ├── buildList.js          # Cut list, stringer layout, tread templates
│   ├── units.js              # mm / inch formatting and conversion
│   ├── share.js              # Design ⇄ URL encoding
│   ├── dxf.js                # Drawing → DXF (R12) export
│   └── *.test.js             # Unit tests
├── components/               # Sidebar, type selector, inputs, results, build sheet
├── views/
│   ├── Blueprint2D.jsx       # SVG drawings (screen and true-scale print)
│   ├── ZoomPan.jsx           # Zoom and pan for the drawings
│   └── Model3D.jsx           # Three.js model (loaded on demand)
└── styles/app.css            # Design tokens (light / dark), layout, print
e2e/app.spec.js               # Browser tests
seo/content.js                # Language landing pages: titles, descriptions, guides, FAQ
scripts/seo-pages.mjs         # Build step: writes the language pages and sitemap.xml
public/og-image.png           # Preview image for shared links
```

Screenshots in this README are in [`docs/screenshots/`](docs/screenshots/).

## License

[MIT](LICENSE) — free to use, change and share, including commercially, as long as the copyright notice is kept. The building-code values are a planning aid; always check the regulations that apply to your project.
