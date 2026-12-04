// ─── Shareable links ─────────────────────────────────────────────────────────
// The current design is stored in the URL hash as base64url-encoded JSON, so a link
// opens exactly the same stair. Only the active stair type's inputs are included.

const PREFIX = "#d=";

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}

/** { family, options, type, inputs, details, region, units } → "#d=…" */
export function encodeDesign(d) {
  // drop empty strings to keep links short
  const clean = o => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== "" && v != null));
  const payload = { v: 1, f: d.family, o: d.options, i: clean(d.inputs), x: clean(d.details), c: d.region, u: d.units };
  return PREFIX + toBase64Url(JSON.stringify(payload));
}

/** Parse a location hash. Returns null if it does not contain a design. */
export function decodeDesign(hash) {
  if (!hash || !hash.startsWith(PREFIX)) return null;
  try {
    const p = JSON.parse(fromBase64Url(hash.slice(PREFIX.length)));
    if (p.v !== 1 || typeof p.f !== "string") return null;
    return { family: p.f, options: p.o ?? {}, inputs: p.i ?? {}, details: p.x ?? {}, region: p.c, units: p.u === "in" ? "in" : "mm" };
  } catch {
    return null;
  }
}
