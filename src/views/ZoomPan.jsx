import { useRef, useState, useEffect } from "react";
import { useI18n } from "../i18n.js";

/**
 * Wheel / pinch-free zoom and drag-to-pan for the drawing. The transform is applied to a
 * wrapper, so the SVG itself (and therefore PNG export and printing) is unaffected.
 */
export default function ZoomPan({ children, resetKey, innerRef }) {
  const { t } = useI18n();
  const outer = useRef(null);
  const [z, setZ] = useState({ k: 1, x: 0, y: 0 });
  const drag = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => setZ({ k: 1, x: 0, y: 0 }), [resetKey]);

  const zoomAt = (factor, cx, cy) => setZ(p => {
    const k = Math.min(8, Math.max(1, p.k * factor));
    const f = k / p.k;
    if (k === 1) return { k: 1, x: 0, y: 0 };
    return { k, x: cx - (cx - p.x) * f, y: cy - (cy - p.y) * f };
  });

  useEffect(() => {
    const el = outer.current;
    const onWheel = e => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const center = () => { const r = outer.current.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };

  return (
    <>
      <div
        ref={outer}
        className={`blueprint${dragging ? " dragging" : ""}`}
        onPointerDown={e => { if (z.k > 1) { drag.current = { x: e.clientX, y: e.clientY }; setDragging(true); e.currentTarget.setPointerCapture(e.pointerId); } }}
        onPointerMove={e => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
          drag.current = { x: e.clientX, y: e.clientY };
          setZ(p => ({ ...p, x: p.x + dx, y: p.y + dy }));
        }}
        onPointerUp={() => { drag.current = null; setDragging(false); }}
        onPointerCancel={() => { drag.current = null; setDragging(false); }}
        onDoubleClick={() => setZ({ k: 1, x: 0, y: 0 })}
        style={{ cursor: z.k > 1 ? undefined : "default" }}
      >
        <div ref={innerRef} className="blueprint-inner" style={{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.k})` }}>
          {children}
        </div>
      </div>
      <div className="zoom-ctrl">
        <button type="button" title={t("zoomIn")} aria-label={t("zoomIn")} onClick={() => zoomAt(1.4, ...center())}>+</button>
        <button type="button" title={t("zoomOut")} aria-label={t("zoomOut")} onClick={() => zoomAt(1 / 1.4, ...center())}>−</button>
        <button type="button" title={t("zoomFit")} aria-label={t("zoomFit")} onClick={() => setZ({ k: 1, x: 0, y: 0 })}>⤢</button>
      </div>
    </>
  );
}
