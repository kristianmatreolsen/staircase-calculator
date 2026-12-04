import { tx } from "../config/buildingCodes.js";
import { fmt, formatValue, formatRange } from "../utils/units.js";
import { useI18n } from "../i18n.js";

function Metric({ label, value, wide }) {
  return (
    <div className={`metric${wide ? " wide" : ""}`}>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
    </div>
  );
}

function metricsFor(r, t, L) {
  const l1 = v => L(v, { digits: 1 });
  const rt = (risers, treads) => t("m_RT", { r: risers, t: treads });
  const list = [
    [t("m_risers"), <>{r.nSteps}{r.autoSteps && <small>{t("auto")}</small>}</>],
    [t("m_riser"), l1(r.riser)],
    [["lwinder", "uwinder", "spiral"].includes(r.type) ? t("m_goingWalk") : t("m_going"), l1(r.going)],
    [t("m_pitch"), `${fmt(r.angle)}°`],
    [t("m_formula"), l1(r.formula)],
    [t("m_treads"), r.treads],
  ];
  if (Math.abs(r.measuredRise - r.totalRise) > 0.05) list.push([t("m_finishedRise"), L(r.totalRise, { digits: 1 }), true]);
  if (r.type !== "spiral" && r.type !== "straight") list.push([t("m_openFrom"), r.openingFromTread ? t("m_openFromVal", { n: r.openingFromTread }) : t("m_none")]);
  switch (r.type) {
    case "straight":
      list.push([t("m_pitchLine"), L(r.stringer)], [t("m_opening"), r.openingLength > 0 ? L(Math.ceil(r.openingLength / 10) * 10) : t("m_none")]);
      break;
    case "straightLanding":
    case "lshaped":
      list.push([t("m_flight1"), rt(r.stepsF1, r.treads1)], [t("m_flight2"), rt(r.stepsF2, r.treads2)],
        [t("m_goingF1"), l1(r.going1)], [t("m_goingF2"), l1(r.going2)],
        [t("m_landingHeight"), L(r.landingHeight)], [t("m_footprint"), `${L(r.footprint.x)} × ${L(r.footprint.z)}`, true]);
      break;
    case "ushaped":
      list.push([t("m_flight1"), rt(r.stepsF1, r.treads1)], [t("m_flight2"), rt(r.stepsF2, r.treads2)],
        [t("m_landingHeight"), L(r.landingHeight)], [t("m_footprint"), `${L(r.footprint.x)} × ${L(r.footprint.z)}`, true]);
      break;
    case "lwinder":
    case "uwinder":
      list.push([t("m_walkLength"), L(r.walklineLength)],
        [t("m_minNarrow"), L(r.winder.minNarrow)],
        ...(r.winder.minInnerLine != null ? [[t("m_minInner"), L(r.winder.minInnerLine)]] : []),
        [t("m_footprint"), `${L(r.footprint.x)} × ${L(r.footprint.z)}`, true]);
      break;
    case "spiral":
      list.push([t("m_rotation"), `${fmt(r.degPerStep)}°`],
        [t("m_totalRotation"), `${fmt(r.totalRotation, 0)}° · ${fmt(r.turnsTotal, 2)} ${t("m_turns")}`, true],
        [t("m_headroom"), L(r.headroom)], [t("m_column"), L(2 * r.innerRadius)],
        [t("m_innerOuter"), `${L(r.innerGoing)} / ${L(r.outerGoing)}`, true], [t("m_walkRadius"), L(r.walklineRadius)]);
      break;
    default: break;
  }
  return list;
}

export default function ResultsPanel({ result }) {
  const { t, L, lang } = useI18n();

  if (!result) {
    return (
      <div className="section">
        <h2 className="section-title">{t("secResults")}</h2>
        <p className="empty">{t("emptyResults")}</p>
      </div>
    );
  }

  const text = item => (item.key ? t(item.key, item.p) : tx(item, lang));

  return (
    <>
      <div className="section">
        <div className={`status ${result.ok ? "ok" : "fail"}`} role="status">
          <span className="status-icon" aria-hidden>{result.ok ? "✓" : "✗"}</span>
          <div>
            {result.ok ? t("statusOk") : t("statusFail", { n: result.failed })}
            <small>{result.code.citation}{result.warnings > 0 && ` · ${t("statusWarn", { n: result.warnings })}`}</small>
          </div>
        </div>
        <div className="metrics">
          {metricsFor(result, t, L).map(([label, value, wide]) => <Metric key={label} label={label} value={value} wide={wide} />)}
        </div>
        {result.recommendations?.length > 0 && (
          <div className="callout recs">
            <div className="callout-title">{t("secSuggest")}</div>
            <ul>{result.recommendations.map((r, i) => <li key={i}>{text(r)}</li>)}</ul>
          </div>
        )}
      </div>

      <div className="section">
        <h2 className="section-title">{t("secChecks")}</h2>
        <ul className="checks">
          {result.checks.map(c => {
            const state = c.pass ? "pass" : c.level === "required" ? "fail" : "warn";
            return (
              <li key={c.id} className={`check ${state}`}>
                <span className="check-icon" aria-label={state}>{c.pass ? "✓" : c.level === "required" ? "✗" : "!"}</span>
                <span>{t(`c_${c.label}`, c.params)}</span>
                <span className="check-value">{formatValue(c.value, c.kind, L)}</span>
                <span className="check-req">
                  {t("required")} {formatRange(c.min, c.max, c.kind, L)}
                  {c.level !== "required" && ` (${t("advisory")})`}
                  {c.source && ` · ${tx(c.source, lang)}`}
                </span>
              </li>
            );
          })}
        </ul>
        {result.verify?.length > 0 && (
          <div className="callout verify">
            <div className="callout-title">{t("secVerify")}</div>
            <ul>{result.verify.map((v, i) => <li key={i}>{text(v)}</li>)}</ul>
          </div>
        )}
        <p className="disclaimer">{t("disclaimer")}</p>
      </div>
    </>
  );
}
