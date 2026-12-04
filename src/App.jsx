import { useState, useMemo, useRef, useCallback, useEffect, useSyncExternalStore } from "react";
import { CODES, DEFAULT_CODE, DEFAULT_OPTIONS, STAIR_FAMILIES, calcType } from "./config/buildingCodes.js";
import { DEFAULT_INPUTS, DEFAULT_DETAILS, LENGTH_KEYS } from "./config/fields.js";
import { calculate } from "./utils/calculations.js";
import { lengthFormatter, convertInputString } from "./utils/units.js";
import { I18nContext, makeT, detectLang } from "./i18n.js";
import Sidebar from "./components/Sidebar.jsx";
import ResultsPanel from "./components/ResultsPanel.jsx";
import { Segmented } from "./components/StairTypeSelector.jsx";
import Blueprint2D from "./views/Blueprint2D.jsx";
import ZoomPan from "./views/ZoomPan.jsx";
import Model3D from "./views/Model3D.jsx";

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

const svgProps = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
const ICON = {
  grid: <svg {...svgProps}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18M9 3v18M15 3v18" /></svg>,
  reset: <svg {...svgProps}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>,
  download: <svg {...svgProps}><path d="M12 4v11" /><path d="m7 10 5 5 5-5" /><path d="M5 20h14" /></svg>,
  print: <svg {...svgProps}><path d="M7 9V3h10v6" /><rect x="3" y="9" width="18" height="8" rx="2" /><path d="M7 14h10v7H7z" /></svg>,
};

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const saved = useMemo(loadState, []);
  const initialUnits = saved?.settings?.units ?? (typeof navigator !== "undefined" && navigator.language === "en-US" ? "in" : "mm");

  const [settings, setSettings] = useState({ lang: detectLang(), theme: "system", ...saved?.settings, units: initialUnits });
  const [family, setFamily] = useState(saved?.family ?? "straight");
  const [options, setOptions] = useState({ ...DEFAULT_OPTIONS, ...saved?.options });
  const [inputs, setInputs] = useState(() => ({ ...defaultInputs(initialUnits), ...saved?.inputs }));
  const [details, setDetails] = useState({ ...DEFAULT_DETAILS, ...saved?.details });
  const [region, setRegion] = useState(saved?.region ?? DEFAULT_CODE);
  const [view, setView] = useState("2d");
  const [drawing, setDrawing] = useState("elevation");

  const type = calcType(family, options[family]);
  const hand = options[family]?.hand ?? "right";

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, family, options, inputs, details, region })); } catch { /* storage unavailable */ }
  }, [settings, family, options, inputs, details, region]);

  // theme
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const theme = settings.theme === "system" ? (prefersDark ? "dark" : "light") : settings.theme;
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  // language + units
  const L = useMemo(() => lengthFormatter(settings.units), [settings.units]);
  const t = useMemo(() => makeT(settings.lang, L), [settings.lang, L]);
  const showGrid = settings.grid !== false;
  const i18n = useMemo(() => ({ t, L, lang: settings.lang, showGrid }), [t, L, settings.lang, showGrid]);
  useEffect(() => { document.documentElement.lang = settings.lang === "nb" ? "nb" : "en"; document.title = t("appTitle"); }, [settings.lang, t]);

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

  // ─── export ───
  const blueprintRef = useRef(null);
  const captureRef = useRef(null);
  const savePNG = useCallback(() => {
    if (view === "3d") {
      const url = captureRef.current?.();
      if (url) download(`staircase-${type}-3d.png`, url);
      return;
    }
    const svg = blueprintRef.current?.querySelector("svg");
    if (!svg) return;
    const vb = svg.viewBox.baseVal;
    const scale = 3; // ≈ 300 dpi on A4 landscape
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = vb.width * scale;
      canvas.height = vb.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      download(`staircase-${type}-${drawing}.png`, canvas.toDataURL("image/png"));
    };
    img.onerror = () => download(`staircase-${type}-${drawing}.svg`, url);
    img.src = url;
  }, [view, type, drawing]);

  const elevationLabel = WINDER_TYPES.includes(type) ? t("section") : t("elevation");

  return (
    <I18nContext.Provider value={i18n}>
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
              options={[["2d", t("viewDrawing")], ["3d", t("view3d")]]} />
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
              <button type="button" className="btn icon" aria-pressed={showGrid} onClick={() => onSettings({ grid: !showGrid })}
                title={t("gridToggle")} aria-label={t("gridToggle")}>{ICON.grid}</button>
              <button type="button" className="btn icon" onClick={resetInputs} title={t("resetTitle")} aria-label={t("reset")}>{ICON.reset}</button>
              <button type="button" className="btn icon" onClick={savePNG} disabled={!result} title={t("savePng")} aria-label={t("savePng")}>{ICON.download}</button>
              {view === "2d" && <button type="button" className="btn icon" onClick={() => window.print()} disabled={!result} title={t("print")} aria-label={t("print")}>{ICON.print}</button>}
            </div>
          </div>

          <div className="stage">
            {view === "2d" ? (
              <ZoomPan resetKey={`${type}-${drawing}`} innerRef={blueprintRef}>
                <Blueprint2D result={result} viewMode={drawing} theme={theme} />
              </ZoomPan>
            ) : (
              <Model3D result={result} captureRef={captureRef} theme={theme} />
            )}
          </div>
        </main>

        {wide && (
          <aside className="results-col">
            <ResultsPanel result={result} />
          </aside>
        )}
      </div>
    </I18nContext.Provider>
  );
}
