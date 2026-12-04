import { STAIR_TYPES } from "../config/buildingCodes.js";

// Small plan-view pictograms for each stair type.
const ICONS = {
  straight: (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="9" y="3" width="10" height="22" rx="1" />
      {[7.5, 11.5, 15.5, 19.5].map(y => <line key={y} x1="9" x2="19" y1={y} y2={y} strokeWidth="1" />)}
    </svg>
  ),
  lshaped: (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 25V15h0V4h10v11h10v10H4z" />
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

export default function StairTypeSelector({ value, onChange }) {
  return (
    <div className="section">
      <h2 className="section-title">Stair type</h2>
      <div className="type-grid" role="group" aria-label="Stair type">
        {Object.values(STAIR_TYPES).map(t => (
          <button key={t.id} type="button" className="type-btn" aria-pressed={value === t.id} onClick={() => onChange(t.id)} title={t.description}>
            {ICONS[t.id]}
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <p className="type-desc">{STAIR_TYPES[value]?.description}</p>
    </div>
  );
}
