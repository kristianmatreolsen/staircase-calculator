import { useLayoutEffect, useRef } from "react";
import { useI18n } from "../i18n.js";
import { PAGES, REPO } from "../../seo/content.js";
import { BASE } from "../../seo/render.js";

/** The guide and FAQ for one language, rendered like the static guide in the language pages. */
function Guide({ page }) {
  return (
    <article className="seo-guide" lang={page.lang}>
      <nav className="seo-langs" aria-label="Language">
        {PAGES.map((p, i) => (
          <span key={p.lang}>
            {i > 0 && " · "}
            {p === page ? <strong>{p.langName}</strong> : <a href={BASE + p.path} hrefLang={p.lang}>{p.langName}</a>}
          </span>
        ))}
      </nav>
      {page.sections.map(s => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {(s.p ?? []).map(p => <p key={p}>{p}</p>)}
          {s.list && <ul>{s.list.map(li => <li key={li}>{li}</li>)}</ul>}
        </section>
      ))}
      <section>
        <h2>FAQ</h2>
        {page.faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
      </section>
    </article>
  );
}

/**
 * About page, in the chosen interface language.
 *
 * Each language page contains its guide in the HTML (#guide, written by the build so search
 * engines can read it). When the interface language is the page's own language, that element
 * is moved in here while the view is open, so visitors see exactly the text that is indexed.
 * In any other language the guide is rendered from the same content (seo/content.js).
 */
export default function AboutView() {
  const { t, lang } = useI18n();
  const slot = useRef(null);
  const pageLang = (typeof document !== "undefined" && document.documentElement.dataset.page) || "en";
  const staticGuide = typeof document !== "undefined" ? document.getElementById("guide") : null;
  const useStatic = !!staticGuide && lang === pageLang;
  const page = PAGES.find(p => p.lang === lang) ?? PAGES[0];

  useLayoutEffect(() => {
    if (!useStatic) return undefined;
    const guide = document.getElementById("guide");
    const root = document.getElementById("root");
    slot.current.appendChild(guide);
    return () => { root?.after(guide); };
  }, [useStatic]);

  return (
    <div className="about-view">
      <header className="about-head">
        <h2>{t("aboutTitle")}</h2>
        <p>{t("aboutIntro")}</p>
        <p className="about-meta">
          v{typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "dev"} ·{" "}
          <a href={REPO} target="_blank" rel="noreferrer">{t("aboutSource")}</a> ·{" "}
          <a href={`${REPO}/issues`} target="_blank" rel="noreferrer">{t("aboutFeedback")}</a>
        </p>
        <p className="about-disclaimer">{t("disclaimer")}</p>
      </header>
      {useStatic ? <div ref={slot} /> : <Guide page={page} />}
    </div>
  );
}
