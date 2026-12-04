import { useLayoutEffect, useRef } from "react";
import { useI18n } from "../i18n.js";

const REPO = "https://github.com/kristianmatreolsen/staircase-calculator";

/**
 * About page. The guide and FAQ are part of each language page's HTML (#guide, written by
 * the build so search engines can read them). This view moves that element into the page
 * while it is open and puts it back afterwards, so the visible text and the indexed text
 * are the same.
 */
export default function AboutView() {
  const { t } = useI18n();
  const slot = useRef(null);
  const hasGuide = typeof document !== "undefined" && !!document.getElementById("guide");

  useLayoutEffect(() => {
    const guide = document.getElementById("guide");
    const root = document.getElementById("root");
    if (!guide || !slot.current) return undefined;
    slot.current.appendChild(guide);
    return () => { root?.after(guide); };
  }, []);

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
      <div ref={slot} />
      {!hasGuide && <p className="empty">{t("aboutNoGuide")}</p>}
    </div>
  );
}
