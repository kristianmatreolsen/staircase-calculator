import { CODES, tx } from "../config/buildingCodes.js";
import { FIELDS, DETAIL_FIELDS } from "../config/fields.js";
import { useI18n } from "../i18n.js";
import { Segmented } from "./StairTypeSelector.jsx";

function Field({ f, value, error, onChange, labelKey, hint }) {
  const { t, L } = useI18n();
  const id = `in-${f.key}`;
  const unit = f.kind === "length" ? L.label : f.kind === "angle" ? "°" : "";
  const placeholder = f.placeholder ? t(f.placeholder) : f.default != null ? (f.kind === "length" && L.units === "in" ? String(+(f.default / 25.4).toFixed(2)) : String(f.default)) : "";
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {t(labelKey)}
        {f.optional && <span className="opt">{t("optional")}</span>}
      </label>
      <div className="input-wrap">
        <input
          id={id}
          className="input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value ?? ""}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={`${id}-hint`}
          onChange={e => onChange(f.key, e.target.value)}
        />
        {unit && <span className="input-unit">{unit}</span>}
      </div>
      <div id={`${id}-hint`} className={error ? "field-error" : "field-hint"}>
        {error ? t(`err_${error.code}`, error) : hint}
      </div>
    </div>
  );
}

export default function InputPanel({ type, region, inputs, details, errors, onInputChange, onDetailChange, onRegionChange }) {
  const { t, lang } = useI18n();
  const code = CODES[region];
  const fields = FIELDS[type] ?? FIELDS.straight;
  const curved = ["lwinder", "uwinder", "spiral"].includes(type);
  const widthMin = type === "spiral"
    ? code.spiral?.widthMin ?? (code.widthMin != null ? code.widthMin + (code.curvedWidthExtra ?? 0) : null)
    : code.widthMin != null ? code.widthMin + (curved ? code.curvedWidthExtra ?? 0 : 0) : null;
  const detailCount = DETAIL_FIELDS.filter(f => String(details[f.key] ?? "").trim() !== "").length + (details.risers === "open" ? 1 : 0);

  return (
    <>
      <div className="section">
        <h2 className="section-title"><label htmlFor="code-select">{t("secCode")}</label></h2>
        <select id="code-select" className="select" value={region} onChange={e => onRegionChange(e.target.value)}>
          {Object.entries(CODES).map(([k, c]) => <option key={k} value={k}>{tx(c.name, lang)}</option>)}
        </select>
        <div className="code-meta">
          <strong>{code.citation}</strong>
          {code.formula && <> · 2R + G = {code.formula.min}–{code.formula.max} mm</>}
          <div>{tx(code.notes, lang)}</div>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">{t("secMeasure")}</h2>
        {fields.map(f => {
          const labelKey = type === "spiral" && f.key === "stairWidth" ? "field_spiralWidth" : `field_${f.key}`;
          const hintKey = type === "spiral" && f.key === "stairWidth" ? "hint_spiralWidth"
            : type === "uwinder" && f.key === "overall1" ? "hint_overall1" : `hint_${f.key}`;
          const hint = f.key === "stairWidth" && type !== "spiral" ? t("hint_stairWidth", { min: widthMin }) : t(hintKey);
          return <Field key={f.key} f={f} value={inputs[f.key]} error={errors?.[f.key]} onChange={onInputChange} labelKey={labelKey} hint={hint} />;
        })}
      </div>

      <div className="section">
        <details className="disclosure" open={detailCount > 0 || undefined}>
          <summary>
            <span>{t("secDetails")}{detailCount > 0 && <span className="badge">{detailCount}</span>}</span>
          </summary>
          <div className="option-row" style={{ marginTop: 0, marginBottom: 13 }}>
            <span className="option-label">{t("risersType")}</span>
            <Segmented className="block" label={t("risersType")} value={details.risers ?? "closed"}
              options={[["closed", t("risers_closed")], ["open", t("risers_open")]]}
              onChange={v => onDetailChange("risers", v)} />
          </div>
          {DETAIL_FIELDS.map(f => (
            <Field key={f.key} f={f} value={details[f.key]} error={errors?.[f.key]} onChange={onDetailChange}
              labelKey={`field_${f.key}`} hint={t(`hint_${f.key}`)} />
          ))}
        </details>
      </div>
    </>
  );
}
