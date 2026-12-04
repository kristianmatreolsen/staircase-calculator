import { tx } from "../config/buildingCodes.js";
import { useI18n } from "../i18n.js";
import { fmt } from "../utils/units.js";
import { cutList, straightFlights, stringerLayout, winderTemplates, spiralTemplate, BUILD_ASSUMPTIONS } from "../utils/buildList.js";

/** A tapered tread drawn to fit a card, with every edge length labelled. */
function TemplateCard({ tpl, nosing }) {
  const { t, L } = useI18n();
  const W = 260, H = 190, pad = 34;
  const maxX = Math.max(...tpl.pts.map(p => p[0])), maxY = Math.max(...tpl.pts.map(p => p[1]));
  const s = Math.min((W - 2 * pad) / maxX, (H - 2 * pad) / maxY);
  const ox = (W - maxX * s) / 2, oy = (H - maxY * s) / 2;
  const P = ([x, y]) => [ox + x * s, H - oy - y * s]; // front edge (y = 0) at the bottom
  const pts = tpl.pts.map(P);
  const c = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
  return (
    <figure className="tpl-card">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("b_templateN", { n: tpl.id })}>
        <polygon points={pts.map(p => p.join(",")).join(" ")} className="tpl-shape" />
        {(() => {
          // edge length labels, pushed outwards from the centre; short edges near each other are spread apart
          const placed = [];
          return pts.map((p, i) => {
            if (tpl.edges[i] <= 5) return null;
            const q = pts[(i + 1) % pts.length];
            const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
            const dx = mx - c[0], dy = my - c[1], d = Math.hypot(dx, dy) || 1;
            const clampX = v => Math.min(W - 16, Math.max(16, v)), clampY = v => Math.min(H - 20, Math.max(12, v));
            const hits = (x, y) => placed.some(([px, py]) => Math.abs(px - x) < 28 && Math.abs(py - y) < 13);
            let x = clampX(mx + (dx / d) * 14), y = clampY(my + (dy / d) * 14 + 4);
            for (let k = 1; hits(x, y) && k <= 4; k++) {
              // try further out along the normal first, then step vertically away from the other label
              const nx = clampX(mx + (dx / d) * (14 + 14 * k)), ny = clampY(my + (dy / d) * (14 + 14 * k) + 4);
              if (!hits(nx, ny)) { x = nx; y = ny; break; }
              y = clampY(y + (dy >= 0 ? 13 : -13));
            }
            placed.push([x, y]);
            return <text key={i} x={x} y={y} textAnchor="middle" className="tpl-dim">{L(tpl.edges[i], { unit: false })}</text>;
          });
        })()}
        <text x={W / 2} y={H - 6} textAnchor="middle" className="tpl-note">{t("b_front")}</text>
      </svg>
      <figcaption>
        <strong>{t("b_templateN", { n: tpl.id })}</strong>
        <span>{t("b_walk")} {L(tpl.walk, { digits: 1 })} · {t("b_inner")} {L(tpl.inner)} · {t("b_outer")} {L(tpl.outer)}</span>
        <span>{t("b_addNosing", { n: L(nosing) })}</span>
      </figcaption>
    </figure>
  );
}

function Dims({ l, w, t: th }) {
  const { L } = useI18n();
  const parts = [l, w, th].filter(v => v != null).map(v => L(v, { unit: false }));
  return parts.length ? <span className="num">{parts.join(" × ")} <small>{L.label}</small></span> : "–";
}

export default function BuildSheet({ result: r }) {
  const { t, L, lang } = useI18n();
  if (!r) return <div className="build-sheet"><p className="empty">{t("emptyResults")}</p></div>;

  const rows = cutList(r);
  const flights = straightFlights(r);
  const layouts = flights.map(f => stringerLayout(f, r.riser, r.treadThickness));
  const templates = winderTemplates(r);
  const sp = spiralTemplate(r);
  const A = BUILD_ASSUMPTIONS;

  return (
    <div className="build-sheet">
      <header className="bs-head">
        <div>
          <h2>{t("b_title")}</h2>
          <p>{t(`desc_${r.type}`)} · {tx(r.code.name, lang)}</p>
        </div>
        <div className={`status ${r.ok ? "ok" : "fail"}`}>
          <span className="status-icon" aria-hidden>{r.ok ? "✓" : "✗"}</span>
          <div>{r.ok ? t("statusOk") : t("statusFail", { n: r.failed })}<small>{t("summary", { n: r.nSteps, R: r.riser, G: r.going, a: r.angle })}</small></div>
        </div>
      </header>

      <section className="bs-section">
        <h3>{t("b_cutList")}</h3>
        <table className="bs-table">
          <thead><tr><th>{t("b_item")}</th><th className="r">{t("b_qty")}</th><th>{t("b_size")}</th><th>{t("b_note")}</th></tr></thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <td>{t(row.key)}</td>
                <td className="r num">{row.qty ?? "–"}</td>
                <td><Dims l={row.l} w={row.w} t={row.t} /></td>
                <td className="muted">{row.note ? t(row.note, { n: row.ref }) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="bs-fine">{t("b_sizeOrder")}</p>
      </section>

      {layouts.length > 0 && (
        <section className="bs-section">
          <h3>{t("b_stringers")}</h3>
          <table className="bs-table">
            <thead><tr>
              {layouts.length > 1 && <th>{t("b_flight")}</th>}
              <th>{t("b_square")}</th><th className="r">{t("b_pitch")}</th><th className="r">{t("b_risersTreads")}</th>
              <th className="r">{t("b_length")}</th><th className="r">{t("b_notch")}</th><th className="r">{t("b_minWidth")}</th><th className="r">{t("b_firstCut")}</th>
            </tr></thead>
            <tbody>
              {layouts.map((s, i) => (
                <tr key={i}>
                  {layouts.length > 1 && <td>{i + 1}</td>}
                  <td className="num">{L(s.rise, { digits: 1 })} / {L(s.run, { digits: 1 })}</td>
                  <td className="r num">{fmt(s.angle)}°</td>
                  <td className="r num">{s.risers} / {s.treads}</td>
                  <td className="r num">{L(s.length)}</td>
                  <td className="r num">{L(s.notchDepth)}</td>
                  <td className="r num">{L(s.minWidth)}</td>
                  <td className="r num">{L(s.firstCut, { digits: 1 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="bs-fine">{t("b_stringerHelp", { t: L(r.treadThickness) })}</p>
        </section>
      )}

      {templates.length > 0 && (
        <section className="bs-section">
          <h3>{t("b_templates")}</h3>
          <p className="bs-fine">{t("b_templatesHelp")}</p>
          <div className="tpl-grid">
            {templates.map(tpl => <TemplateCard key={tpl.id} tpl={tpl} nosing={r.nosing} />)}
          </div>
        </section>
      )}

      {sp && (
        <section className="bs-section">
          <h3>{t("b_spiralTpl")}</h3>
          <dl className="bs-dl">
            <dt>{t("b_angle")}</dt><dd className="num">{fmt(sp.angle)}°</dd>
            <dt>{t("b_innerR")}</dt><dd className="num">{L(sp.innerR)}</dd>
            <dt>{t("b_outerR")}</dt><dd className="num">{L(sp.outerR)}</dd>
            <dt>{t("b_side")}</dt><dd className="num">{L(sp.side)}</dd>
            <dt>{t("b_chordIn")}</dt><dd className="num">{L(sp.innerChord, { digits: 1 })}</dd>
            <dt>{t("b_chordOut")}</dt><dd className="num">{L(sp.outerChord, { digits: 1 })}</dd>
            <dt>{t("b_walk")}</dt><dd className="num">{L(sp.walk, { digits: 1 })}</dd>
          </dl>
          <p className="bs-fine">{t("b_addNosing", { n: L(r.nosing) })}</p>
        </section>
      )}

      {r.type !== "spiral" && (
        <section className="bs-section">
          <h3>{t("b_opening")}</h3>
          <ul className="bs-list">
            <li>{r.openingFromTread ? t("b_openFrom", { n: r.openingFromTread }) : t("b_openNone")}</li>
            {r.landingInOpening && <li>{t("b_openLanding")}</li>}
            {r.type === "straight" && r.openingLength > 0 && <li>{t("b_openLength", { l: L(Math.ceil(r.openingLength / 10) * 10) })}</li>}
            <li className="muted">{t("b_openHelp", { h: L(r.code.headroomMin), f: L(r.floorThickness) })}</li>
          </ul>
        </section>
      )}

      <section className="bs-section">
        <h3>{t("b_assumptions")}</h3>
        <p className="bs-fine">{t("b_assumptionsText", { ext: L(A.RAIL_EXTENSION), bal: L(A.BALUSTER_W), waist: L(A.STRINGER_WAIST), allow: L(A.LENGTH_ALLOWANCE) })}</p>
      </section>
    </div>
  );
}
