import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { CODES, DEFAULT_CODE } from "./config/buildingCodes.js";
import { DEFAULT_INPUTS } from "./config/fields.js";
import { calculate, fmt } from "./utils/calculations.js";
import Sidebar from "./components/Sidebar.jsx";
import Blueprint2D from "./views/Blueprint2D.jsx";
import Model3D from "./views/Model3D.jsx";

const STORAGE_KEY = "staircase-calculator:v2";

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!s || !CODES[s.region]) return null;
    return { ...s, inputs: { ...DEFAULT_INPUTS, ...s.inputs } };
  } catch {
    return null;
  }
}

function download(name, href) {
  const a = document.createElement("a");
  a.download = name;
  a.href = href;
  a.click();
}

export default function App() {
  const saved = useMemo(loadState, []);
  const [stairType, setStairType] = useState(saved?.stairType ?? "straight");
  const [region, setRegion] = useState(saved?.region ?? DEFAULT_CODE);
  const [inputs, setInputs] = useState(saved?.inputs ?? DEFAULT_INPUTS);
  const [view, setView] = useState("2d");
  const [drawing, setDrawing] = useState("elevation");

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ stairType, region, inputs })); } catch { /* storage unavailable */ }
  }, [stairType, region, inputs]);

  const code = CODES[region];
  const { result, errors } = useMemo(() => calculate(stairType, inputs[stairType], code), [stairType, inputs, code]);

  const onInputChange = (key, value) =>
    setInputs(prev => ({ ...prev, [stairType]: { ...prev[stairType], [key]: value } }));

  const resetInputs = () => setInputs(prev => ({ ...prev, [stairType]: DEFAULT_INPUTS[stairType] }));

  const blueprintRef = useRef(null);
  const captureRef = useRef(null);

  const savePNG = useCallback(() => {
    if (view === "3d") {
      const url = captureRef.current?.();
      if (url) download(`staircase-${stairType}-3d.png`, url);
      return;
    }
    const svg = blueprintRef.current?.querySelector("svg");
    if (!svg) return;
    const vb = svg.viewBox.baseVal;
    const scale = 3; // ≈ 300 dpi on A4 landscape
    const svgStr = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = vb.width * scale;
      canvas.height = vb.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      download(`staircase-${stairType}-${drawing}.png`, canvas.toDataURL("image/png"));
    };
    img.onerror = () => {
      download(`staircase-${stairType}-${drawing}.svg`, url);
    };
    img.src = url;
  }, [view, stairType, drawing]);

  return (
    <div className="app">
      <Sidebar
        stairType={stairType}
        region={region}
        inputs={inputs[stairType]}
        errors={errors}
        result={result}
        onTypeChange={setStairType}
        onInputChange={onInputChange}
        onRegionChange={setRegion}
      />

      <main className="main">
        <div className="toolbar">
          <div className="seg" role="group" aria-label="View">
            <button type="button" aria-pressed={view === "2d"} onClick={() => setView("2d")}>Drawing</button>
            <button type="button" aria-pressed={view === "3d"} onClick={() => setView("3d")}>3D model</button>
          </div>
          {view === "2d" && (
            <div className="seg" role="group" aria-label="Drawing">
              <button type="button" aria-pressed={drawing === "elevation"} onClick={() => setDrawing("elevation")}>Elevation</button>
              <button type="button" aria-pressed={drawing === "plan"} onClick={() => setDrawing("plan")}>Plan</button>
            </div>
          )}
          <div className="toolbar-spacer" />
          {result && (
            <span className="toolbar-summary">
              <span className={`dot ${result.ok ? "ok" : "fail"}`} aria-hidden />
              {result.nSteps} × {fmt(result.riser)} mm · going {fmt(result.going)} mm · {fmt(result.angle)}°
            </span>
          )}
          <button type="button" className="btn" onClick={resetInputs} title="Restore default measurements for this stair type">Reset</button>
          <button type="button" className="btn" onClick={savePNG} disabled={!result}>Save PNG</button>
          {view === "2d" && <button type="button" className="btn" onClick={() => window.print()} disabled={!result}>Print</button>}
        </div>

        <div className="stage">
          {view === "2d" ? (
            <div className="blueprint" ref={blueprintRef}>
              <Blueprint2D result={result} viewMode={drawing} />
            </div>
          ) : (
            <Model3D result={result} captureRef={captureRef} />
          )}
        </div>
      </main>
    </div>
  );
}
