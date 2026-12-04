// ─── Swedish, Danish and German versions of the building-code texts ──────────
// Keyed by the English text in buildingCodes.js; applied to every { en, nb } text there.
// Clause numbers and quoted terms stay as in the original regulation.

export const CODE_TEXTS = {
  // ── names ──
  "Norway · TEK17 – inside dwelling": { sv: "Norge · TEK17 – inom bostad", da: "Norge · TEK17 – inden for bolig", de: "Norwegen · TEK17 – innerhalb einer Wohnung" },
  "Norway · TEK17 – general": { sv: "Norge · TEK17 – allmänt", da: "Norge · TEK17 – generelt", de: "Norwegen · TEK17 – allgemein" },
  "Norway · TEK17 – main stair, several dwellings": { sv: "Norge · TEK17 – huvudtrappa, flera bostäder", da: "Norge · TEK17 – hovedtrappe, flere boliger", de: "Norwegen · TEK17 – Haupttreppe, mehrere Wohnungen" },
  "Norway · TEK17 – universal design": { sv: "Norge · TEK17 – universell utformning", da: "Norge · TEK17 – universelt design", de: "Norwegen · TEK17 – barrierefreie Gestaltung" },
  "Sweden · BFS 2024:9 (+ former BBR advice)": { sv: "Sverige · BFS 2024:9 (+ tidigare BBR-råd)", da: "Sverige · BFS 2024:9 (+ tidligere BBR-råd)", de: "Schweden · BFS 2024:9 (+ frühere BBR-Empfehlungen)" },
  "Denmark · BR18 – common access route, housing": { sv: "Danmark · BR18 – gemensam tillträdesväg, bostäder", da: "Danmark · BR18 – fælles adgangsvej, boliger", de: "Dänemark · BR18 – gemeinsamer Zugangsweg, Wohngebäude" },
  "Denmark · BR18 – common access route, other buildings": { sv: "Danmark · BR18 – gemensam tillträdesväg, andra byggnader", da: "Danmark · BR18 – fælles adgangsvej, andre bygninger", de: "Dänemark · BR18 – gemeinsamer Zugangsweg, sonstige Gebäude" },
  "USA · IRC 2021 – residential": { sv: "USA · IRC 2021 – bostäder", da: "USA · IRC 2021 – boliger", de: "USA · IRC 2021 – Wohngebäude" },
  "USA · IBC 2021 – commercial": { sv: "USA · IBC 2021 – verksamhetsbyggnader", da: "USA · IBC 2021 – erhvervsbygninger", de: "USA · IBC 2021 – Gewerbebauten" },
  "UK · Approved Document K – private stair": { sv: "Storbritannien · Approved Document K – privat trappa", da: "Storbritannien · Approved Document K – privat trappe", de: "Vereinigtes Königreich · Approved Document K – private Treppe" },
  "Germany · DIN 18065 – dwelling (≤ 2 units)": { sv: "Tyskland · DIN 18065 – bostadshus (≤ 2 bostäder)", da: "Tyskland · DIN 18065 – beboelse (≤ 2 boliger)", de: "Deutschland · DIN 18065 – Wohngebäude (≤ 2 Wohnungen)" },
  "Germany · DIN 18065 – other buildings": { sv: "Tyskland · DIN 18065 – andra byggnader", da: "Tyskland · DIN 18065 – andre bygninger", de: "Deutschland · DIN 18065 – sonstige Gebäude" },

  // ── notes ──
  "Riser height is not limited directly; the step formula governs it. Main stairs serving several dwellings are stricter (width ≥ 1.1 m, landing ≥ 1.5 m).": {
    sv: "Steghöjden begränsas inte direkt; den styrs av trappformeln. Huvudtrappor för flera bostäder har strängare krav (bredd ≥ 1,1 m, trapplan ≥ 1,5 m).",
    da: "Stigningen er ikke begrænset direkte; den styres af trappeformlen. Hovedtrapper til flere boliger har strengere krav (bredde ≥ 1,1 m, repos ≥ 1,5 m).",
    de: "Die Steigung ist nicht direkt begrenzt; sie ergibt sich aus der Schrittmaßregel. Haupttreppen für mehrere Wohnungen haben strengere Anforderungen (Breite ≥ 1,1 m, Podest ≥ 1,5 m).",
  },
  "Main stairs serving more than one dwelling need width ≥ 1.1 m; with universal design ≥ 1.2 m.": {
    sv: "Huvudtrappor för mer än en bostad kräver bredd ≥ 1,1 m; med universell utformning ≥ 1,2 m.",
    da: "Hovedtrapper til mere end én bolig kræver bredde ≥ 1,1 m; med universelt design ≥ 1,2 m.",
    de: "Haupttreppen für mehr als eine Wohnung benötigen eine Breite ≥ 1,1 m; bei barrierefreier Gestaltung ≥ 1,2 m.",
  },
  "Main stair in buildings with more than one dwelling. Includes the general rules of § 12-14 (1).": {
    sv: "Huvudtrappa i byggnader med mer än en bostad. Gäller utöver de allmänna reglerna i § 12-14 (1).",
    da: "Hovedtrappe i bygninger med mere end én bolig. Gælder ud over de generelle regler i § 12-14 (1).",
    de: "Haupttreppe in Gebäuden mit mehr als einer Wohnung. Gilt zusätzlich zu den allgemeinen Regeln in § 12-14 (1).",
  },
  "Buildings with requirements for universal design. Includes the rules of § 12-14 (1) and (2).": {
    sv: "Byggnader med krav på universell utformning. Gäller utöver reglerna i § 12-14 (1) och (2).",
    da: "Bygninger med krav om universelt design. Gælder ud over reglerne i § 12-14 (1) og (2).",
    de: "Gebäude mit Anforderungen an barrierefreie Gestaltung. Gilt zusätzlich zu § 12-14 (1) und (2).",
  },
  "Since 1 July 2025 the binding rules set no riser, going or width dimensions — only headroom and openings. Going, landing and guard values shown are Boverket's former general advice (advisory).": {
    sv: "Sedan 1 juli 2025 anger de bindande reglerna inga mått för steghöjd, stegdjup eller bredd — bara fri höjd och öppningar. Värdena för stegdjup, trapplan och räcken är Boverkets tidigare allmänna råd (rekommendationer).",
    da: "Siden 1. juli 2025 fastsætter de bindende regler ingen mål for stigning, grund eller bredde — kun fri højde og åbninger. Værdierne for grund, repos og værn er Boverkets tidligere almindelige råd (anbefalinger).",
    de: "Seit dem 1. Juli 2025 legen die verbindlichen Regeln keine Maße für Steigung, Auftritt oder Breite fest — nur Durchgangshöhe und Öffnungen. Die Werte für Auftritt, Podest und Geländer sind frühere allgemeine Empfehlungen von Boverket.",
  },
  "Stairs in common access routes serving two or more dwellings. Other buildings: going ≥ 0.28 m.": {
    sv: "Trappor i gemensamma tillträdesvägar för två eller flera bostäder. Andra byggnader: stegdjup ≥ 0,28 m.",
    da: "Trapper i fælles adgangsveje til to eller flere boliger. Andre bygninger: grund ≥ 0,28 m.",
    de: "Treppen in gemeinsamen Zugangswegen für zwei oder mehr Wohnungen. Sonstige Gebäude: Auftritt ≥ 0,28 m.",
  },
  "Stairs in common access routes in buildings other than housing.": {
    sv: "Trappor i gemensamma tillträdesvägar i andra byggnader än bostäder.",
    da: "Trapper i fælles adgangsveje i andre bygninger end boliger.",
    de: "Treppen in gemeinsamen Zugangswegen in anderen Gebäuden als Wohngebäuden.",
  },
  "One- and two-family dwellings. Riser and tread limits are measured nosing to nosing.": {
    sv: "En- och tvåbostadshus. Steghöjd och stegdjup mäts från stegnos till stegnos.",
    da: "En- og tofamiliehuse. Stigning og grund måles fra forkant til forkant.",
    de: "Ein- und Zweifamilienhäuser. Steigung und Auftritt werden von Vorderkante zu Vorderkante gemessen.",
  },
  "Commercial and other non-residential occupancies. Width 36 in is allowed for occupant load < 50.": {
    sv: "Verksamhetsbyggnader och andra byggnader än bostäder. Bredd 36 in tillåts vid persontal < 50.",
    da: "Erhvervsbygninger og andre bygninger end boliger. Bredde 36 in er tilladt ved personbelastning < 50.",
    de: "Gewerbebauten und andere Nichtwohngebäude. Bei weniger als 50 Personen ist eine Breite von 36 in zulässig.",
  },
  "Approved Document K sets no minimum width for private stairs.": {
    sv: "Approved Document K anger ingen minsta bredd för privata trappor.",
    da: "Approved Document K har ingen mindstebredde for private trapper.",
    de: "Approved Document K legt für private Treppen keine Mindestbreite fest.",
  },
  "Required stairs in residential buildings with up to two dwellings.": {
    sv: "Nödvändiga trappor i bostadshus med högst två bostäder.",
    da: "Nødvendige trapper i beboelsesbygninger med højst to boliger.",
    de: "Baurechtlich notwendige Treppen in Wohngebäuden mit bis zu zwei Wohnungen.",
  },
  "Required stairs in other buildings.": {
    sv: "Nödvändiga trappor i andra byggnader.",
    da: "Nødvendige trapper i andre bygninger.",
    de: "Baurechtlich notwendige Treppen in sonstigen Gebäuden.",
  },

  // ── also verify ──
  "Handrail on both sides, top edge 0.8–0.9 m above nosing (§ 12-14 (1) a–b)": {
    sv: "Ledstång på båda sidor, överkant 0,8–0,9 m över stegnosen (§ 12-14 (1) a–b)",
    da: "Håndliste i begge sider, overkant 0,8–0,9 m over trinforkanten (§ 12-14 (1) a–b)",
    de: "Handlauf auf beiden Seiten, Oberkante 0,8–0,9 m über der Stufenvorderkante (§ 12-14 (1) a–b)",
  },
  "At least 0.3 m between a door and the start or end of a flight": {
    sv: "Minst 0,3 m mellan en dörr och trapploppets början eller slut",
    da: "Mindst 0,3 m mellem en dør og trappeløbets start eller slutning",
    de: "Mindestens 0,3 m zwischen einer Tür und Anfang oder Ende des Treppenlaufs",
  },
  "At least 0.5 m between a door and the start or end of a flight": {
    sv: "Minst 0,5 m mellan en dörr och trapploppets början eller slut",
    da: "Mindst 0,5 m mellem en dør og trappeløbets start eller slutning",
    de: "Mindestens 0,5 m zwischen einer Tür und Anfang oder Ende des Treppenlaufs",
  },
  "Guarding and openings according to § 12-15": {
    sv: "Räcken och öppningar enligt § 12-15",
    da: "Værn og åbninger efter § 12-15",
    de: "Geländer und Öffnungen nach § 12-15",
  },
  "Handrails on both sides, at 0.8 m or at 0.9 + 0.7 m, continuing past the top and bottom steps (§ 12-14 (2) b)": {
    sv: "Ledstänger på båda sidor, på 0,8 m eller på 0,9 + 0,7 m, förbi översta och nedersta steget (§ 12-14 (2) b)",
    da: "Håndlister i begge sider, i 0,8 m eller i 0,9 + 0,7 m, ført forbi øverste og nederste trin (§ 12-14 (2) b)",
    de: "Handläufe auf beiden Seiten, in 0,8 m oder in 0,9 + 0,7 m Höhe, über die oberste und unterste Stufe hinausgeführt (§ 12-14 (2) b)",
  },
  "Tread nosings marked with luminance contrast ≥ 0.8, full width, max 0.04 m deep (§ 12-14 (2) c)": {
    sv: "Stegnosar markerade med luminanskontrast ≥ 0,8, i hela bredden, högst 0,04 m djupa (§ 12-14 (2) c)",
    da: "Trinforkanter markeret med luminanskontrast ≥ 0,8, i hele bredden, højst 0,04 m dybe (§ 12-14 (2) c)",
    de: "Stufenvorderkanten mit Leuchtdichtekontrast ≥ 0,8 markiert, über die ganze Breite, höchstens 0,04 m tief (§ 12-14 (2) c)",
  },
  "Landings at floors ≥ 1.5 m deep from nosing or guard to the opposite wall (§ 12-14 (2) d)": {
    sv: "Trapplan vid våningar ≥ 1,5 m djupa från stegnos eller räcke till motsatt vägg (§ 12-14 (2) d)",
    da: "Reposer ved etager ≥ 1,5 m dybe fra trinforkant eller værn til modstående væg (§ 12-14 (2) d)",
    de: "Podeste an Geschossen ≥ 1,5 m tief von Stufenvorderkante oder Geländer bis zur gegenüberliegenden Wand (§ 12-14 (2) d)",
  },
  "Winders in escape routes for many people: inner walkline ≥ 0.20 m (§ 12-14 (2) e)": {
    sv: "Svängda steg i utrymningsvägar för många personer: inre gånglinje ≥ 0,20 m (§ 12-14 (2) e)",
    da: "Svungne trin i flugtveje for mange personer: indre ganglinje ≥ 0,20 m (§ 12-14 (2) e)",
    de: "Verzogene Stufen in Rettungswegen für viele Personen: innere Lauflinie ≥ 0,20 m (§ 12-14 (2) e)",
  },
  "Handrails extended ≥ 0.3 m past the top and bottom steps, rounded ends, contrast ≥ 0.8 (§ 12-14 (3) b)": {
    sv: "Ledstänger ≥ 0,3 m förbi översta och nedersta steget, rundade ändar, kontrast ≥ 0,8 (§ 12-14 (3) b)",
    da: "Håndlister ført ≥ 0,3 m forbi øverste og nederste trin, afrundede ender, kontrast ≥ 0,8 (§ 12-14 (3) b)",
    de: "Handläufe ≥ 0,3 m über die oberste und unterste Stufe hinaus, abgerundete Enden, Kontrast ≥ 0,8 (§ 12-14 (3) b)",
  },
  "Tactile and visual warning zone before the top step and attention zone at the bottom step (§ 12-14 (3) c)": {
    sv: "Taktilt och visuellt varningsfält före översta steget och uppmärksamhetsfält vid nedersta steget (§ 12-14 (3) c)",
    da: "Taktilt og visuelt advarselsfelt før øverste trin og opmærksomhedsfelt ved nederste trin (§ 12-14 (3) c)",
    de: "Taktiles und visuelles Warnfeld vor der obersten Stufe und Aufmerksamkeitsfeld an der untersten Stufe (§ 12-14 (3) c)",
  },
  "Round handrail 40–45 mm, ≥ 45 mm clear of the wall (preaccepted)": {
    sv: "Rund ledstång 40–45 mm, ≥ 45 mm fritt avstånd till väggen (förgodkänd lösning)",
    da: "Rund håndliste 40–45 mm, ≥ 45 mm fri afstand til væggen (præaccepteret løsning)",
    de: "Runder Handlauf 40–45 mm, ≥ 45 mm Abstand zur Wand (vorakzeptierte Lösung)",
  },
  "Handrails on both sides unless clearly unnecessary (2 kap. 12 §); former advice: 0.9 m high, 0.3 m past the ends": {
    sv: "Ledstänger på båda sidor om det inte är uppenbart obehövligt (2 kap. 12 §); tidigare råd: 0,9 m höga, 0,3 m förbi ändarna",
    da: "Håndlister i begge sider, medmindre det klart er unødvendigt (2 kap. 12 §); tidligere råd: 0,9 m høje, 0,3 m forbi enderne",
    de: "Handläufe auf beiden Seiten, sofern nicht offensichtlich unnötig (2 kap. 12 §); frühere Empfehlung: 0,9 m hoch, 0,3 m über die Enden hinaus",
  },
  "Guards climb-proof up to 0.8 m; max 50 mm between guard and nosing (2 kap. 11 §)": {
    sv: "Räcken svåra att klättra på upp till 0,8 m; högst 50 mm mellan räcke och stegnos (2 kap. 11 §)",
    da: "Værn sikret mod klatring op til 0,8 m; højst 50 mm mellem værn og trinforkant (2 kap. 11 §)",
    de: "Geländer bis 0,8 m nicht bekletterbar; höchstens 50 mm zwischen Geländer und Stufenvorderkante (2 kap. 11 §)",
  },
  "Mark the start and end of each flight (not in single-family houses or inside flats) (2 kap. 8 §)": {
    sv: "Markera början och slutet av varje trapplopp (inte i småhus eller inne i lägenheter) (2 kap. 8 §)",
    da: "Markér start og slutning af hvert trappeløb (ikke i enfamiliehuse eller inde i lejligheder) (2 kap. 8 §)",
    de: "Anfang und Ende jedes Treppenlaufs markieren (nicht in Einfamilienhäusern oder innerhalb von Wohnungen) (2 kap. 8 §)",
  },
  "Handrails about 0.80 m high, continuous past landings, both sides where needed (§ 61)": {
    sv: "Ledstänger cirka 0,80 m höga, obrutna förbi trapplan, på båda sidor där det behövs (§ 61)",
    da: "Håndlister i ca. 0,80 m højde, ført ubrudt forbi reposer, i begge sider hvor det er nødvendigt (§ 61)",
    de: "Handläufe etwa 0,80 m hoch, durchgehend über Podeste, beidseitig wo erforderlich (§ 61)",
  },
  "Guard ≥ 1.20 m where the stairwell gap is wider than 0.30 m (§ 58)": {
    sv: "Räcke ≥ 1,20 m där trappögat är bredare än 0,30 m (§ 58)",
    da: "Værn ≥ 1,20 m hvor trappelysningen er bredere end 0,30 m (§ 58)",
    de: "Geländer ≥ 1,20 m, wenn das Treppenauge breiter als 0,30 m ist (§ 58)",
  },
  "BR18 has no rules for stairs inside a single dwelling": {
    sv: "BR18 har inga regler för trappor inne i en enskild bostad",
    da: "BR18 har ingen regler for trapper inde i en enkelt bolig",
    de: "BR18 enthält keine Regeln für Treppen innerhalb einer einzelnen Wohnung",
  },
  "Handrail 34–38 in above nosings on at least one side (R311.7.8)": {
    sv: "Ledstång 34–38 in över stegnosarna på minst en sida (R311.7.8)",
    da: "Håndliste 34–38 in over trinforkanterne i mindst én side (R311.7.8)",
    de: "Handlauf 34–38 in über den Stufenvorderkanten auf mindestens einer Seite (R311.7.8)",
  },
  "Riser and tread variation within a flight ≤ ⅜ in (R311.7.5)": {
    sv: "Variation i steghöjd och stegdjup inom ett trapplopp ≤ ⅜ in (R311.7.5)",
    da: "Variation i stigning og grund inden for et trappeløb ≤ ⅜ in (R311.7.5)",
    de: "Abweichung von Steigung und Auftritt innerhalb eines Laufs ≤ ⅜ in (R311.7.5)",
  },
  "Handrails on both sides, 34–38 in above nosings (1014)": {
    sv: "Ledstänger på båda sidor, 34–38 in över stegnosarna (1014)",
    da: "Håndlister i begge sider, 34–38 in over trinforkanterne (1014)",
    de: "Handläufe auf beiden Seiten, 34–38 in über den Stufenvorderkanten (1014)",
  },
  "Required width may be governed by occupant load (1005)": {
    sv: "Nödvändig bredd kan styras av persontalet (1005)",
    da: "Nødvendig bredde kan afhænge af personbelastningen (1005)",
    de: "Die erforderliche Breite kann von der Personenzahl abhängen (1005)",
  },
  "Winders and spiral stairs only where § 1011 permits them": {
    sv: "Svängda steg och spiraltrappor bara där § 1011 tillåter dem",
    da: "Svungne trin og spindeltrapper kun hvor § 1011 tillader dem",
    de: "Verzogene Stufen und Spindeltreppen nur, wo § 1011 sie zulässt",
  },
  "Handrail 900–1000 mm above the pitch line; both sides if width ≥ 1 m": {
    sv: "Ledstång 900–1000 mm över lutningslinjen; på båda sidor vid bredd ≥ 1 m",
    da: "Håndliste 900–1000 mm over hældningslinjen; i begge sider ved bredde ≥ 1 m",
    de: "Handlauf 900–1000 mm über der Steigungslinie; beidseitig ab 1 m Breite",
  },
  "Spiral and helical stairs: design to BS 5395-2": {
    sv: "Spiral- och vindeltrappor: utformas enligt BS 5395-2",
    da: "Spindel- og vindeltrapper: udformes efter BS 5395-2",
    de: "Spindel- und Wendeltreppen: nach BS 5395-2 planen",
  },
  "Loft conversions may accept 1.9 m headroom at the centre line": {
    sv: "Vid vindsinredning kan 1,9 m fri höjd i mittlinjen godtas",
    da: "Ved tagetageindretning kan 1,9 m fri højde i midterlinjen accepteres",
    de: "Bei Dachausbauten können 1,9 m Durchgangshöhe in der Mittellinie zulässig sein",
  },
  "Handrail 800–1150 mm above nosing": {
    sv: "Ledstång 800–1150 mm över stegnosen",
    da: "Håndliste 800–1150 mm over trinforkanten",
    de: "Handlauf 800–1150 mm über der Stufenvorderkante",
  },
  "Check the Landesbauordnung for additional requirements": {
    sv: "Kontrollera Landesbauordnung för ytterligare krav",
    da: "Kontrollér Landesbauordnung for yderligere krav",
    de: "Weitere Anforderungen der Landesbauordnung prüfen",
  },
  "Handrail 800–1150 mm above nosing, both sides where required": {
    sv: "Ledstång 800–1150 mm över stegnosen, på båda sidor där det krävs",
    da: "Håndliste 800–1150 mm over trinforkanten, i begge sider hvor det kræves",
    de: "Handlauf 800–1150 mm über der Stufenvorderkante, beidseitig wo erforderlich",
  },

  // ── clause references ──
  "§ 12-14 (1) c – equal risers throughout": { sv: "§ 12-14 (1) c – lika steghöjd i hela trappan", da: "§ 12-14 (1) c – ens stigning i hele trappen", de: "§ 12-14 (1) c – gleiche Steigung in der ganzen Treppe" },
  "§ 12-14 (1) d – going ≥ 0.25 m on the walkline": { sv: "§ 12-14 (1) d – stegdjup ≥ 0,25 m i gånglinjen", da: "§ 12-14 (1) d – grund ≥ 0,25 m i ganglinjen", de: "§ 12-14 (1) d – Auftritt ≥ 0,25 m auf der Lauflinie" },
  "Preaccepted: 2R + G = 620 ± 20 mm": { sv: "Förgodkänd lösning: 2 steghöjder + stegdjup = 620 ± 20 mm", da: "Præaccepteret: 2 stigninger + grund = 620 ± 20 mm", de: "Vorakzeptiert: 2 Steigungen + Auftritt = 620 ± 20 mm" },
  "§ 12-14 (1) h/i – 0.80 m, +0.10 m if not straight": { sv: "§ 12-14 (1) h/i – 0,80 m, +0,10 m om trappan inte är rak", da: "§ 12-14 (1) h/i – 0,80 m, +0,10 m hvis trappen ikke er lige", de: "§ 12-14 (1) h/i – 0,80 m, +0,10 m bei nicht geraden Treppen" },
  "§ 12-14 (1) h – 2.0 m": { sv: "§ 12-14 (1) h – fri höjd 2,0 m", da: "§ 12-14 (1) h – fri højde 2,0 m", de: "§ 12-14 (1) h – Durchgangshöhe 2,0 m" },
  "§ 12-14 (1) e – landing when rise > 3.3 m": { sv: "§ 12-14 (1) e – trapplan vid höjdskillnad > 3,3 m", da: "§ 12-14 (1) e – repos ved højdeforskel > 3,3 m", de: "§ 12-14 (1) e – Podest bei Höhenunterschied > 3,3 m" },
  "Preaccepted: landing ≥ flight width; ≥ 1.8 m in straight stairs": { sv: "Förgodkänd lösning: trapplan ≥ trappans bredd; ≥ 1,8 m i raka trappor", da: "Præaccepteret: repos ≥ trappens bredde; ≥ 1,8 m i lige trapper", de: "Vorakzeptiert: Podest ≥ Laufbreite; ≥ 1,8 m bei geraden Treppen" },
  "§ 12-14 (2) e – inner walkline (0.3 m from inner rail) ≥ 0.15 m": { sv: "§ 12-14 (2) e – inre gånglinje (0,3 m från inre ledstång) ≥ 0,15 m", da: "§ 12-14 (2) e – indre ganglinje (0,3 m fra indre håndliste) ≥ 0,15 m", de: "§ 12-14 (2) e – innere Lauflinie (0,3 m vom inneren Handlauf) ≥ 0,15 m" },
  "§ 12-15 – openings ≤ 0.10 m": { sv: "§ 12-15 – öppningar ≤ 0,10 m", da: "§ 12-15 – åbninger ≤ 0,10 m", de: "§ 12-15 – Öffnungen ≤ 0,10 m" },
  "§ 12-14 (1) b – handrail top 0.8–0.9 m": { sv: "§ 12-14 (1) b – ledstångens överkant 0,8–0,9 m", da: "§ 12-14 (1) b – håndlistens overkant 0,8–0,9 m", de: "§ 12-14 (1) b – Oberkante Handlauf 0,8–0,9 m" },
  "§ 12-15 (3) – guard ≥ 1.0 m (drop ≤ 10 m); ≥ 0.9 m on stairs": { sv: "§ 12-15 (3) – räcke ≥ 1,0 m (fallhöjd ≤ 10 m); ≥ 0,9 m i trappor", da: "§ 12-15 (3) – værn ≥ 1,0 m (faldhøjde ≤ 10 m); ≥ 0,9 m ved trapper", de: "§ 12-15 (3) – Geländer ≥ 1,0 m (Absturzhöhe ≤ 10 m); ≥ 0,9 m an Treppen" },
  "§ 12-15 (5) – openings ≤ 0.10 m": { sv: "§ 12-15 (5) – öppningar ≤ 0,10 m", da: "§ 12-15 (5) – åbninger ≤ 0,10 m", de: "§ 12-15 (5) – Öffnungen ≤ 0,10 m" },
  "§ 12-14 (1) h/i – 0.90 m, +0.10 m if not straight": { sv: "§ 12-14 (1) h/i – 0,90 m, +0,10 m om trappan inte är rak", da: "§ 12-14 (1) h/i – 0,90 m, +0,10 m hvis trappen ikke er lige", de: "§ 12-14 (1) h/i – 0,90 m, +0,10 m bei nicht geraden Treppen" },
  "§ 12-14 (1) h – 2.1 m": { sv: "§ 12-14 (1) h – fri höjd 2,1 m", da: "§ 12-14 (1) h – fri højde 2,1 m", de: "§ 12-14 (1) h – Durchgangshöhe 2,1 m" },
  "§ 12-14 (2) a – width ≥ 1.10 m, +0.10 m if not straight": { sv: "§ 12-14 (2) a – bredd ≥ 1,10 m, +0,10 m om trappan inte är rak", da: "§ 12-14 (2) a – bredde ≥ 1,10 m, +0,10 m hvis trappen ikke er lige", de: "§ 12-14 (2) a – Breite ≥ 1,10 m, +0,10 m bei nicht geraden Treppen" },
  "§ 12-14 (2) b – one rail at 0.8 m, or two at 0.9 and 0.7 m": { sv: "§ 12-14 (2) b – en ledstång på 0,8 m, eller två på 0,9 och 0,7 m", da: "§ 12-14 (2) b – én håndliste i 0,8 m, eller to i 0,9 og 0,7 m", de: "§ 12-14 (2) b – ein Handlauf in 0,8 m oder zwei in 0,9 und 0,7 m" },
  "§ 12-14 (3) a – main stair width ≥ 1.20 m": { sv: "§ 12-14 (3) a – huvudtrappans bredd ≥ 1,20 m", da: "§ 12-14 (3) a – hovedtrappens bredde ≥ 1,20 m", de: "§ 12-14 (3) a – Breite der Haupttreppe ≥ 1,20 m" },
  "Former BBR 8:232 advice – going ≥ 0.25 m on the walkline": { sv: "Tidigare BBR 8:232 råd – stegdjup ≥ 0,25 m i gånglinjen", da: "Tidligere BBR 8:232 råd – grund ≥ 0,25 m i ganglinjen", de: "Frühere BBR-Empfehlung 8:232 – Auftritt ≥ 0,25 m auf der Lauflinie" },
  "Former BBR 8:232 advice – landing ≥ 1.3 m inside a dwelling (1.5 m in blocks of flats)": { sv: "Tidigare BBR 8:232 råd – trapplan ≥ 1,3 m inom bostad (1,5 m i flerbostadshus)", da: "Tidligere BBR 8:232 råd – repos ≥ 1,3 m i en bolig (1,5 m i etageboliger)", de: "Frühere BBR-Empfehlung 8:232 – Podest ≥ 1,3 m in einer Wohnung (1,5 m in Mehrfamilienhäusern)" },
  "Former BBR 8:2321 advice – guard ≥ 0.9 m (1.1 m outside the dwelling)": { sv: "Tidigare BBR 8:2321 råd – räcke ≥ 0,9 m (1,1 m utanför bostaden)", da: "Tidligere BBR 8:2321 råd – værn ≥ 0,9 m (1,1 m uden for boligen)", de: "Frühere BBR-Empfehlung 8:2321 – Geländer ≥ 0,9 m (1,1 m außerhalb der Wohnung)" },
  "BR18 § 59 – no fixed number; 89 mm is common practice (DS/EN 1176)": { sv: "BR18 § 59 – inget fast mått; 89 mm är vanlig praxis (DS/EN 1176)", da: "BR18 § 59 – intet fast mål; 89 mm er almindelig praksis (DS/EN 1176)", de: "BR18 § 59 – kein fester Wert; 89 mm ist übliche Praxis (DS/EN 1176)" },
};
