// ─── Search-engine landing pages ─────────────────────────────────────────────
// One entry per language. The build (scripts/seo-pages.mjs) writes a static HTML page for
// each, with its own title, description, links between the language versions, structured
// data and a guide that is part of the HTML (readable without JavaScript).
//
// Values quoted here are the same as in src/config/buildingCodes.js — keep them in sync.

export const SITE = "https://kristianmatreolsen.github.io/staircase-calculator/";
export const REPO = "https://github.com/kristianmatreolsen/staircase-calculator";

export const PAGES = [
  {
    lang: "en",
    path: "",
    locale: "en_GB",
    code: null, // chosen from the browser language
    title: "Staircase Calculator – free stair design with winders, spiral stairs and code checks",
    description: "Free online staircase calculator: number of steps, riser height and going, winders and spiral stairs. Checks IRC/IBC, Approved Document K, DIN 18065 and TEK17, with drawings, a 3D model, a cut list and DXF export.",
    name: "Staircase Calculator",
    langName: "English",
    uiNote: "",
    sections: [
      {
        h: "A free staircase calculator for the whole design",
        p: [
          "Enter the floor-to-floor height and the space you have, and the staircase calculator works out the number of steps, the riser height and the going. It chooses the step count that meets every rule of the selected building code, then draws the stair to scale and builds a 3D model you can rotate.",
          "It handles straight stairs, stairs with a mid-landing, L-shaped and U-shaped stairs with a landing or with winders, and spiral stairs, turning left or right. Everything runs in your browser — free, with no sign-up.",
        ],
      },
      {
        h: "How to calculate a staircase",
        list: [
          "Measure the total rise from finished floor to finished floor. If you measure between bare floors, enter the floor finishes separately.",
          "Measure the space available for the stair (the total going), or the overall length for winder stairs.",
          "Choose the stair type and your building code. The calculator picks the number of risers and shows riser height, going, pitch and the step formula 2R + G.",
          "Read the compliance checks. If something fails, the suggestions tell you which going or width would work.",
          "Open the build sheet for the cut list, the stringer layout and templates for winder treads.",
        ],
      },
      {
        h: "Building codes",
        p: ["Each check names the clause it comes from. Supported codes:"],
        list: [
          "USA — IRC 2021 (residential): riser ≤ 7¾ in, tread ≥ 10 in, width ≥ 36 in, headroom ≥ 6 ft 8 in, spiral stair rules.",
          "USA — IBC 2021 (commercial): riser 4–7 in, tread ≥ 11 in, width ≥ 44 in, guards ≥ 42 in.",
          "UK — Approved Document K (private stair): rise 150–220 mm, going 220–300 mm, 2R + G 550–700 mm, pitch ≤ 42°.",
          "Germany — DIN 18065; Norway — TEK17; Sweden — BFS 2024:9; Denmark — BR18.",
        ],
      },
      {
        h: "The step formula",
        p: ["A comfortable stair has twice the riser plus the going (2R + G) at about 600–650 mm, which matches the length of a normal step. With a 180 mm riser that gives a going of about 260 mm and a pitch of about 35°. The calculator shows the formula for every design and uses it to choose the number of steps."],
      },
    ],
    faq: [
      ["How many steps do I need?", "Divide the total rise by the maximum riser height allowed by your code and round up. The calculator does this for every possible step count and picks the one that meets all requirements with the most comfortable step."],
      ["What is the difference between rise and going?", "The rise (riser height) is the vertical height of one step. The going is the horizontal depth of one tread, measured from nosing to nosing. A stair with n risers has n − 1 treads."],
      ["What is a good stair angle?", "Most comfortable stairs are between 30° and 37°. The UK limits private stairs to 42°; other codes limit the angle indirectly through riser and going."],
      ["How much headroom does a staircase need?", "2.0 m in most European codes (2.1 m in some cases) and 80 in (6 ft 8 in) in the IRC and IBC. The calculator shows how large the opening in the floor above must be."],
      ["Is the staircase calculator free?", "Yes. It is free and open source, works in any modern browser and needs no account."],
    ],
  },
  {
    lang: "nb",
    path: "no/",
    locale: "nb_NO",
    code: "NO_DWELLING",
    title: "Trappekalkulator – beregn trapp etter TEK17 (gratis)",
    description: "Gratis trappekalkulator: beregn antall trinn, opptrinn og inntrinn etter TEK17. Rett trapp, L- og U-trapp med repos eller svingte trinn og spiraltrapp – med tegninger, 3D-modell, kappliste og DXF.",
    name: "Trappekalkulator",
    langName: "Norsk",
    uiNote: "",
    sections: [
      {
        h: "Gratis trappekalkulator etter TEK17",
        p: [
          "Fyll inn etasjehøyden og plassen du har, så beregner trappekalkulatoren antall trinn, opptrinn og inntrinn. Den velger antall opptrinn som oppfyller kravene i TEK17 § 12-14, tegner trappen i målestokk og lager en 3D-modell du kan rotere.",
          "Kalkulatoren håndterer rett trapp, rett trapp med mellomrepos, L-trapp og U-trapp med repos eller svingte trinn, og spiraltrapp – med sving til høyre eller venstre. Alt kjører i nettleseren, gratis og uten innlogging.",
        ],
      },
      {
        h: "Slik beregner du en trapp",
        list: [
          "Mål etasjehøyden fra ferdig gulv til ferdig gulv. Måler du mellom råbetong eller bjelkelag, legger du inn gulvbelegget i tillegg.",
          "Mål hvor lang trappen kan bli (trappelengden), eller utvendig lengde for trapp med svingte trinn.",
          "Velg trappetype og regelverk. Kalkulatoren velger antall opptrinn og viser opptrinn, inntrinn, stigning og trappeformelen.",
          "Se kravkontrollen. Er noe ikke oppfylt, får du forslag til lengde eller bredde som fungerer.",
          "Åpne byggelisten for kappliste, vangeoppsett og maler for svingte trinn.",
        ],
      },
      {
        h: "Krav til trapp i TEK17",
        list: [
          "Trappeformelen: 2 opptrinn + 1 inntrinn = 620 mm ± 20 mm, målt i ganglinjen (preakseptert ytelse).",
          "Inntrinn minst 0,25 m i ganglinjen, og like høye opptrinn i hele trappen.",
          "Fri bredde minst 0,9 m (0,8 m inne i en boenhet), og 0,1 m mer for svingt trapp og spiraltrapp.",
          "Fri høyde minst 2,1 m (2,0 m inne i en boenhet).",
          "Repos ved høydeforskjell over 3,3 m, minst like dypt som trappen er bred og minst 1,8 m langt i rett trapp.",
          "Svingt trapp: inntrinn minst 0,15 m i indre ganglinje, 0,3 m fra håndløperen.",
          "Håndløper på begge sider med overkant 0,8–0,9 m, rekkverk minst 0,9 m i trapp og 1,0 m på repos og dekke, åpninger maks 0,10 m.",
          "Egne valg for hovedtrapp i bygg med flere boenheter (bredde 1,1 m) og universell utforming (bredde 1,2 m).",
        ],
      },
      {
        h: "Trappeformelen",
        p: ["En behagelig trapp har to opptrinn pluss ett inntrinn på rundt 620 mm – omtrent lengden av et vanlig skritt. Med 180 mm opptrinn gir det 260 mm inntrinn og en stigning på omtrent 35°. Kalkulatoren viser trappeformelen for hver trapp og bruker den til å velge antall trinn."],
      },
    ],
    faq: [
      ["Hvor mange trinn trenger jeg?", "Del etasjehøyden på ønsket opptrinnshøyde og rund av. Kalkulatoren prøver alle mulige antall og velger det som oppfyller TEK17 med mest komfortable trinn – for eksempel 15 opptrinn à 180 mm for 2,7 m etasjehøyde."],
      ["Hva er forskjellen på opptrinn og inntrinn?", "Opptrinnet er høyden på ett trinn. Inntrinnet er dybden på trinnet, målt fra trinnforkant til trinnforkant. En trapp med n opptrinn har n − 1 inntrinn."],
      ["Hvor bred må en trapp være etter TEK17?", "Minst 0,9 m, eller 0,8 m for trapp inne i en boenhet. Svingte trapper og spiraltrapper må være 0,1 m bredere. Hovedtrapp i bygg med flere boenheter må være minst 1,1 m."],
      ["Hvor stort hull i dekket trenger trappen?", "Det må være minst 2,0 m (inne i boenhet) eller 2,1 m fri høyde over trinnforkanten. Kalkulatoren regner ut minste trappeåpning og viser hvilke trinn som må ha åpent over seg."],
      ["Er trappekalkulatoren gratis?", "Ja. Den er gratis og åpen kildekode, virker i alle moderne nettlesere og krever ingen konto."],
    ],
  },
  {
    lang: "sv",
    path: "sv/",
    locale: "sv_SE",
    code: "SE",
    title: "Trappräknare – räkna ut trappa: steghöjd, stegdjup och antal steg (gratis)",
    description: "Gratis trappräknare: räkna ut antal steg, steghöjd och stegdjup. Raka trappor, vinkeltrappor, U-trappor med vilplan eller svängda steg och spiraltrappor – med ritningar, 3D-modell, kaplista och DXF.",
    name: "Trappräknare",
    langName: "Svenska",
    uiNote: "Kalkylatorn har engelskt eller norskt gränssnitt.",
    sections: [
      {
        h: "Gratis trappräknare",
        p: [
          "Ange våningshöjden och utrymmet du har, så räknar trappräknaren ut antal steg, steghöjd och stegdjup. Den väljer antalet steg som ger en bekväm och säker trappa, ritar trappan i skala och gör en 3D-modell du kan rotera.",
          "Den klarar raka trappor, trappor med vilplan, vinkeltrappor och U-trappor med vilplan eller svängda steg, samt spiraltrappor. Allt körs i webbläsaren – gratis och utan inloggning.",
        ],
      },
      {
        h: "Så räknar du ut en trappa",
        list: [
          "Mät våningshöjden från färdigt golv till färdigt golv.",
          "Mät hur mycket plats trappan får ta.",
          "Välj trapptyp och regelverket \"Sverige\". Kalkylatorn väljer antal steg och visar steghöjd, stegdjup och lutning.",
          "Öppna bygglistan för kaplista, vangupplägg och mallar för svängda steg.",
        ],
      },
      {
        h: "Regler för trappor i Sverige",
        list: [
          "Sedan 1 juli 2025 gäller Boverkets föreskrifter BFS 2024:9 för nya ansökningar. De anger inga mått för steghöjd, stegdjup eller bredd.",
          "Fri höjd i trappor minst 2,00 m, och öppningar mellan plansteg högst 100 mm.",
          "Boverkets tidigare allmänna råd (BBR) används som vägledning: stegdjup minst 0,25 m i gånglinjen, trapplan minst 1,3 m inom en bostad och räcken minst 0,9 m i trapplopp.",
          "Räcken där små barn vistas: svåra att klättra på upp till 0,8 m och vertikala öppningar högst 100 mm.",
        ],
      },
    ],
    faq: [
      ["Hur många trappsteg behöver jag?", "Dela våningshöjden med önskad steghöjd och avrunda. Kalkylatorn prövar alla möjliga antal och väljer det som ger bekvämast steg – till exempel 15 steg på 180 mm för 2,7 m våningshöjd."],
      ["Vad är skillnaden mellan steghöjd och stegdjup?", "Steghöjden är höjden på ett steg. Stegdjupet är det vågräta djupet, mätt från stegnos till stegnos. En trappa med n steghöjder har n − 1 plansteg."],
      ["Är trappräknaren gratis?", "Ja. Den är gratis och öppen källkod och fungerar i alla moderna webbläsare."],
    ],
  },
  {
    lang: "da",
    path: "da/",
    locale: "da_DK",
    code: "DK",
    title: "Trappeberegner – beregn trappe: stigning, grund og antal trin (gratis)",
    description: "Gratis trappeberegner: beregn antal trin, stigning og grund efter BR18. Lige trapper, kvart- og halvsvingstrapper med repos eller svungne trin og spindeltrapper – med tegninger, 3D-model, skæreliste og DXF.",
    name: "Trappeberegner",
    langName: "Dansk",
    uiNote: "Beregneren har engelsk eller norsk brugerflade.",
    sections: [
      {
        h: "Gratis trappeberegner",
        p: [
          "Indtast etagehøjden og pladsen, du har, så beregner trappeberegneren antal trin, stigning og grund. Den vælger det antal trin, der opfylder kravene, tegner trappen i målestok og laver en 3D-model, du kan dreje.",
          "Den kan beregne lige trapper, trapper med repos, kvart- og halvsvingstrapper med repos eller svungne trin samt spindeltrapper. Alt kører i browseren – gratis og uden login.",
        ],
      },
      {
        h: "Sådan beregner du en trappe",
        list: [
          "Mål etagehøjden fra færdigt gulv til færdigt gulv.",
          "Mål hvor meget plads trappen må fylde.",
          "Vælg trappetype og regelsættet \"Danmark · BR18\". Beregneren vælger antal trin og viser stigning, grund og hældning.",
          "Åbn bygge-listen for skæreliste, vangeopstilling og skabeloner til svungne trin.",
        ],
      },
      {
        h: "Krav til trapper i BR18",
        list: [
          "Kravene i BR18 §§ 57–61 gælder trapper i fælles adgangsveje. BR18 har ingen krav til trapper inde i en enkelt bolig.",
          "Stigning højst 0,18 m og grund mindst 0,25 m i beboelsesbygninger (0,28 m i andre bygninger).",
          "Fri bredde mindst 1,0 m og fri højde mindst 2,10 m over hvert trins forkant.",
          "Spindel- og vindeltrapper: grund mindst 0,20 m.",
          "Værn mindst 0,80 m ved trapper og 0,90 m over reposer. Håndlister i ca. 0,80 m højde.",
          "Tommelfingerregel for en behagelig trappe: 2 stigninger + 1 grund ≈ 610–630 mm.",
        ],
      },
    ],
    faq: [
      ["Hvor mange trin skal min trappe have?", "Del etagehøjden med den ønskede stigning og rund op. Beregneren prøver alle muligheder og vælger det antal, der giver de mest behagelige trin – fx 15 stigninger à 180 mm ved 2,7 m etagehøjde."],
      ["Hvad er forskellen på stigning og grund?", "Stigningen er højden på ét trin. Grunden er trinets vandrette dybde, målt fra forkant til forkant."],
      ["Er trappeberegneren gratis?", "Ja. Den er gratis og open source og virker i alle moderne browsere."],
    ],
  },
  {
    lang: "de",
    path: "de/",
    locale: "de_DE",
    code: "DE",
    title: "Treppenrechner – Treppe berechnen nach DIN 18065 (kostenlos)",
    description: "Kostenloser Treppenrechner: Anzahl der Stufen, Steigung und Auftritt berechnen, geprüft nach DIN 18065. Gerade Treppen, Podesttreppen, gewendelte Treppen und Spindeltreppen – mit Zeichnungen, 3D-Modell, Zuschnittliste und DXF.",
    name: "Treppenrechner",
    langName: "Deutsch",
    uiNote: "Der Rechner hat eine englische oder norwegische Oberfläche.",
    sections: [
      {
        h: "Kostenloser Treppenrechner",
        p: [
          "Geben Sie die Geschosshöhe und den verfügbaren Platz ein, und der Treppenrechner ermittelt Anzahl der Stufen, Steigung und Auftritt. Er wählt die Stufenzahl, die alle Anforderungen der DIN 18065 erfüllt, zeichnet die Treppe maßstäblich und erstellt ein drehbares 3D-Modell.",
          "Unterstützt werden gerade Treppen, Treppen mit Zwischenpodest, viertel- und halbgewendelte Treppen mit Podest oder verzogenen Stufen sowie Spindeltreppen. Alles läuft im Browser – kostenlos und ohne Anmeldung.",
        ],
      },
      {
        h: "So berechnen Sie eine Treppe",
        list: [
          "Geschosshöhe von Fertigfußboden zu Fertigfußboden messen.",
          "Den verfügbaren Platz für die Treppe (Lauflänge) messen.",
          "Treppenart und das Regelwerk \"DIN 18065\" wählen. Der Rechner wählt die Stufenzahl und zeigt Steigung, Auftritt, Neigung und Schrittmaß.",
          "Die Bauliste öffnen: Zuschnittliste, Wangenanriss und Schablonen für verzogene Stufen.",
        ],
      },
      {
        h: "Anforderungen nach DIN 18065",
        list: [
          "Wohngebäude mit bis zu zwei Wohnungen: Steigung 140–200 mm, Auftritt 230–370 mm, nutzbare Laufbreite mindestens 80 cm.",
          "Sonstige Gebäude: Steigung 140–190 mm, Auftritt 260–370 mm, Laufbreite mindestens 100 cm, höchstens 18 Steigungen je Lauf.",
          "Schrittmaßregel: 2 s + a = 590–650 mm.",
          "Verzogene Stufen: Auftritt an der schmalsten Stelle mindestens 50 mm (Wohngebäude) bzw. 100 mm.",
          "Handlauf 80–115 cm hoch, Geländer mindestens 90 cm bei Absturzhöhen bis 12 m.",
        ],
      },
    ],
    faq: [
      ["Wie viele Stufen braucht meine Treppe?", "Geschosshöhe durch die gewünschte Steigung teilen und runden. Der Rechner prüft alle Möglichkeiten und wählt die Stufenzahl mit dem bequemsten Schrittmaß – zum Beispiel 15 Steigungen à 180 mm bei 2,70 m Geschosshöhe."],
      ["Was ist der Unterschied zwischen Steigung und Auftritt?", "Die Steigung ist die Höhe einer Stufe, der Auftritt die waagerechte Tiefe, gemessen von Vorderkante zu Vorderkante."],
      ["Ist der Treppenrechner kostenlos?", "Ja. Er ist kostenlos, Open Source und läuft in jedem modernen Browser."],
    ],
  },
];
