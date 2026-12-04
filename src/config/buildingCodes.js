// ─── Building Codes ──────────────────────────────────────────────────────────
// All lengths in millimetres. `null` means "the code sets no limit".
//
// riser / going        : limits for a regular step (going measured on the walkline)
// formula              : step formula 2R + G (min / max / target)
// pitchMax             : maximum pitch in degrees
// widthMin             : minimum clear width of a straight flight
// curvedWidthExtra     : extra width required for stairs that are not straight (winders, spiral)
// headroomMin          : minimum clear headroom measured vertically above the pitch line
// maxFlightRise        : maximum vertical rise of one flight before a landing is required
// maxRisersPerFlight   : maximum number of risers in one flight
// landingMin           : absolute minimum landing depth (a landing must also be ≥ the stair width)
// straightLandingMin   : minimum landing length in a straight stair (no change of direction)
// openRisers           : { maxGap, minNosing, nosingLevel, exemptRise } for stairs without riser boards
// nosing               : { min, max, whenGoingBelow } nosing projection on closed stairs
// winder               : { walklineOffset, goingMin, innerLineOffset, innerLineMin, narrowMin, narrowLevel }
// spiral               : { walklineOffset, widthMin, goingMin, riserMax, headroomMin, innerLineOffset,
//                          innerGoingMin, walklineRadiusMax }
// idealRiser           : comfortable riser used when choosing the number of risers automatically
//
// Text fields may be a string or { en, nb }. Always verify against the locally adopted edition.

const IN = 25.4;

export const CODES = {
  NO_DWELLING: {
    name: { en: "Norway · TEK17 – inside dwelling", nb: "Norge · TEK17 – internt i boenhet" },
    citation: "TEK17 § 12-14",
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
    straightLandingMin: 1800,
    openRisers: { maxGap: 100 },
    nosing: null,
    winder: { walklineOffset: null, innerLineOffset: 300, innerLineMin: 150 },
    spiral: { walklineOffset: null, innerLineOffset: 300, innerGoingMin: 150 },
    idealRiser: 180,
    references: {
      riser: { en: "§ 12-14 (1) c – equal risers throughout", nb: "§ 12-14 (1) c – lik opptrinnshøyde" },
      going: { en: "§ 12-14 (1) d – going ≥ 0.25 m on the walkline", nb: "§ 12-14 (1) d – inntrinn ≥ 0,25 m i ganglinjen" },
      formula: { en: "Preaccepted: 2R + G = 620 ± 20 mm", nb: "Preakseptert: 2 opptrinn + inntrinn = 620 ± 20 mm" },
      width: { en: "§ 12-14 (1) h/i – 0.80 m, +0.10 m if not straight", nb: "§ 12-14 (1) h/i – 0,80 m, +0,10 m for svingt trapp" },
      headroom: { en: "§ 12-14 (1) h – 2.0 m", nb: "§ 12-14 (1) h – fri høyde 2,0 m" },
      flightRise: { en: "§ 12-14 (1) e – landing when rise > 3.3 m", nb: "§ 12-14 (1) e – repos ved høydeforskjell > 3,3 m" },
      landing: { en: "Preaccepted: landing ≥ flight width; ≥ 1.8 m in straight stairs", nb: "Preakseptert: repos ≥ trappebredden; ≥ 1,8 m i rett trapp" },
      innerGoing: { en: "§ 12-14 (2) e – inner walkline (0.3 m from inner rail) ≥ 0.15 m", nb: "§ 12-14 (2) e – indre ganglinje (0,3 m fra håndløper) ≥ 0,15 m" },
      openRisers: { en: "§ 12-15 – openings ≤ 0.10 m", nb: "§ 12-15 – åpninger ≤ 0,10 m" },
    },
    verify: [
      { en: "Handrail on both sides, top edge 0.8–0.9 m above nosing (§ 12-14 (1) a–b)", nb: "Håndløper på begge sider, overkant 0,8–0,9 m over trinnforkant (§ 12-14 (1) a–b)" },
      { en: "At least 0.3 m between a door and the start or end of a flight", nb: "Minst 0,3 m mellom dør og start/slutt på trappeløp" },
      { en: "Guarding and openings according to § 12-15", nb: "Rekkverk og åpninger etter § 12-15" },
    ],
    notes: {
      en: "Riser height is not limited directly; the step formula governs it. Main stairs serving several dwellings are stricter (width ≥ 1.1 m, landing ≥ 1.5 m).",
      nb: "Opptrinnet er ikke begrenset direkte; trappeformelen styrer det. Hovedtrapp for flere boenheter har strengere krav (bredde ≥ 1,1 m, repos ≥ 1,5 m).",
    },
  },
  NO: {
    name: { en: "Norway · TEK17 – general", nb: "Norge · TEK17 – generelt" },
    citation: "TEK17 § 12-14",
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
    straightLandingMin: 1800,
    openRisers: { maxGap: 100 },
    nosing: null,
    winder: { walklineOffset: null, innerLineOffset: 300, innerLineMin: 150 },
    spiral: { walklineOffset: null, innerLineOffset: 300, innerGoingMin: 150 },
    idealRiser: 180,
    references: {
      riser: { en: "§ 12-14 (1) c – equal risers throughout", nb: "§ 12-14 (1) c – lik opptrinnshøyde" },
      going: { en: "§ 12-14 (1) d – going ≥ 0.25 m on the walkline", nb: "§ 12-14 (1) d – inntrinn ≥ 0,25 m i ganglinjen" },
      formula: { en: "Preaccepted: 2R + G = 620 ± 20 mm", nb: "Preakseptert: 2 opptrinn + inntrinn = 620 ± 20 mm" },
      width: { en: "§ 12-14 (1) h/i – 0.90 m, +0.10 m if not straight", nb: "§ 12-14 (1) h/i – 0,90 m, +0,10 m for svingt trapp" },
      headroom: { en: "§ 12-14 (1) h – 2.1 m", nb: "§ 12-14 (1) h – fri høyde 2,1 m" },
      flightRise: { en: "§ 12-14 (1) e – landing when rise > 3.3 m", nb: "§ 12-14 (1) e – repos ved høydeforskjell > 3,3 m" },
      landing: { en: "Preaccepted: landing ≥ flight width; ≥ 1.8 m in straight stairs", nb: "Preakseptert: repos ≥ trappebredden; ≥ 1,8 m i rett trapp" },
      innerGoing: { en: "§ 12-14 (2) e – inner walkline (0.3 m from inner rail) ≥ 0.15 m", nb: "§ 12-14 (2) e – indre ganglinje (0,3 m fra håndløper) ≥ 0,15 m" },
      openRisers: { en: "§ 12-15 – openings ≤ 0.10 m", nb: "§ 12-15 – åpninger ≤ 0,10 m" },
    },
    verify: [
      { en: "Handrail on both sides, top edge 0.8–0.9 m above nosing (§ 12-14 (1) a–b)", nb: "Håndløper på begge sider, overkant 0,8–0,9 m over trinnforkant (§ 12-14 (1) a–b)" },
      { en: "At least 0.5 m between a door and the start or end of a flight", nb: "Minst 0,5 m mellom dør og start/slutt på trappeløp" },
      { en: "Guarding and openings according to § 12-15", nb: "Rekkverk og åpninger etter § 12-15" },
    ],
    notes: {
      en: "Main stairs serving more than one dwelling need width ≥ 1.1 m; with universal design ≥ 1.2 m.",
      nb: "Hovedtrapp for mer enn én boenhet krever bredde ≥ 1,1 m; med universell utforming ≥ 1,2 m.",
    },
  },
  US_IRC: {
    name: { en: "USA · IRC 2021 – residential", nb: "USA · IRC 2021 – bolig" },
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
    straightLandingMin: null,
    openRisers: { maxGap: 4 * IN, exemptRise: 30 * IN },
    nosing: { min: 0.75 * IN, max: 1.25 * IN, whenGoingBelow: 11 * IN },
    winder: { walklineOffset: 12 * IN, narrowMin: 6 * IN },
    spiral: {
      widthMin: 26 * IN, goingMin: 6.75 * IN, riserMax: 9.5 * IN, headroomMin: 78 * IN,
      walklineOffset: 12 * IN, walklineRadiusMax: 24.5 * IN,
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
      winder: "R311.7.5.2.1 – winders: 10 in at walkline, 6 in minimum",
      openRisers: "R311.7.5.1 – open risers: 4 in sphere",
      nosing: "R311.7.5.3 – nosing ¾–1¼ in where tread < 11 in",
    },
    verify: [
      { en: "Handrail 34–38 in above nosings on at least one side (R311.7.8)", nb: "Håndløper 34–38 in over trinnforkant på minst én side (R311.7.8)" },
      { en: "Riser and tread variation within a flight ≤ ⅜ in (R311.7.5)", nb: "Variasjon i opptrinn og inntrinn i et løp ≤ ⅜ in (R311.7.5)" },
    ],
    notes: {
      en: "One- and two-family dwellings. Riser and tread limits are measured nosing to nosing.",
      nb: "En- og tomannsboliger. Opptrinn og inntrinn måles fra trinnforkant til trinnforkant.",
    },
  },
  US_IBC: {
    name: { en: "USA · IBC 2021 – commercial", nb: "USA · IBC 2021 – næringsbygg" },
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
    straightLandingMin: null,
    openRisers: { maxGap: 4 * IN },
    nosing: { min: null, max: 1.25 * IN, whenGoingBelow: null },
    winder: { walklineOffset: 12 * IN, goingMin: 11 * IN, narrowMin: 10 * IN },
    spiral: {
      widthMin: 26 * IN, goingMin: 6.75 * IN, riserMax: 9.5 * IN, headroomMin: 78 * IN,
      walklineOffset: 12 * IN, walklineRadiusMax: 24.5 * IN,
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
      winder: "1011.5.3 – winders: 11 in at walkline, 10 in minimum",
      openRisers: "1011.5.5.3 – open risers: 4 in sphere",
      nosing: "1011.5.5 – nosing projection ≤ 1¼ in",
    },
    verify: [
      { en: "Handrails on both sides, 34–38 in above nosings (1014)", nb: "Håndløper på begge sider, 34–38 in over trinnforkant (1014)" },
      { en: "Required width may be governed by occupant load (1005)", nb: "Nødvendig bredde kan styres av persontall (1005)" },
      { en: "Winders and spiral stairs only where § 1011 permits them", nb: "Svingte trinn og spiraltrapp bare der § 1011 tillater det" },
    ],
    notes: {
      en: "Commercial and other non-residential occupancies. Width 36 in is allowed for occupant load < 50.",
      nb: "Næringsbygg og andre bygg som ikke er bolig. Bredde 36 in tillates ved persontall < 50.",
    },
  },
  GB: {
    name: { en: "UK · Approved Document K – private stair", nb: "UK · Approved Document K – privat trapp" },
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
    straightLandingMin: null,
    openRisers: { maxGap: 100, minNosing: 16 },
    nosing: null,
    winder: { walklineOffset: null, narrowMin: 50 },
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
      winder: "Tapered treads – going at the narrow end ≥ 50 mm",
      openRisers: "Open risers – 100 mm sphere, treads overlap ≥ 16 mm",
    },
    verify: [
      { en: "Handrail 900–1000 mm above the pitch line; both sides if width ≥ 1 m", nb: "Håndløper 900–1000 mm over stigningslinjen; begge sider ved bredde ≥ 1 m" },
      { en: "Spiral and helical stairs: design to BS 5395-2", nb: "Spiral- og vindeltrapper: prosjekteres etter BS 5395-2" },
      { en: "Loft conversions may accept 1.9 m headroom at the centre line", nb: "Loftsombygginger kan godta 1,9 m fri høyde i senterlinjen" },
    ],
    notes: {
      en: "Approved Document K sets no minimum width for private stairs.",
      nb: "Approved Document K har ikke noe krav til minste bredde for private trapper.",
    },
  },
  DE: {
    name: { en: "Germany · DIN 18065 – dwelling (≤ 2 units)", nb: "Tyskland · DIN 18065 – bolig (≤ 2 enheter)" },
    citation: "DIN 18065, Tabelle 1",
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
    straightLandingMin: null,
    openRisers: { maxGap: 120, minNosing: 30, nosingLevel: "advisory" },
    nosing: null,
    winder: { walklineOffset: null, narrowMin: 50, narrowLevel: "advisory" },
    spiral: { walklineOffset: null },
    idealRiser: 175,
    references: {
      riser: "Tabelle 1 – Steigung 140–200 mm",
      going: "Tabelle 1 – Auftritt 230–370 mm",
      formula: "Schrittmaßregel 2s + a = 590–650 mm",
      width: "Tabelle 1 – nutzbare Laufbreite ≥ 800 mm",
      headroom: "Lichte Durchgangshöhe ≥ 2000 mm",
      flightRise: "Max. 18 Steigungen je Lauf",
      landing: "Podesttiefe ≥ nutzbare Laufbreite",
      winder: "Verzogene Stufen – Auftritt an der schmalsten Stelle",
      openRisers: "Offene Treppen – Öffnung ≤ 12 cm, Unterschneidung ≥ 30 mm",
    },
    verify: [
      { en: "Handrail 800–1000 mm above nosing", nb: "Håndløper 800–1000 mm over trinnforkant" },
      { en: "Check the Landesbauordnung for additional requirements", nb: "Sjekk Landesbauordnung for tilleggskrav" },
    ],
    notes: {
      en: "Required stairs in residential buildings with up to two dwellings.",
      nb: "Nødvendige trapper i boligbygg med inntil to boenheter.",
    },
  },
  DE_GENERAL: {
    name: { en: "Germany · DIN 18065 – other buildings", nb: "Tyskland · DIN 18065 – andre bygg" },
    citation: "DIN 18065, Tabelle 1",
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
    straightLandingMin: null,
    openRisers: { maxGap: 120, minNosing: 30, nosingLevel: "advisory" },
    nosing: null,
    winder: { walklineOffset: null, narrowMin: 100, narrowLevel: "advisory" },
    spiral: { walklineOffset: null },
    idealRiser: 170,
    references: {
      riser: "Tabelle 1 – Steigung 140–190 mm",
      going: "Tabelle 1 – Auftritt 260–370 mm",
      formula: "Schrittmaßregel 2s + a = 590–650 mm",
      width: "Tabelle 1 – nutzbare Laufbreite ≥ 1000 mm",
      headroom: "Lichte Durchgangshöhe ≥ 2000 mm",
      flightRise: "Max. 18 Steigungen je Lauf",
      landing: "Podesttiefe ≥ nutzbare Laufbreite",
      winder: "Verzogene Stufen – Auftritt an der schmalsten Stelle",
      openRisers: "Offene Treppen – Öffnung ≤ 12 cm, Unterschneidung ≥ 30 mm",
    },
    verify: [
      { en: "Handrail 800–1000 mm above nosing, both sides where required", nb: "Håndløper 800–1000 mm over trinnforkant, begge sider der det kreves" },
      { en: "Check the Landesbauordnung for additional requirements", nb: "Sjekk Landesbauordnung for tilleggskrav" },
    ],
    notes: {
      en: "Required stairs in other buildings.",
      nb: "Nødvendige trapper i andre bygg.",
    },
  },
};

export const DEFAULT_CODE = "NO_DWELLING";

/** Resolve a text that may be a string or { en, nb }. */
export function tx(v, lang = "en") {
  if (v == null) return "";
  if (typeof v === "string") return v;
  return v[lang] ?? v.en ?? "";
}

// ─── Stair families and their variants ───────────────────────────────────────
// The selector shows four families; each variant maps to a calculation type.

export const STAIR_FAMILIES = {
  straight: { variants: { single: "straight", landing: "straightLanding" }, hand: false },
  lshaped:  { variants: { landing: "lshaped", winders: "lwinder" }, hand: true },
  ushaped:  { variants: { landing: "ushaped", winders: "uwinder" }, hand: true },
  spiral:   { variants: { single: "spiral" }, hand: true },
};

export const DEFAULT_OPTIONS = {
  straight: { variant: "single" },
  lshaped:  { variant: "landing", hand: "right" },
  ushaped:  { variant: "landing", hand: "right" },
  spiral:   { variant: "single", hand: "right" },
};

/** Calculation type for a family + options. */
export function calcType(family, options) {
  const f = STAIR_FAMILIES[family];
  return f.variants[options?.variant] ?? Object.values(f.variants)[0];
}
