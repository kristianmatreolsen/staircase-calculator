import StairTypeSelector, { Segmented } from "./StairTypeSelector.jsx";
import InputPanel from "./InputPanel.jsx";
import ResultsPanel from "./ResultsPanel.jsx";
import { useI18n, LANGS } from "../i18n.js";

export default function Sidebar({ settings, onSettings, showResults, result, ...form }) {
  const { t } = useI18n();
  return (
    <aside className="sidebar">
      <header className="brand">
        <div className="brand-kicker">{t("appKicker")}</div>
        <h1 className="brand-title">{t("appTitle")}</h1>
        <div className="brand-sub">{t("appSub")}</div>
        <div className="settings">
          <Segmented className="small" label={t("language")} value={settings.lang}
            options={Object.entries(LANGS).map(([k]) => [k, k === "nb" ? "NO" : "EN"])}
            onChange={lang => onSettings({ lang })} />
          <Segmented className="small" label={t("units")} value={settings.units}
            options={[["mm", "mm"], ["in", "in"]]} onChange={units => onSettings({ units })} />
          <Segmented className="small" label={t("theme")} value={settings.theme}
            options={[["system", t("themeSystem")], ["light", t("themeLight")], ["dark", t("themeDark")]]}
            onChange={theme => onSettings({ theme })} />
        </div>
      </header>

      <StairTypeSelector family={form.family} options={form.options} onFamily={form.onFamily} onOptions={form.onOptions} />
      <InputPanel {...form} />
      {showResults && <ResultsPanel result={result} />}
      <footer className="app-footer">
        v{typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "dev"} ·{" "}
        <a href="https://github.com/kristianmatreolsen/staircase-calculator" target="_blank" rel="noreferrer">GitHub</a>
      </footer>
    </aside>
  );
}
