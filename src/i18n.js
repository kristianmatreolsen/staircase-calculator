// ─── Translations (English, Norwegian bokmål; Swedish, Danish, German in ./locales) ───────────────────────────────
// Values are strings with {placeholders} or functions (params, L) => string, where L
// formats a length in mm according to the selected unit system.

import { createContext, useContext } from "react";
import { fmt, formatRange, rangeTxt } from "./utils/units.js";
import sv from "./locales/sv.js";
import da from "./locales/da.js";
import de from "./locales/de.js";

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

// ─── Build sheet, sharing, export and printing ───────────────────────────────

Object.assign(en, {
  viewBuild: "Build sheet",
  field_handrailHeight: "Handrail height", hint_handrailHeight: "Top of the rail above the nosing line",
  field_guardHeight: "Guard height", hint_guardHeight: "On open sides of landings and floors",
  field_guardGap: "Largest guard opening", hint_guardGap: "Sphere that must not pass through",
  m_openFrom: "Stairwell opening", m_openFromVal: "above tread {n}+",
  b_title: "Build sheet", b_cutList: "Cut list", b_item: "Item", b_qty: "Qty", b_size: "Size", b_note: "Note",
  b_sizeOrder: "Sizes are length × width × thickness. Tread length is the clear width; add any housing depth into the stringers.",
  cl_tread: "Tread", cl_winderTread: "Winder tread", cl_spiralTread: "Spiral tread", cl_column: "Centre column",
  cl_riser: "Riser board", cl_stringer: "Stringer", cl_landing: "Landing", cl_handrail: "Handrail", cl_balusters: "Balusters",
  cl_seeTemplates: "see the templates below", cl_seeTemplate: "see the template below", cl_columnNote: "length includes handrail height",
  cl_flightN: "flight {n}", cl_landingNote: "supporting structure not included", cl_perSide: "length per open side",
  cl_balusterNote: "{n} per tread, per open side",
  b_stringers: "Stringer layout", b_flight: "Flight", b_square: "Framing square (rise / run)", b_pitch: "Pitch",
  b_risersTreads: "Risers / treads", b_length: "Board length", b_notch: "Notch depth", b_minWidth: "Min. board width", b_firstCut: "First step on stringer",
  b_stringerHelp: p => `Mark each step with the framing square set to rise and run. Cut the first step ${p.t} lower than the others so the bottom tread ends up at the right height.`,
  b_templates: "Winder templates", b_templatesHelp: "Tread outlines in plan, front edge at the bottom. Mirror them for the opposite hand. Dimensions are edge lengths in the order drawn.",
  b_templateN: "Tread {n}", b_front: "front edge (nosing line)", b_walk: "Walkline", b_inner: "inner", b_outer: "outer",
  b_addNosing: p => `Add ${p.n} nosing along the front edge.`,
  b_spiralTpl: "Spiral tread template (all treads are identical)", b_angle: "Angle", b_innerR: "Inner radius", b_outerR: "Outer radius",
  b_side: "Side length", b_chordIn: "Inner edge (chord)", b_chordOut: "Outer edge (chord)",
  b_opening: "Stairwell opening",
  b_openFrom: "The upper floor must be open above tread {n} and every tread after it.",
  b_openNone: "No opening is needed above the stair for headroom.",
  b_openLanding: "The landing is also under the opening.",
  b_openLength: p => `Minimum opening length along the stair: ${p.l}.`,
  b_openHelp: p => `Based on ${p.h} headroom above the nosings and an upper floor ${p.f} thick (change it under Floor finishes & treads).`,
  b_assumptions: "Assumptions",
  b_assumptionsText: p => `Handrail extends ${p.ext} at each end. Balusters ${p.bal} wide. Stringer sizes assume a ${p.waist} waist below the notches and include ${p.allow} length allowance. These sizes are a starting point only; they are not a structural calculation.`,
  d_opening: "STAIRWELL OPENING", d_scale: p => `scale 1:${p.n} on ${p.paper}`, d_noFit: "does not fit",
  share: "Copy link to this design", linkCopied: "Link copied",
  export: "Export", exportPng: "PNG image", exportSvg: "SVG drawing", exportDxf: "DXF for CAD",
  printTitle: "Print", paper: "Paper", scale: "Scale", scaleAuto: "Auto", printNow: "Print",
  printFits: p => `Prints at 1:${p.n} on ${p.paper}.`, printNoFit: p => `Does not fit at 1:${p.n} on ${p.paper}. Choose a smaller scale or larger paper.`,
  printBuild: "Prints the build sheet on A4.", loading3d: "Loading 3D model…",
  viewAbout: "About",
  aboutTitle: "About the Staircase Calculator",
  aboutIntro: "A free, open-source tool for designing stairs: it calculates the steps, checks them against the building code you choose, and gives you drawings, a 3D model and a build sheet. Below is a short guide and answers to common questions.",
  aboutSource: "Source code on GitHub", aboutFeedback: "Report a problem or suggest a feature",
  aboutNoGuide: "The guide is part of the published site; open the live app to read it.",
  c_handrail: "Handrail height", c_guardHeight: "Guard height", c_guardGap: "Guard opening", c_nosingSum: "Going + nosing",
  recHandrail: (p, L) => `Set the handrail between ${L(p.min)} and ${L(p.max)} above the nosing line.`,
  recGuard: (p, L) => `Raise the guard to at least ${L(Math.ceil(p.min))}.`,
  recGuardGap: (p, L) => `Reduce guard openings to at most ${L(Math.floor(p.max))}.`,
  recNosingSum: (p, L) => `Increase the nosing to at least ${L(Math.ceil(p.min))}, or the going to 260 mm.`,
});

Object.assign(nb, {
  viewBuild: "Byggeliste",
  field_handrailHeight: "Høyde håndløper", hint_handrailHeight: "Overkant håndløper over trinnforkant",
  field_guardHeight: "Rekkverkshøyde", hint_guardHeight: "På åpne sider av repos og dekker",
  field_guardGap: "Største åpning i rekkverk", hint_guardGap: "Kule som ikke skal kunne passere",
  m_openFrom: "Trappeåpning", m_openFromVal: "over trinn {n}+",
  b_title: "Byggeliste", b_cutList: "Kappliste", b_item: "Del", b_qty: "Antall", b_size: "Mål", b_note: "Merknad",
  b_sizeOrder: "Mål er lengde × bredde × tykkelse. Trinnlengden er fri bredde; legg til eventuell innfelling i vangene.",
  cl_tread: "Trinn", cl_winderTread: "Svingt trinn", cl_spiralTread: "Spiraltrinn", cl_column: "Spindel",
  cl_riser: "Opptrinnsplate", cl_stringer: "Vange", cl_landing: "Repos", cl_handrail: "Håndløper", cl_balusters: "Spiler",
  cl_seeTemplates: "se malene nedenfor", cl_seeTemplate: "se malen nedenfor", cl_columnNote: "lengden inkluderer høyde til håndløper",
  cl_flightN: "løp {n}", cl_landingNote: "bærekonstruksjon ikke inkludert", cl_perSide: "lengde per åpen side",
  cl_balusterNote: "{n} per trinn, per åpen side",
  b_stringers: "Vangeoppsett", b_flight: "Løp", b_square: "Vinkelhake (opptrinn / inntrinn)", b_pitch: "Stigning",
  b_risersTreads: "Opptrinn / inntrinn", b_length: "Bordlengde", b_notch: "Utsparingsdybde", b_minWidth: "Min. bordbredde", b_firstCut: "Første trinn på vangen",
  b_stringerHelp: p => `Merk av hvert trinn med vinkelhaken satt til opptrinn og inntrinn. Kapp første trinn ${p.t} lavere enn de andre, slik at nederste trinn får riktig høyde.`,
  b_templates: "Maler for svingte trinn", b_templatesHelp: "Trinnets omriss i plan, med forkanten nederst. Speil dem for motsatt retning. Målene er kantlengder i tegnet rekkefølge.",
  b_templateN: "Trinn {n}", b_front: "forkant (trinnforkant)", b_walk: "Ganglinje", b_inner: "inne", b_outer: "ute",
  b_addNosing: p => `Legg til ${p.n} overstikk langs forkanten.`,
  b_spiralTpl: "Mal for spiraltrinn (alle trinn er like)", b_angle: "Vinkel", b_innerR: "Indre radius", b_outerR: "Ytre radius",
  b_side: "Sidelengde", b_chordIn: "Innerkant (korde)", b_chordOut: "Ytterkant (korde)",
  b_opening: "Trappeåpning",
  b_openFrom: "Etasjeskillet må være åpent over trinn {n} og alle trinn etter det.",
  b_openNone: "Det trengs ingen åpning over trappen for fri høyde.",
  b_openLanding: "Reposet ligger også under åpningen.",
  b_openLength: p => `Minste åpningslengde langs trappen: ${p.l}.`,
  b_openHelp: p => `Basert på ${p.h} fri høyde over trinnforkant og et ${p.f} tykt dekke over (endres under Gulvbelegg og trinn).`,
  b_assumptions: "Forutsetninger",
  b_assumptionsText: p => `Håndløperen forlenges ${p.ext} i hver ende. Spiler er ${p.bal} brede. Vangemålene forutsetter ${p.waist} materiale under utsparingene og inkluderer ${p.allow} i lengdetillegg. Målene er kun et utgangspunkt og ikke en statisk beregning.`,
  d_opening: "TRAPPEÅPNING", d_scale: p => `målestokk 1:${p.n} på ${p.paper}`, d_noFit: "får ikke plass",
  share: "Kopier lenke til denne trappen", linkCopied: "Lenke kopiert",
  export: "Eksporter", exportPng: "PNG-bilde", exportSvg: "SVG-tegning", exportDxf: "DXF for CAD",
  printTitle: "Skriv ut", paper: "Papir", scale: "Målestokk", scaleAuto: "Auto", printNow: "Skriv ut",
  printFits: p => `Skrives ut i 1:${p.n} på ${p.paper}.`, printNoFit: p => `Får ikke plass i 1:${p.n} på ${p.paper}. Velg mindre målestokk eller større papir.`,
  printBuild: "Skriver ut byggelisten på A4.", loading3d: "Laster 3D-modell…",
  viewAbout: "Om",
  aboutTitle: "Om trappekalkulatoren",
  aboutIntro: "Et gratis verktøy med åpen kildekode for å prosjektere trapper: det beregner trinnene, kontrollerer dem mot regelverket du velger, og gir deg tegninger, 3D-modell og byggeliste. Nedenfor finner du en kort veiledning og svar på vanlige spørsmål.",
  aboutSource: "Kildekode på GitHub", aboutFeedback: "Meld fra om feil eller foreslå forbedringer",
  aboutNoGuide: "Veiledningen er en del av det publiserte nettstedet; åpne appen på nett for å lese den.",
  c_handrail: "Høyde håndløper", c_guardHeight: "Rekkverkshøyde", c_guardGap: "Åpning i rekkverk", c_nosingSum: "Inntrinn + overstikk",
  recHandrail: (p, L) => `Monter håndløperen mellom ${L(p.min)} og ${L(p.max)} over trinnforkant.`,
  recGuard: (p, L) => `Øk rekkverkshøyden til minst ${L(Math.ceil(p.min))}.`,
  recGuardGap: (p, L) => `Reduser åpningene i rekkverket til maks ${L(Math.floor(p.max))}.`,
  recNosingSum: (p, L) => `Øk overstikket til minst ${L(Math.ceil(p.min))}, eller inntrinnet til 260 mm.`,
});

export const STRINGS = { en, nb, sv, da, de };
/** Interface languages: code → [short label, name]. */
export const LANGS = { en: ["EN", "English"], nb: ["NO", "Norsk"], sv: ["SV", "Svenska"], da: ["DA", "Dansk"], de: ["DE", "Deutsch"] };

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

/**
 * Interface language for a first visit. Each language page (/no/, /sv/, /da/, /de/) sets
 * data-page on <html> and starts in its own language; the main page follows the browser.
 */
export function detectLang() {
  const page = typeof document !== "undefined" ? document.documentElement.dataset.page : null;
  if (page && page !== "en" && STRINGS[page]) return page;
  const l = (typeof navigator !== "undefined" ? navigator.language : "en").toLowerCase();
  if (/^(nb|nn|no)\b/.test(l)) return "nb";
  if (/^sv\b/.test(l)) return "sv";
  if (/^da\b/.test(l)) return "da";
  if (/^de\b/.test(l)) return "de";
  return "en";
}

/** Building code for a first visit: from the language page, otherwise from the browser locale. */
export function detectCode(fallback) {
  const fromPage = typeof document !== "undefined" ? document.documentElement.dataset.code : null;
  if (fromPage) return fromPage;
  const l = (typeof navigator !== "undefined" ? navigator.language : "").toLowerCase();
  if (l === "en-us") return "US_IRC";
  if (l === "en-gb") return "GB";
  if (/^(sv)\b/.test(l)) return "SE";
  if (/^(da)\b/.test(l)) return "DK";
  if (/^(de)\b/.test(l)) return "DE";
  return fallback;
}

export const I18nContext = createContext({ t: k => k, lang: "en", L: v => `${v} mm` });
export const useI18n = () => useContext(I18nContext);
