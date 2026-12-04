import { fmt } from "../utils/calculations.js";

function Metric({ label, value, unit, wide }) {
  return (
    <div className={`metric${wide ? " wide" : ""}`}>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}{unit && <small>{unit}</small>}</div>
    </div>
  );
}

function metricsFor(r) {
  const common = [
    ["Risers", r.nSteps + (r.autoSteps ? " (auto)" : ""), ""],
    ["Riser height", fmt(r.riser), "mm"],
    [r.type === "spiral" ? "Going (walkline)" : "Going", fmt(r.going), "mm"],
    ["Pitch", fmt(r.angle), "°"],
    ["2R + G", fmt(r.formula), "mm"],
    ["Treads", r.treads, ""],
  ];
  switch (r.type) {
    case "straight": return [
      ...common,
      ["Pitch line length", fmt(r.stringer / 1000, 2), "m"],
      ["Min. stairwell opening", r.openingLength > 0 ? fmt(Math.ceil(r.openingLength / 10) * 10, 0) : "none", r.openingLength > 0 ? "mm" : ""],
    ];
    case "lshaped": return [
      ...common,
      ["Flight 1", `${r.stepsF1} R · ${r.treads1} T`, ""],
      ["Flight 2", `${r.stepsF2} R · ${r.treads2} T`, ""],
      ["Going F1", fmt(r.going1), "mm"],
      ["Going F2", fmt(r.going2), "mm"],
      ["Landing height", fmt(r.landingHeight, 0), "mm"],
      ["Footprint", `${fmt(r.footprint.x, 0)} × ${fmt(r.footprint.z, 0)}`, "mm"],
    ];
    case "ushaped": return [
      ...common,
      ["Flight 1", `${r.stepsF1} R · ${r.treads1} T`, ""],
      ["Flight 2", `${r.stepsF2} R · ${r.treads2} T`, ""],
      ["Landing height", fmt(r.landingHeight, 0), "mm"],
      ["Footprint", `${fmt(r.totalDepth, 0)} × ${fmt(r.totalWidth, 0)}`, "mm"],
    ];
    case "spiral": return [
      ...common,
      ["Rotation / tread", fmt(r.degPerStep), "°"],
      ["Total rotation", `${fmt(r.totalRotation, 0)}° (${fmt(r.turnsTotal, 2)} turns)`, ""],
      ["Headroom per turn", fmt(r.headroom, 0), "mm"],
      ["Column Ø", fmt(2 * r.innerRadius, 0), "mm"],
      ["Going inner / outer", `${fmt(r.innerGoing, 0)} / ${fmt(r.outerGoing, 0)}`, "mm"],
      ["Walkline radius", fmt(r.walklineRadius, 0), "mm"],
    ];
    default: return common;
  }
}

export default function ResultsPanel({ result }) {
  if (!result) {
    return (
      <div className="section">
        <h2 className="section-title">Results</h2>
        <p className="empty">Fix the highlighted measurements to see results.</p>
      </div>
    );
  }

  const failed = result.checks.filter(c => !c.pass && c.level === "required");
  const metrics = metricsFor(result);

  return (
    <>
      <div className="section">
        <div className={`status ${result.ok ? "ok" : "fail"}`} role="status">
          <span className="status-icon" aria-hidden>{result.ok ? "✓" : "✗"}</span>
          <div>
            {result.ok ? "Meets the selected code" : `${failed.length} requirement${failed.length > 1 ? "s" : ""} not met`}
            <small>{result.code.citation}</small>
          </div>
        </div>
        <div className="metrics">
          {metrics.map(([label, value, unit]) => (
            <Metric key={label} label={label} value={value} unit={unit} wide={String(value).length > 14} />
          ))}
        </div>

        {result.recommendations?.length > 0 && (
          <div className="callout recs">
            <div className="callout-title">Suggestions</div>
            <ul>{result.recommendations.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        )}
      </div>

      <div className="section">
        <h2 className="section-title">Compliance checks</h2>
        <ul className="checks">
          {result.checks.map(c => {
            const state = c.pass ? "pass" : c.level === "required" ? "fail" : "warn";
            return (
              <li key={c.id} className={`check ${state}`} title={c.source ?? undefined}>
                <span className="check-icon" aria-label={state}>{c.pass ? "✓" : c.level === "required" ? "✗" : "!"}</span>
                <span>{c.label}</span>
                <span className="check-value">{c.display}</span>
                <span className="check-req">
                  Required {c.req}{c.level !== "required" && " (advisory)"}{c.source && ` · ${c.source}`}
                </span>
              </li>
            );
          })}
        </ul>

        {result.verify?.length > 0 && (
          <div className="callout verify">
            <div className="callout-title">Also verify</div>
            <ul>{result.verify.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        )}
        <p className="disclaimer">
          Planning aid only. Values reflect the cited code for the selected category; check the edition adopted locally and any project-specific requirements.
        </p>
      </div>
    </>
  );
}
