// ─── Translations (English / Norwegian bokmål) ───────────────────────────────
// Values are strings with {placeholders} or functions (params, L) => string, where L
// formats a length in mm according to the selected unit system.

import { createContext, useContext } from "react";
import { fmt, formatRange } from "./utils/units.js";

const en = {
  appKicker: "Stair design",
  appTitle: "Staircase Calculator",
  appSub: "Geometry and code checks for TEK17, IRC/IBC, Part K and DIN 18065",
  settings: "Settings", language: "Language", units: "Units", theme: "Theme",
  themeSystem: "Auto", themeLight: "Light", themeDark: "Dark",

  // sections
  secType: "Stair type", secCode: "Building code", secMeasure: "Measurements", secDetails: "Floor finishes & treads",
  secResults: "Results", secChecks: "Compliance checks", secSuggest: "Suggestions", secVerify: "Also verify",

  // families and options
  fam_straight: "Straight", fam_lshaped: "L-shaped", fam_ushaped: "U-shaped", fam_spiral: "Spiral",
  desc_straight: "One uninterrupted flight. Simplest to build and to walk.",
  desc_straightLanding: "Two straight flights with a landing between them.",
  desc_lshaped: "Two flights with a 90° turn on a landing.",
  desc_lwinder: "A 90° turn made with tapered (winder) treads. Saves floor space.",
  desc_ushaped: "Two parallel flights with a 180° turn on a full-width landing.",
  desc_uwinder: "A 180° turn made with tapered (winder) treads.",
  desc_spiral: "Wedge-shaped treads around a central column. Smallest footprint.",
  variant: "Layout", variant_single: "Single flight", variant_landing: "With landing", variant_winders: "Winders",
  variant_midLanding: "Mid-landing",
  hand: "Direction", hand_right: "Turns right", hand_left: "Turns left", hand_cw: "Clockwise", hand_ccw: "Anticlockwise",
  risersType: "Risers", risers_closed: "Closed", risers_open: "Open",
  optional: "optional", auto: "auto",

  // fields
  field_totalRise: "Total rise", hint_totalRise: "Floor to floor, as measured",
  field_totalRun: "Total going", hint_totalRun: "Face of first riser to face of last riser",
  field_run1: "Flight 1 going", hint_run1: "Plan length of the treads before the landing",
  field_run2: "Flight 2 going", hint_run2: "Plan length of the treads after the landing",
  field_flightRun: "Flight going", hint_flightRun: "Plan length of the treads in the longer flight",
  field_overall1: "Overall length", hint_overall1: "Outside length along flight 1, including the turn",
  field_overall2: "Overall length, flight 2", hint_overall2: "Outside length along flight 2, including the turn",
  field_stairWidth: "Clear width",
  hint_stairWidth: (p, L) => p.min ? `Code minimum ${L(p.min)}` : "No code minimum for this category",
  field_landingDepth: "Landing depth", hint_landingDepth: "In the direction of travel",
  field_wellGap: "Well gap", hint_wellGap: "Gap between the two flights",
  field_floorThickness: "Upper floor thickness", hint_floorThickness: "Sizes the stairwell opening for headroom",
  field_diameter: "Outer diameter", hint_diameter: "Overall diameter of the stair",
  field_spiralWidth: "Tread width", hint_spiralWidth: "Clear width from column to outer edge",
  field_degPerStep: "Rotation per tread", hint_degPerStep: "Leave blank to choose automatically",
  field_numStepsOverride: "Number of risers", hint_numStepsOverride: "Leave blank to pick the best compliant count",
  field_finishBelow: "Finish on lower floor", hint_finishBelow: "Added on top of the floor you measured from",
  field_finishAbove: "Finish on upper floor", hint_finishAbove: "Added on top of the floor you measured to",
  field_treadThickness: "Tread thickness", hint_treadThickness: "Used for open-riser gaps and spiral headroom",
  field_nosing: "Nosing projection", hint_nosing: "How far the tread overhangs the riser below",

  // errors
  err_required: "Required", err_nan: "Not a number", err_integer: "Whole number",
  err_range: (p, L) => `Between ${formatRange(p.min, p.max, p.kind, L).replace("–", "and")}`,
  err_finish: "Finished rise becomes too small", err_spiralWidth: "Too wide for the diameter (column < 80 mm)",
  err_winderSize: "Must be at least the width + 100 mm", err_tooFew: "Too few risers for this layout",

  // results
  statusOk: "Meets the selected code", statusFail: p => `${p.n} requirement${p.n > 1 ? "s" : ""} not met`,
  statusWarn: p => `${p.n} advisory warning${p.n > 1 ? "s" : ""}`,
  m_risers: "Risers", m_riser: "Riser height", m_going: "Going", m_goingWalk: "Going (walkline)", m_pitch: "Pitch",
  m_formula: "2R + G", m_treads: "Treads", m_pitchLine: "Pitch line length", m_opening: "Min. stairwell opening",
  m_none: "none", m_flight1: "Flight 1", m_flight2: "Flight 2", m_goingF1: "Going F1", m_goingF2: "Going F2",
  m_landingHeight: "Landing height", m_footprint: "Footprint", m_rotation: "Rotation / tread",
  m_totalRotation: "Total rotation", m_turns: "turns", m_headroom: "Headroom per turn", m_column: "Column Ø",
  m_innerOuter: "Going inner / outer", m_walkRadius: "Walkline radius", m_walkLength: "Walkline length",
  m_finishedRise: "Finished rise", m_minInner: "Narrowest inner going", m_minNarrow: "Narrowest tread end",
  m_RT: "{r} R · {t} T",
  required: "Required", advisory: "advisory",
  disclaimer: "Planning aid only. Values reflect the cited code for the selected category; check the edition adopted locally and any project-specific requirements.",
  emptyResults: "Fix the highlighted measurements to see results.",

  // check labels
  c_riser: "Riser height", c_going: "Going", c_goingShortest: "Going (shortest flight)", c_goingWalkline: "Going on walkline",
  c_formula: "Step formula 2R + G", c_formula2: "Step formula (longest going)", c_pitch: "Pitch", c_width: "Clear width",
  c_landing: "Landing depth", c_flightRise: "Flight rise", c_flightRiseN: "Flight {flight} rise",
  c_flightRisers: "Risers in flight", c_flightRisersN: "Risers in flight {flight}",
  c_innerGoing: (p, L) => `Going ${L(p.offset)} from inner edge`, c_narrowEnd: "Going at narrow end",
  c_walklineRadius: "Walkline radius", c_headroomTurn: "Headroom (one turn)", c_goingDiff: "Going difference F1 / F2",
  c_openGap: "Open riser gap", c_overlap: "Tread overlap (open risers)", c_nosing: "Nosing projection",

  // recommendations
  what_totalGoing: "total going", what_bothFlights: "flight 1 + flight 2 going", what_flightGoing: "flight going",
  what_walkline: "walkline length",
  recLength: (p, L, t) => `${p.n} risers of ${L(p.R, { digits: 1 })} → ${t("what_" + p.what)} ${rangeTxt(p.lo, p.hi, L)} (going ${rangeTxt(p.gLo, p.gHi, L)})`,
  recNoSteps: "No riser count gives compliant steps for this rise.",
  recWidth: (p, L) => `Increase the clear width to at least ${L(Math.ceil(p.min))}.`,
  recLanding: (p, L) => `Increase the landing depth to at least ${L(Math.ceil(p.min))}.`,
  recWinderTaper: "The winders are too narrow at the inside. Increase the overall length or width, or use a landing instead.",
  recOpenGap: (p, L) => `Close the risers, or use treads at least ${L(Math.ceil(p.t))} thick.`,
  recOverlap: (p, L) => `Let the treads overlap by at least ${L(p.min)}.`,
  recNosing: (p, L) => `Use a nosing projection of ${formatRange(p.min, p.max, "length", L)}.`,
  recAddLanding: "The flight is too high for one run. Add a landing (straight with landing, L- or U-shaped).",
  recRebalance: "Move risers between the flights (change the flight goings) so each stays within the limit.",
  recAuto: (p, L) => `Automatic selection would use ${p.n} risers (${L(p.R, { digits: 1 })}), which complies.`,
  recSpiralDiameter: (p, L) => `With ${L(p.width)} treads, the smallest compliant outer diameter is about ${L(p.d)}.`,
  recSpiralNone: "No spiral geometry meets this code for the given rise. Consider another stair type.",
  verifyHeadroom: (p, L) => `Headroom ≥ ${L(p.h)} above the pitch line along the whole stair`,

  // toolbar & drawing
  viewDrawing: "Drawing", view3d: "3D model", elevation: "Elevation", plan: "Plan", section: "Section",
  reset: "Reset", resetTitle: "Restore default measurements for this stair type", savePng: "Save PNG", print: "Print",
  zoomIn: "Zoom in", zoomOut: "Zoom out", zoomFit: "Fit to view",
  d_upperFloor: "UPPER FLOOR", d_lowerFloor: "LOWER FLOOR", d_landing: "LANDING", d_up: "UP",
  d_totalRise: "total rise", d_totalGoing: "total going", d_minOpening: "min. opening", d_headroom: "headroom",
  d_flight: "flight", d_width: "width", d_overall: "overall", d_well: "well", d_handrail: "HANDRAIL ≈ 900",
  d_walkline: "walkline", d_column: "column", d_perTread: "per tread", d_total: "total", d_winders: "WINDERS",
  d_title: p => `${p.type} — ${p.view}`, d_elevation: "ELEVATION", d_plan: "PLAN", d_developed: "SECTION ALONG WALKLINE",
  d_units: p => `all dimensions in ${p.u}`, d_grid: "grid {a} / {b}", gridToggle: "Measuring grid", d_ok: "✓ Code compliant", d_fail: p => `✗ ${p.n} code violation${p.n > 1 ? "s" : ""}`,
  d_key: (p, L) => `${p.n} risers × ${L(p.R, { digits: 1 })} · ${p.t} treads · going ${L(p.G, { digits: 1 })} · ${fmt(p.a)}°`,
  d_empty: "Enter valid measurements", d_empty2: "to generate the drawing",
  d_flightN: "FLIGHT {n}", d_away: "→ away from viewer",
  orbit: "drag to orbit · scroll to zoom",
  summary: (p, L) => `${p.n} × ${L(p.R, { digits: 1 })} · going ${L(p.G, { digits: 1 })} · ${fmt(p.a)}°`,
};

const nb = {
  appKicker: "Trappedesign",
  appTitle: "Trappekalkulator",
  appSub: "Geometri og kravkontroll for TEK17, IRC/IBC, Part K og DIN 18065",
  settings: "Innstillinger", language: "Språk", units: "Enheter", theme: "Tema",
  themeSystem: "Auto", themeLight: "Lys", themeDark: "Mørk",

  secType: "Trappetype", secCode: "Regelverk", secMeasure: "Mål", secDetails: "Gulvbelegg og trinn",
  secResults: "Resultat", secChecks: "Kravkontroll", secSuggest: "Forslag", secVerify: "Kontroller også",

  fam_straight: "Rett", fam_lshaped: "L-trapp", fam_ushaped: "U-trapp", fam_spiral: "Spiral",
  desc_straight: "Ett sammenhengende løp. Enklest å bygge og å gå i.",
  desc_straightLanding: "To rette løp med repos mellom.",
  desc_lshaped: "To løp med 90° vending på et repos.",
  desc_lwinder: "Kvartsvingt trapp med svingte trinn. Sparer gulvplass.",
  desc_ushaped: "To parallelle løp med 180° vending på et repos i full bredde.",
  desc_uwinder: "Halvsvingt trapp med svingte trinn.",
  desc_spiral: "Kileformede trinn rundt en spindel. Minst plassbehov.",
  variant: "Utforming", variant_single: "Ett løp", variant_landing: "Med repos", variant_winders: "Svingte trinn",
  variant_midLanding: "Mellomrepos",
  hand: "Retning", hand_right: "Svinger til høyre", hand_left: "Svinger til venstre", hand_cw: "Med klokka", hand_ccw: "Mot klokka",
  risersType: "Opptrinn", risers_closed: "Lukket", risers_open: "Åpne",
  optional: "valgfritt", auto: "auto",

  field_totalRise: "Etasjehøyde", hint_totalRise: "Gulv til gulv, slik det er målt",
  field_totalRun: "Trappelengde", hint_totalRun: "Fra første til siste opptrinn, i plan",
  field_run1: "Løp 1, lengde", hint_run1: "Lengde i plan for inntrinnene før reposet",
  field_run2: "Løp 2, lengde", hint_run2: "Lengde i plan for inntrinnene etter reposet",
  field_flightRun: "Løpslengde", hint_flightRun: "Lengde i plan for inntrinnene i det lengste løpet",
  field_overall1: "Utvendig lengde", hint_overall1: "Utvendig mål langs løp 1, inkludert svingen",
  field_overall2: "Utvendig lengde, løp 2", hint_overall2: "Utvendig mål langs løp 2, inkludert svingen",
  field_stairWidth: "Fri bredde",
  hint_stairWidth: (p, L) => p.min ? `Krav: minst ${L(p.min)}` : "Ingen krav til bredde i denne kategorien",
  field_landingDepth: "Reposdybde", hint_landingDepth: "I gangretningen",
  field_wellGap: "Trappeøye", hint_wellGap: "Avstand mellom de to løpene",
  field_floorThickness: "Dekketykkelse over", hint_floorThickness: "Brukes til å beregne trappeåpningen for fri høyde",
  field_diameter: "Ytre diameter", hint_diameter: "Trappens totale diameter",
  field_spiralWidth: "Trinnbredde", hint_spiralWidth: "Fri bredde fra spindel til ytterkant",
  field_degPerStep: "Rotasjon per trinn", hint_degPerStep: "La stå tom for automatisk valg",
  field_numStepsOverride: "Antall opptrinn", hint_numStepsOverride: "La stå tom for beste antall som oppfyller kravene",
  field_finishBelow: "Gulvbelegg nede", hint_finishBelow: "Legges på gulvet du målte fra",
  field_finishAbove: "Gulvbelegg oppe", hint_finishAbove: "Legges på gulvet du målte til",
  field_treadThickness: "Trinntykkelse", hint_treadThickness: "Brukes for åpne opptrinn og fri høyde i spiraltrapp",
  field_nosing: "Overstikk", hint_nosing: "Hvor langt trinnet stikker ut over opptrinnet under",

  err_required: "Må fylles ut", err_nan: "Ikke et tall", err_integer: "Heltall",
  err_range: (p, L) => `Mellom ${formatRange(p.min, p.max, p.kind, L).replace("–", "og")}`,
  err_finish: "Ferdig etasjehøyde blir for liten", err_spiralWidth: "For bred for diameteren (spindel < 80 mm)",
  err_winderSize: "Må være minst bredden + 100 mm", err_tooFew: "For få opptrinn for denne utformingen",

  statusOk: "Oppfyller valgt regelverk", statusFail: p => `${p.n} krav er ikke oppfylt`,
  statusWarn: p => `${p.n} anbefaling${p.n > 1 ? "er" : ""} ikke fulgt`,
  m_risers: "Opptrinn", m_riser: "Opptrinnshøyde", m_going: "Inntrinn", m_goingWalk: "Inntrinn (ganglinje)", m_pitch: "Stigning",
  m_formula: "2S + I", m_treads: "Inntrinn (antall)", m_pitchLine: "Lengde stigningslinje", m_opening: "Min. trappeåpning",
  m_none: "ingen", m_flight1: "Løp 1", m_flight2: "Løp 2", m_goingF1: "Inntrinn L1", m_goingF2: "Inntrinn L2",
  m_landingHeight: "Reposhøyde", m_footprint: "Plassbehov", m_rotation: "Rotasjon / trinn",
  m_totalRotation: "Total rotasjon", m_turns: "omdreininger", m_headroom: "Fri høyde per omdreining", m_column: "Spindel Ø",
  m_innerOuter: "Inntrinn inne / ute", m_walkRadius: "Ganglinjeradius", m_walkLength: "Ganglinjelengde",
  m_finishedRise: "Ferdig etasjehøyde", m_minInner: "Smaleste indre inntrinn", m_minNarrow: "Smaleste trinnende",
  m_RT: "{r} O · {t} I",
  required: "Krav", advisory: "anbefaling",
  disclaimer: "Kun et planleggingsverktøy. Verdiene gjelder valgt regelverk og kategori; kontroller gjeldende utgave og eventuelle prosjektspesifikke krav.",
  emptyResults: "Rett opp de markerte målene for å se resultatet.",

  c_riser: "Opptrinnshøyde", c_going: "Inntrinn", c_goingShortest: "Inntrinn (korteste løp)", c_goingWalkline: "Inntrinn i ganglinjen",
  c_formula: "Trappeformel 2S + I", c_formula2: "Trappeformel (lengste inntrinn)", c_pitch: "Stigning", c_width: "Fri bredde",
  c_landing: "Reposdybde", c_flightRise: "Høyde på løp", c_flightRiseN: "Høyde på løp {flight}",
  c_flightRisers: "Opptrinn i løpet", c_flightRisersN: "Opptrinn i løp {flight}",
  c_innerGoing: (p, L) => `Inntrinn ${L(p.offset)} fra innerkant`, c_narrowEnd: "Inntrinn i smal ende",
  c_walklineRadius: "Ganglinjeradius", c_headroomTurn: "Fri høyde (én omdreining)", c_goingDiff: "Forskjell i inntrinn L1 / L2",
  c_openGap: "Åpning mellom trinn", c_overlap: "Overlapp (åpne opptrinn)", c_nosing: "Overstikk",

  what_totalGoing: "trappelengde", what_bothFlights: "løp 1 + løp 2", what_flightGoing: "løpslengde", what_walkline: "ganglinjelengde",
  recLength: (p, L, t) => `${p.n} opptrinn à ${L(p.R, { digits: 1 })} → ${t("what_" + p.what)} ${rangeTxt(p.lo, p.hi, L)} (inntrinn ${rangeTxt(p.gLo, p.gHi, L)})`,
  recNoSteps: "Ingen antall opptrinn gir godkjente trinn for denne høyden.",
  recWidth: (p, L) => `Øk fri bredde til minst ${L(Math.ceil(p.min))}.`,
  recLanding: (p, L) => `Øk reposdybden til minst ${L(Math.ceil(p.min))}.`,
  recWinderTaper: "De svingte trinnene blir for smale innerst. Øk utvendig lengde eller bredde, eller bruk repos i stedet.",
  recOpenGap: (p, L) => `Lukk opptrinnene, eller bruk trinn som er minst ${L(Math.ceil(p.t))} tykke.`,
  recOverlap: (p, L) => `La trinnene overlappe med minst ${L(p.min)}.`,
  recNosing: (p, L) => `Bruk et overstikk på ${formatRange(p.min, p.max, "length", L)}.`,
  recAddLanding: "Løpet er for høyt. Legg inn et repos (rett trapp med repos, L- eller U-trapp).",
  recRebalance: "Flytt opptrinn mellom løpene (endre løpslengdene) slik at hvert løp holder seg innenfor kravet.",
  recAuto: (p, L) => `Automatisk valg ville gitt ${p.n} opptrinn (${L(p.R, { digits: 1 })}), som oppfyller kravene.`,
  recSpiralDiameter: (p, L) => `Med ${L(p.width)} trinnbredde er minste godkjente ytre diameter ca. ${L(p.d)}.`,
  recSpiralNone: "Ingen spiraltrapp oppfyller kravene for denne høyden. Vurder en annen trappetype.",
  verifyHeadroom: (p, L) => `Fri høyde ≥ ${L(p.h)} over stigningslinjen i hele trappen`,

  viewDrawing: "Tegning", view3d: "3D-modell", elevation: "Oppriss", plan: "Plan", section: "Snitt",
  reset: "Tilbakestill", resetTitle: "Gjenopprett standardmål for denne trappetypen", savePng: "Lagre PNG", print: "Skriv ut",
  zoomIn: "Zoom inn", zoomOut: "Zoom ut", zoomFit: "Tilpass",
  d_upperFloor: "ØVRE ETASJE", d_lowerFloor: "NEDRE ETASJE", d_landing: "REPOS", d_up: "OPP",
  d_totalRise: "etasjehøyde", d_totalGoing: "trappelengde", d_minOpening: "min. åpning", d_headroom: "fri høyde",
  d_flight: "løp", d_width: "bredde", d_overall: "utvendig", d_well: "trappeøye", d_handrail: "HÅNDLØPER ≈ 900",
  d_walkline: "ganglinje", d_column: "spindel", d_perTread: "per trinn", d_total: "totalt", d_winders: "SVINGTE TRINN",
  d_title: p => `${p.type} — ${p.view}`, d_elevation: "OPPRISS", d_plan: "PLAN", d_developed: "SNITT LANGS GANGLINJEN",
  d_units: p => `alle mål i ${p.u}`, d_grid: "rutenett {a} / {b}", gridToggle: "Målerutenett", d_ok: "✓ Oppfyller kravene", d_fail: p => `✗ ${p.n} avvik fra kravene`,
  d_key: (p, L) => `${p.n} opptrinn × ${L(p.R, { digits: 1 })} · ${p.t} inntrinn · ${L(p.G, { digits: 1 })} · ${fmt(p.a)}°`,
  d_empty: "Fyll inn gyldige mål", d_empty2: "for å lage tegningen",
  d_flightN: "LØP {n}", d_away: "→ bort fra betrakteren",
  orbit: "dra for å rotere · rull for å zoome",
  summary: (p, L) => `${p.n} × ${L(p.R, { digits: 1 })} · inntrinn ${L(p.G, { digits: 1 })} · ${fmt(p.a)}°`,
};

function rangeTxt(lo, hi, L) {
  return Number.isFinite(hi) ? `${L(Math.ceil(lo))} – ${L(Math.floor(hi))}` : `≥ ${L(Math.ceil(lo))}`;
}

export const STRINGS = { en, nb };
export const LANGS = { en: "English", nb: "Norsk" };

/** Build a translate function for a language and a length formatter. */
export function makeT(lang, L) {
  const dict = STRINGS[lang] ?? en;
  const t = (key, p = {}) => {
    const v = dict[key] ?? en[key];
    if (v == null) return key;
    if (typeof v === "function") return v(p, L, t);
    return v.replace(/\{(\w+)\}/g, (_, k) => (p[k] ?? ""));
  };
  return t;
}

export function detectLang() {
  const l = (typeof navigator !== "undefined" ? navigator.language : "en").toLowerCase();
  return /^(nb|nn|no)\b/.test(l) ? "nb" : "en";
}

export const I18nContext = createContext({ t: k => k, lang: "en", L: v => `${v} mm` });
export const useI18n = () => useContext(I18nContext);
