import { CODES } from "../config/buildingCodes.js";
import { FIELDS } from "../config/fields.js";

export default function InputPanel({ stairType, region, inputs, errors, onInputChange, onRegionChange }) {
  const code = CODES[region];
  const fields = FIELDS[stairType] ?? FIELDS.straight;

  return (
    <>
      <div className="section">
        <h2 className="section-title"><label htmlFor="code-select">Building code</label></h2>
        <select id="code-select" className="select" value={region} onChange={e => onRegionChange(e.target.value)}>
          {Object.entries(CODES).map(([k, c]) => (
            <option key={k} value={k}>{c.name}</option>
          ))}
        </select>
        <div className="code-meta">
          <strong>{code.citation}</strong>
          {code.formula && <> · 2R + G = {code.formula.min}–{code.formula.max} mm</>}
          <div>{code.notes}</div>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">Measurements</h2>
        {fields.map(f => {
          const id = `in-${f.key}`;
          const err = errors?.[f.key];
          const hint = typeof f.hint === "function" ? f.hint(code) : f.hint;
          return (
            <div className="field" key={f.key}>
              <label className="field-label" htmlFor={id}>
                {f.label}
                {f.optional && <span className="opt">optional</span>}
              </label>
              <div className="input-wrap">
                <input
                  id={id}
                  className="input"
                  type="number"
                  inputMode="decimal"
                  step={f.integer ? 1 : "any"}
                  min={f.min}
                  max={f.max}
                  value={inputs[f.key] ?? ""}
                  placeholder={f.placeholder ?? (f.default != null ? String(f.default) : "")}
                  aria-invalid={!!err}
                  aria-describedby={`${id}-hint`}
                  onChange={e => onInputChange(f.key, e.target.value)}
                />
                {f.unit && <span className="input-unit">{f.unit}</span>}
              </div>
              <div id={`${id}-hint`} className={err ? "field-error" : "field-hint"}>{err ?? hint}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}
