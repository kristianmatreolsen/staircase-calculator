import { useState, useMemo, useRef, useCallback, useEffect, useSyncExternalStore, lazy, Suspense } from "react";
import { CODES, DEFAULT_CODE, DEFAULT_OPTIONS, STAIR_FAMILIES, calcType } from "./config/buildingCodes.js";
import { DEFAULT_INPUTS, DEFAULT_DETAILS, LENGTH_KEYS } from "./config/fields.js";
import { calculate } from "./utils/calculations.js";
import { lengthFormatter, convertInputString } from "./utils/units.js";
import { encodeDesign, decodeDesign } from "./utils/share.js";
import { svgToDxf, svgFile } from "./utils/dxf.js";
import { I18nContext, makeT, detectLang, detectCode, STRINGS } from "./i18n.js";
import Sidebar from "./components/Sidebar.jsx";
import ResultsPanel from "./components/ResultsPanel.jsx";
import BuildSheet from "./components/BuildSheet.jsx";
import AboutView from "./components/AboutView.jsx";
import { Segmented } from "./components/StairTypeSelector.jsx";
import Blueprint2D, { PRINT_SCALES } from "./views/Blueprint2D.jsx";
import ZoomPan from "./views/ZoomPan.jsx";

// three.js is large — load the 3D view only when it is opened
const Model3D = lazy(() => import("./views/Model3D.jsx"));

const STORAGE_KEY = "staircase-calculator:v3";
const WINDER_TYPES = ["lwinder", "uwinder"];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function convertObject(obj, from, to) {
  if (from === to) return obj;
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, LENGTH_KEYS.has(k) ? convertInputString(v, from, to) : v]));
}

function defaultInputs(units) {
  return Object.fromEntries(Object.entries(DEFAULT_INPUTS).map(([k, v]) => [k, convertObject(v, "mm", units)]));
}

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!s || !CODES[s.region] || !STAIR_FAMILIES[s.family]) return null;
    return s;
  } catch {
    return null;
  }
}

/** Merge a design from a shared link into saved/default state. */
function stateFromLink(saved) {
  const d = typeof window !== "undefined" ? decodeDesign(window.location.hash) : null;
  if (!d || !STAIR_FAMILIES[d.family]) return saved;
  const units = d.units;
  const base = saved ?? {};
  const options = { ...DEFAULT_OPTIONS, ...base.options, [d.family]: { ...DEFAULT_OPTIONS[d.family], ...d.options } };
  const type = calcType(d.family, options[d.family]);
  const inputs = Object.fromEntries(Object.entries({ ...defaultInputs("mm"), ...base.inputs })
    .map(([k, v]) => [k, convertObject(v, base.settings?.units ?? "mm", units)]));
  inputs[type] = { ...convertObject(DEFAULT_INPUTS[type], "mm", units), ...d.inputs };
  return {
    ...base,
    settings: { ...base.settings, units },
    family: d.family,
    options,
    inputs,
    details: { ...DEFAULT_DETAILS, ...d.details },
    region: CODES[d.region] ? d.region : base.region,
  };
}

function useMediaQuery(query) {
  return useSyncExternalStore(
    cb => { const m = window.matchMedia(query); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

function download(name, href) {
  const a = document.createElement("a");
  a.download = name;
  a.href = href;
  a.click();
}

function downloadText(name, text, mime) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  download(name, url);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Close a popover when clicking outside it or pressing Escape. */
function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = e => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return { open, setOpen, ref };
}

const svgProps = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
const ICON = {
  grid: <svg {...svgProps}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18M9 3v18M15 3v18" /></svg>,
  reset: <svg {...svgProps}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>,
  download: <svg {...svgProps}><path d="M12 4v11" /><path d="m7 10 5 5 5-5" /><path d="M5 20h14" /></svg>,
  print: <svg {...svgProps}><path d="M7 9V3h10v6" /><rect x="3" y="9" width="18" height="8" rx="2" /><path d="M7 14h10v7H7z" /></svg>,
  link: <svg {...svgProps}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>,
};

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const saved = useMemo(() => stateFromLink(loadState()), []);
  const initialUnits = saved?.settings?.units ?? (typeof navigator !== "undefined" && navigator.language === "en-US" ? "in" : "mm");

  const [settings, setSettings] = useState(() => {
    const s = { lang: detectLang(), theme: "system", paper: "A4", printScale: "auto", ...saved?.settings, units: initialUnits };
    // a language page (/no/, /sv/, /da/, /de/) always opens in its own language; the main page keeps the saved choice
    const page = document.documentElement.dataset.page;
    if (page && page !== "en" && STRINGS[page]) s.lang = page;
    return s;
  });
  const [family, setFamily] = useState(saved?.family ?? "straight");
  const [options, setOptions] = useState({ ...DEFAULT_OPTIONS, ...saved?.options });
  const [inputs, setInputs] = useState(() => ({ ...defaultInputs(initialUnits), ...saved?.inputs }));
  const [details, setDetails] = useState({ ...DEFAULT_DETAILS, ...saved?.details });
  const [region, setRegion] = useState(() => { const c = saved?.region ?? detectCode(DEFAULT_CODE); return CODES[c] ? c : DEFAULT_CODE; });
  const [view, setView] = useState("2d");
  const [drawing, setDrawing] = useState("elevation");
  const [toast, setToast] = useState(null);

  const type = calcType(family, options[family]);
  const hand = options[family]?.hand ?? "right";

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, family, options, inputs, details, region })); } catch { /* storage unavailable */ }
  }, [settings, family, options, inputs, details, region]);

  // keep the URL in sync with the design so it can be shared at any time
  const shareHash = useMemo(
    () => encodeDesign({ family, options: options[family], inputs: inputs[type], details, region, units: settings.units }),
    [family, options, inputs, type, details, region, settings.units],
  );
  useEffect(() => {
    try { history.replaceState(null, "", shareHash); } catch { /* not allowed in some sandboxes */ }
  }, [shareHash]);

  // theme
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const theme = settings.theme === "system" ? (prefersDark ? "dark" : "light") : settings.theme;
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  // language + units
  const L = useMemo(() => lengthFormatter(settings.units), [settings.units]);
  const t = useMemo(() => makeT(settings.lang, L), [settings.lang, L]);
  const showGrid = settings.grid !== false;
  const i18n = useMemo(() => ({ t, L, lang: settings.lang, showGrid }), [t, L, settings.lang, showGrid]);
  // the page title is set per language page for search engines; only the language attribute follows the UI
  useEffect(() => { document.documentElement.lang = settings.lang; }, [settings.lang]);

  const onSettings = patch => {
    if (patch.units && patch.units !== settings.units) {
      const from = settings.units, to = patch.units;
      setInputs(prev => Object.fromEntries(Object.entries(prev).map(([k, v]) => [k, convertObject(v, from, to)])));
      setDetails(prev => convertObject(prev, from, to));
    }
    setSettings(s => ({ ...s, ...patch }));
  };

  const code = CODES[region];
  const { result, errors } = useMemo(
    () => calculate(type, inputs[type], code, { details, units: settings.units, hand }),
    [type, inputs, code, details, settings.units, hand],
  );

  const onInputChange = (key, value) => setInputs(prev => ({ ...prev, [type]: { ...prev[type], [key]: value } }));
  const onDetailChange = (key, value) => setDetails(prev => ({ ...prev, [key]: value }));
  const onOptions = o => setOptions(prev => ({ ...prev, [family]: o }));
  const resetInputs = () => setInputs(prev => ({ ...prev, [type]: convertObject(DEFAULT_INPUTS[type], "mm", settings.units) }));

  const wide = useMediaQuery("(min-width: 1280px)");

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 2200); };
  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}${shareHash}`;
    try { await navigator.clipboard.writeText(url); } catch { window.prompt(t("share"), url); return; }
    showToast(t("linkCopied"));
  };

  // ─── export ───
  const blueprintRef = useRef(null);
  const captureRef = useRef(null);
  const exportMenu = usePopover();
  const printMenu = usePopover();
  const fileBase = `staircase-${type}-${view === "3d" ? "3d" : drawing}`;

  const savePNG = useCallback(() => {
    if (view === "3d") {
      const url = captureRef.current?.();
      if (url) download(`${fileBase}.png`, url);
      return;
    }
    const svg = blueprintRef.current?.querySelector("svg");
    if (!svg) return;
    const vb = svg.viewBox.baseVal;
    const scale = 3; // ≈ 300 dpi on A4 landscape
    const url = URL.createObjectURL(new Blob([svgFile(svg)], { type: "image/svg+xml;charset=utf-8" }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = vb.width * scale;
      canvas.height = vb.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      download(`${fileBase}.png`, canvas.toDataURL("image/png"));
    };
    img.src = url;
  }, [view, fileBase]);

  const saveSVG = () => {
    const svg = blueprintRef.current?.querySelector("svg");
    if (svg) downloadText(`${fileBase}.svg`, svgFile(svg), "image/svg+xml");
  };
  const saveDXF = () => {
    const svg = blueprintRef.current?.querySelector("svg");
    if (svg) downloadText(`${fileBase}.dxf`, svgToDxf(svg), "application/dxf");
  };

  // ─── printing ───
  const printSpec = { paper: settings.paper, scale: settings.printScale };
  const printSheetRef = useRef(null);
  const [printInfo, setPrintInfo] = useState(null);
  useEffect(() => {
    // read back the scale chosen for the print drawing (shown in the print popover)
    const svg = printSheetRef.current?.querySelector("svg");
    const N = svg ? +svg.dataset.printN : 0;
    const fits = svg?.dataset.printFits !== "false";
    setPrintInfo(prev => (!N ? null : prev && prev.N === N && prev.fits === fits ? prev : { N, fits }));
  });
  const doPrint = () => {
    document.documentElement.dataset.print = view === "build" ? "build" : "drawing";
    printMenu.setOpen(false);
    setTimeout(() => { window.print(); delete document.documentElement.dataset.print; }, 50);
  };

  const elevationLabel = WINDER_TYPES.includes(type) ? t("section") : t("elevation");

  return (
    <I18nContext.Provider value={i18n}>
      <style>{`@media print { @page { size: ${view === "build" ? "A4 portrait" : `${settings.paper} landscape`}; margin: 10mm; } .print-sheet svg { width: ${settings.paper === "A3" ? 400 : 277}mm; } }`}</style>
      <div className={`app${wide ? " three" : ""}`}>
        <Sidebar
          settings={settings}
          onSettings={onSettings}
          showResults={!wide}
          result={result}
          family={family}
          options={options[family]}
          onFamily={setFamily}
          onOptions={onOptions}
          type={type}
          region={region}
          inputs={inputs[type]}
          details={details}
          errors={errors}
          onInputChange={onInputChange}
          onDetailChange={onDetailChange}
          onRegionChange={setRegion}
        />

        <main className="main">
          <div className="toolbar">
            <Segmented label={t("viewDrawing")} value={view} onChange={setView}
              options={[["2d", t("viewDrawing")], ["3d", t("view3d")], ["build", t("viewBuild")], ["about", t("viewAbout")]]} />
            {view === "2d" && (
              <Segmented label={t("viewDrawing")} value={drawing} onChange={setDrawing}
                options={[["elevation", elevationLabel], ["plan", t("plan")]]} />
            )}
            <div className="toolbar-spacer" />
            {result && !wide && (
              <span className="chip" title={result.ok ? t("statusOk") : t("statusFail", { n: result.failed })}>
                <span className={`dot ${result.ok ? "ok" : "fail"}`} aria-hidden />
                {t("summary", { n: result.nSteps, R: result.riser, G: result.going, a: result.angle })}
              </span>
            )}
            <div className="btn-group">
              {(view === "2d" || view === "3d") && (
                <button type="button" className="btn icon" aria-pressed={showGrid} onClick={() => onSettings({ grid: !showGrid })}
                  title={t("gridToggle")} aria-label={t("gridToggle")}>{ICON.grid}</button>
              )}
              <button type="button" className="btn icon" onClick={resetInputs} title={t("resetTitle")} aria-label={t("reset")}>{ICON.reset}</button>
              <button type="button" className="btn icon" onClick={copyLink} title={t("share")} aria-label={t("share")}>{ICON.link}</button>
              {(view === "2d" || view === "3d") && (
                <div className="popover-wrap" ref={exportMenu.ref}>
                  <button type="button" className="btn icon" aria-haspopup="menu" aria-expanded={exportMenu.open} disabled={!result}
                    onClick={() => exportMenu.setOpen(o => !o)} title={t("export")} aria-label={t("export")}>{ICON.download}</button>
                  {exportMenu.open && (
                    <div className="popover menu" role="menu">
                      <button type="button" role="menuitem" onClick={() => { savePNG(); exportMenu.setOpen(false); }}>{t("exportPng")}</button>
                      {view === "2d" && <button type="button" role="menuitem" onClick={() => { saveSVG(); exportMenu.setOpen(false); }}>{t("exportSvg")}</button>}
                      {view === "2d" && <button type="button" role="menuitem" onClick={() => { saveDXF(); exportMenu.setOpen(false); }}>{t("exportDxf")}</button>}
                    </div>
                  )}
                </div>
              )}
              {(view === "2d" || view === "build") && (
                <div className="popover-wrap" ref={printMenu.ref}>
                  <button type="button" className="btn icon" aria-haspopup="dialog" aria-expanded={printMenu.open} disabled={!result}
                    onClick={() => printMenu.setOpen(o => !o)} title={t("printTitle")} aria-label={t("printTitle")}>{ICON.print}</button>
                  {printMenu.open && (
                    <div className="popover print-pop" role="dialog" aria-label={t("printTitle")}>
                      {view === "2d" ? (
                        <>
                          <span className="option-label">{t("paper")}</span>
                          <Segmented className="block small" label={t("paper")} value={settings.paper}
                            options={[["A4", "A4"], ["A3", "A3"]]} onChange={paper => onSettings({ paper })} />
                          <span className="option-label">{t("scale")}</span>
                          <select className="select" value={settings.printScale} aria-label={t("scale")}
                            onChange={e => onSettings({ printScale: e.target.value === "auto" ? "auto" : +e.target.value })}>
                            <option value="auto">{t("scaleAuto")}</option>
                            {PRINT_SCALES.map(n => <option key={n} value={n}>1:{n}</option>)}
                          </select>
                          {printInfo && (
                            <p className={printInfo.fits ? "print-ok" : "print-bad"}>
                              {printInfo.fits ? t("printFits", { n: printInfo.N, paper: settings.paper }) : t("printNoFit", { n: printInfo.N, paper: settings.paper })}
                            </p>
                          )}
                        </>
                      ) : <p className="print-ok">{t("printBuild")}</p>}
                      <button type="button" className="btn primary" onClick={doPrint}>{t("printNow")}</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="stage">
            {view === "2d" && (
              <ZoomPan resetKey={`${type}-${drawing}`} innerRef={blueprintRef}>
                <Blueprint2D result={result} viewMode={drawing} theme={theme} />
              </ZoomPan>
            )}
            {view === "3d" && (
              <Suspense fallback={<div className="loading">{t("loading3d")}</div>}>
                <Model3D result={result} captureRef={captureRef} theme={theme} />
              </Suspense>
            )}
            {view === "build" && <BuildSheet result={result} />}
            {view === "about" && <AboutView />}
          </div>
          {toast && <div className="toast" role="status">{toast}</div>}
        </main>

        {wide && (
          <aside className="results-col">
            <ResultsPanel result={result} />
          </aside>
        )}
      </div>

      {/* drawing at true scale, only shown when printing */}
      <div className="print-sheet" ref={printSheetRef} aria-hidden>
        <Blueprint2D result={result} viewMode={drawing} theme="light" print={printSpec} />
      </div>
    </I18nContext.Provider>
  );
}
