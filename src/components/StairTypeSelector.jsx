import { STAIR_FAMILIES, calcType } from "../config/buildingCodes.js";
import { useI18n } from "../i18n.js";

// Plan-view pictograms for each family.
const ICONS = {
  straight: (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="9" y="3" width="10" height="22" rx="1" />
      {[7.5, 11.5, 15.5, 19.5].map(y => <line key={y} x1="9" x2="19" y1={y} y2={y} strokeWidth="1" />)}
    </svg>
  ),
  lshaped: (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 25V4h10v11h10v10H4z" />
      <line x1="4" y1="15" x2="14" y2="15" strokeWidth="1" />
      {[7.5, 11].map(y => <line key={y} x1="4" x2="14" y1={y} y2={y} strokeWidth="1" />)}
      {[18, 21].map(x => <line key={x} x1={x} x2={x} y1="15" y2="25" strokeWidth="1" />)}
    </svg>
  ),
  ushaped: (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 25V4h22v21h-9V11h-4v14H3z" />
      <line x1="3" y1="11" x2="25" y2="11" strokeWidth="1" />
      {[15, 19, 22].map(y => <line key={y} x1="3" x2="12" y1={y} y2={y} strokeWidth="1" />)}
      {[15, 19, 22].map(y => <line key={`b${y}`} x1="16" x2="25" y1={y} y2={y} strokeWidth="1" />)}
    </svg>
  ),
  spiral: (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="14" cy="14" r="11" />
      <circle cx="14" cy="14" r="2.5" />
      {[0, 45, 90, 135, 180, 225, 270].map(a => {
        const r = a * Math.PI / 180;
        return <line key={a} x1={14 + 2.5 * Math.cos(r)} y1={14 + 2.5 * Math.sin(r)} x2={14 + 11 * Math.cos(r)} y2={14 + 11 * Math.sin(r)} strokeWidth="1" />;
      })}
    </svg>
  ),
};

export function Segmented({ value, options, onChange, label, className = "" }) {
  return (
    <div className={`seg ${className}`} role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{text}</button>
      ))}
    </div>
  );
}

const VARIANT_LABEL = { single: "variant_single", landing: "variant_landing", winders: "variant_winders" };

export default function StairTypeSelector({ family, options, onFamily, onOptions }) {
  const { t } = useI18n();
  const fam = STAIR_FAMILIES[family];
  const variants = Object.keys(fam.variants);
  const type = calcType(family, options);
  const variantLabel = v => (family === "straight" && v === "landing" ? t("variant_midLanding") : t(VARIANT_LABEL[v]));
  const hands = family === "spiral" ? [["right", t("hand_cw")], ["left", t("hand_ccw")]] : [["right", t("hand_right")], ["left", t("hand_left")]];

  return (
    <div className="section">
      <h2 className="section-title">{t("secType")}</h2>
      <div className="type-grid" role="group" aria-label={t("secType")}>
        {Object.keys(STAIR_FAMILIES).map(id => (
          <button key={id} type="button" className="type-btn" aria-pressed={family === id} onClick={() => onFamily(id)}>
            {ICONS[id]}
            <span>{t(`fam_${id}`)}</span>
          </button>
        ))}
      </div>
      <p className="type-desc">{t(`desc_${type}`)}</p>

      {variants.length > 1 && (
        <div className="option-row">
          <span className="option-label">{t("variant")}</span>
          <Segmented className="block" label={t("variant")} value={options.variant}
            options={variants.map(v => [v, variantLabel(v)])}
            onChange={variant => onOptions({ ...options, variant })} />
        </div>
      )}
      {fam.hand && (
        <div className="option-row">
          <span className="option-label">{t("hand")}</span>
          <Segmented className="block" label={t("hand")} value={options.hand ?? "right"} options={hands}
            onChange={hand => onOptions({ ...options, hand })} />
        </div>
      )}
    </div>
  );
}
