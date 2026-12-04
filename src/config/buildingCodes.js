// ─── Building Codes ──────────────────────────────────────────────────────────
// All lengths in millimetres. `null` means "the code sets no limit".
//
// riser / going        : limits for a regular step (going measured on the walkline)
// formula              : step formula 2R + G (min / max / target)
// pitchMax             : maximum pitch in degrees
// widthMin             : minimum clear width of a straight flight
// curvedWidthExtra     : extra width required for non-straight (spiral) stairs
// headroomMin          : minimum clear headroom measured vertically above the pitch line
// maxFlightRise        : maximum vertical rise of a single flight before a landing is required
// maxRisersPerFlight   : maximum number of risers in one flight
// landingMin           : absolute minimum landing depth (landing must also be ≥ stair width)
// spiral               : overrides that apply to spiral stairs
//   walklineOffset     : walkline distance from the inner (narrow) edge; null = centre of the tread
//   innerLineOffset/innerGoingMin : optional extra check on an inner line
//   walklineRadiusMax  : maximum walkline radius
// idealRiser           : comfortable riser used when choosing the number of steps automatically
// references           : clauses shown next to checks
// verify               : items the calculator cannot check that must be verified on the drawings
//
// Values are taken from the regulation texts (see README for sources). They cover the
// most common case of each code; always verify against the edition adopted locally.

const IN = 25.4;

export const CODES = {
  NO_DWELLING: {
    name: "Norway · TEK17 – inside dwelling",
    short: "TEK17 (bolig)",
    flag: "🇳🇴",
    citation: "TEK17 § 12-14 (1) – trapp internt i boenhet",
    riser: { min: null, max: null },
    going: { min: 250, max: null },
    formula: { min: 600, max: 640, target: 620 },
    pitchMax: null,
    widthMin: 800,
    curvedWidthExtra: 100,
    headroomMin: 2000,
    maxFlightRise: 3300,
    maxRisersPerFlight: null,
    landingMin: null,
    spiral: { walklineOffset: null, innerLineOffset: 300, innerGoingMin: 150 },
    idealRiser: 180,
    references: {
      riser: "§ 12-14 (1) c – equal riser height throughout",
      going: "§ 12-14 (1) d – going ≥ 0.25 m on the walkline",
      formula: "Preaccepted: 2R + G = 620 ± 20 mm on the walkline",
      width: "§ 12-14 (1) h/i – 0.80 m inside dwelling, +0.10 m if not straight",
      headroom: "§ 12-14 (1) h – 2.0 m inside dwelling",
      flightRise: "§ 12-14 (1) e – landing when height difference > 3.3 m",
      landing: "Preaccepted: landing depth ≥ flight width",
      innerGoing: "§ 12-14 (2) e – inner walkline (0.3 m from inner rail) ≥ 0.15 m",
    },
    verify: [
      "Handrail on both sides, top edge 0.8–0.9 m above nosing (§ 12-14 (1) a–b)",
      "Min. 0.3 m between a door and the start/end of a flight inside a dwelling",
      "Guarding and openings according to § 12-15",
    ],
    notes: "Riser height is not limited directly; it is governed by the step formula. Rules for main stairs serving several dwellings are stricter (width ≥ 1.1 m, landing ≥ 1.5 m).",
  },
  NO: {
    name: "Norway · TEK17 – general",
    short: "TEK17",
    flag: "🇳🇴",
    citation: "TEK17 § 12-14 (1)",
    riser: { min: null, max: null },
    going: { min: 250, max: null },
    formula: { min: 600, max: 640, target: 620 },
    pitchMax: null,
    widthMin: 900,
    curvedWidthExtra: 100,
    headroomMin: 2100,
    maxFlightRise: 3300,
    maxRisersPerFlight: null,
    landingMin: null,
    spiral: { walklineOffset: null, innerLineOffset: 300, innerGoingMin: 150 },
    idealRiser: 180,
    references: {
      riser: "§ 12-14 (1) c – equal riser height throughout",
      going: "§ 12-14 (1) d – going ≥ 0.25 m on the walkline",
      formula: "Preaccepted: 2R + G = 620 ± 20 mm on the walkline",
      width: "§ 12-14 (1) h/i – 0.90 m, +0.10 m if not straight",
      headroom: "§ 12-14 (1) h – 2.1 m",
      flightRise: "§ 12-14 (1) e – landing when height difference > 3.3 m",
      landing: "Preaccepted: landing depth ≥ flight width",
      innerGoing: "§ 12-14 (2) e – inner walkline (0.3 m from inner rail) ≥ 0.15 m",
    },
    verify: [
      "Handrail on both sides, top edge 0.8–0.9 m above nosing (§ 12-14 (1) a–b)",
      "Min. 0.5 m between a door and the start/end of a flight",
      "Guarding and openings according to § 12-15",
    ],
    notes: "Main stairs serving more than one dwelling need width ≥ 1.1 m; with universal design ≥ 1.2 m.",
  },
  US_IRC: {
    name: "USA · IRC 2021 – residential",
    short: "IRC 2021",
    flag: "🇺🇸",
    citation: "IRC 2021 § R311.7",
    riser: { min: null, max: 7.75 * IN },
    going: { min: 10 * IN, max: null },
    formula: null,
    pitchMax: null,
    widthMin: 36 * IN,
    curvedWidthExtra: 0,
    headroomMin: 80 * IN,
    maxFlightRise: 151 * IN,
    maxRisersPerFlight: null,
    landingMin: 36 * IN,
    spiral: {
      widthMin: 26 * IN,
      goingMin: 6.75 * IN,
      riserMax: 9.5 * IN,
      headroomMin: 78 * IN,
      walklineOffset: 12 * IN,
      walklineRadiusMax: 24.5 * IN,
    },
    idealRiser: 178,
    references: {
      riser: "R311.7.5.1 – riser ≤ 7¾ in",
      going: "R311.7.5.2 – tread depth ≥ 10 in",
      width: "R311.7.1 – width ≥ 36 in",
      headroom: "R311.7.2 – headroom ≥ 6 ft 8 in",
      flightRise: "R311.7.3 – flight rise ≤ 151 in",
      landing: "R311.7.6 – landing ≥ width and ≥ 36 in",
      spiral: "R311.7.10.1 – spiral stairways",
    },
    verify: [
      "Handrail 34–38 in above nosings on at least one side (R311.7.8)",
      "Riser and tread variation within a flight ≤ ⅜ in (R311.7.5)",
      "Nosing ¾–1¼ in where tread depth < 11 in (R311.7.5.3)",
    ],
    notes: "One- and two-family dwellings. Riser/tread limits measured nosing to nosing.",
  },
  US_IBC: {
    name: "USA · IBC 2021 – commercial",
    short: "IBC 2021",
    flag: "🇺🇸",
    citation: "IBC 2021 § 1011",
    riser: { min: 4 * IN, max: 7 * IN },
    going: { min: 11 * IN, max: null },
    formula: null,
    pitchMax: null,
    widthMin: 44 * IN,
    curvedWidthExtra: 0,
    headroomMin: 80 * IN,
    maxFlightRise: 12 * 12 * IN,
    maxRisersPerFlight: null,
    landingMin: null,
    spiral: {
      widthMin: 26 * IN,
      goingMin: 6.75 * IN,
      riserMax: 9.5 * IN,
      headroomMin: 78 * IN,
      walklineOffset: 12 * IN,
      walklineRadiusMax: 24.5 * IN,
    },
    idealRiser: 175,
    references: {
      riser: "1011.5.2 – riser 4–7 in",
      going: "1011.5.2 – tread depth ≥ 11 in",
      width: "1011.2 – width ≥ 44 in (36 in if occupant load < 50)",
      headroom: "1011.3 – headroom ≥ 80 in",
      flightRise: "1011.8 – flight rise ≤ 12 ft",
      landing: "1011.6 – landing ≥ stair width",
      spiral: "1011.10 – spiral stairways (limited use)",
    },
    verify: [
      "Handrails on both sides, 34–38 in above nosings (1014)",
      "Required width may be governed by occupant load (1005)",
      "Spiral stairs only permitted where 1011.10 allows them",
    ],
    notes: "Commercial / non-residential occupancies. Width 36 in allowed for occupant load < 50.",
  },
  GB: {
    name: "UK · Approved Document K – private stair",
    short: "Part K",
    flag: "🇬🇧",
    citation: "Approved Document K, Table 1.1",
    riser: { min: 150, max: 220 },
    going: { min: 220, max: 300 },
    formula: { min: 550, max: 700, target: 620 },
    pitchMax: 42,
    widthMin: null,
    curvedWidthExtra: 0,
    headroomMin: 2000,
    maxFlightRise: null,
    maxRisersPerFlight: null,
    landingMin: null,
    spiral: { walklineOffset: null },
    idealRiser: 180,
    references: {
      riser: "Table 1.1 – private stair rise 150–220 mm",
      going: "Table 1.1 – private stair going 220–300 mm",
      formula: "2R + G between 550 and 700 mm",
      pitch: "Table 1.1 – maximum pitch 42°",
      headroom: "Headroom ≥ 2.0 m",
      landing: "Landing length ≥ width of flight",
      spiral: "Helical and spiral stairs to BS 5395-2",
    },
    verify: [
      "Handrail 900–1000 mm above pitch line; both sides if width ≥ 1 m",
      "Spiral/helical stairs: design to BS 5395-2",
      "Loft conversions may accept 1.9 m headroom at the centre line",
    ],
    notes: "Approved Document K sets no minimum width for private stairs.",
  },
  DE: {
    name: "Germany · DIN 18065 – dwelling (≤ 2 units)",
    short: "DIN 18065",
    flag: "🇩🇪",
    citation: "DIN 18065, Tabelle 1 – Wohngebäude mit ≤ 2 Wohnungen",
    riser: { min: 140, max: 200 },
    going: { min: 230, max: 370 },
    formula: { min: 590, max: 650, target: 630 },
    pitchMax: null,
    widthMin: 800,
    curvedWidthExtra: 0,
    headroomMin: 2000,
    maxFlightRise: null,
    maxRisersPerFlight: 18,
    landingMin: null,
    spiral: { walklineOffset: null },
    idealRiser: 175,
    references: {
      riser: "Tabelle 1 – Steigung 140–200 mm",
      going: "Tabelle 1 – Auftritt 230–370 mm",
      formula: "Schrittmaßregel 2s + a = 590–650 mm",
      width: "Tabelle 1 – nutzbare Laufbreite ≥ 800 mm",
      headroom: "lichte Durchgangshöhe ≥ 2000 mm",
      flightRise: "max. 18 Steigungen je Lauf",
      landing: "Podesttiefe ≥ nutzbare Laufbreite",
    },
    verify: [
      "Handlauf 800–1000 mm above nosing (Handlaufhöhe)",
      "Lauflinie position on spiral stairs per DIN 18065",
    ],
    notes: "Building-regulation required stairs in residential buildings with up to two dwellings.",
  },
  DE_GENERAL: {
    name: "Germany · DIN 18065 – other buildings",
    short: "DIN 18065",
    flag: "🇩🇪",
    citation: "DIN 18065, Tabelle 1 – sonstige Gebäude",
    riser: { min: 140, max: 190 },
    going: { min: 260, max: 370 },
    formula: { min: 590, max: 650, target: 630 },
    pitchMax: null,
    widthMin: 1000,
    curvedWidthExtra: 0,
    headroomMin: 2000,
    maxFlightRise: null,
    maxRisersPerFlight: 18,
    landingMin: null,
    spiral: { walklineOffset: null },
    idealRiser: 170,
    references: {
      riser: "Tabelle 1 – Steigung 140–190 mm",
      going: "Tabelle 1 – Auftritt 260–370 mm",
      formula: "Schrittmaßregel 2s + a = 590–650 mm",
      width: "Tabelle 1 – nutzbare Laufbreite ≥ 1000 mm",
      headroom: "lichte Durchgangshöhe ≥ 2000 mm",
      flightRise: "max. 18 Steigungen je Lauf",
      landing: "Podesttiefe ≥ nutzbare Laufbreite",
    },
    verify: [
      "Handlauf 800–1000 mm above nosing, both sides where required",
      "Check Landesbauordnung for additional requirements",
    ],
    notes: "Building-regulation required stairs in other buildings.",
  },
};

export const DEFAULT_CODE = "NO_DWELLING";

export const STAIR_TYPES = {
  straight: {
    id: "straight",
    label: "Straight",
    description: "Single uninterrupted flight. Simplest to build and to walk.",
  },
  lshaped: {
    id: "lshaped",
    label: "L-shaped",
    description: "Two flights with a 90° turn on a landing.",
  },
  ushaped: {
    id: "ushaped",
    label: "U-shaped",
    description: "Two parallel flights with a 180° turn on a full-width landing.",
  },
  spiral: {
    id: "spiral",
    label: "Spiral",
    description: "Wedge-shaped treads around a central column. Smallest footprint.",
  },
};
