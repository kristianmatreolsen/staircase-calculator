import StairTypeSelector from "./StairTypeSelector.jsx";
import InputPanel from "./InputPanel.jsx";
import ResultsPanel from "./ResultsPanel.jsx";

export default function Sidebar({ stairType, region, inputs, errors, result, onTypeChange, onInputChange, onRegionChange }) {
  return (
    <aside className="sidebar">
      <header className="brand">
        <div className="brand-kicker">Stair design</div>
        <h1 className="brand-title">Staircase Calculator</h1>
        <div className="brand-sub">Geometry and code checks for TEK17, IRC/IBC, Part K and DIN 18065</div>
      </header>

      <StairTypeSelector value={stairType} onChange={onTypeChange} />

      <InputPanel
        stairType={stairType}
        region={region}
        inputs={inputs}
        errors={errors}
        onInputChange={onInputChange}
        onRegionChange={onRegionChange}
      />

      <ResultsPanel result={result} />
    </aside>
  );
}
