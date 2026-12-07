import { motionDefaults } from "./digital-background.js";
import { select, esc } from "./ui.js";
export function formatted(key, value) {
  return key === "intensity"
    ? value + "%"
    : key === "speed"
      ? Number(value).toFixed(2) + "×"
      : ["Low", "Medium", "High"][value];
}
export function appearance(prefs) {
  const p = { ...motionDefaults, ...prefs };
  const slider = (label, key, min, max, step) =>
    '<label class="range"><span>' +
    label +
    ' <output id="out-' +
    key +
    '">' +
    formatted(key, p[key]) +
    '</output></span><input aria-label="' +
    label +
    '" data-motion="' +
    key +
    '" type="range" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    Number(p[key]) +
    '"></label>';
  const toggle = (label, key) =>
    '<label class="switch"><span>' +
    label +
    '</span><input type="checkbox" data-motion="' +
    key +
    '" ' +
    (p[key] ? "checked" : "") +
    "></label>";
  return (
    '<section class="panel appearance"><div><small>APPEARANCE</small><h2>Animation settings</h2><div class="scene-preview"><canvas aria-hidden="true" data-scene="preview"></canvas></div></div><div>' +
    toggle("Background animation", "animated") +
    toggle("Virtual Core", "core") +
    toggle("Pointer interaction", "pointer") +
    slider("Animation intensity", "intensity", 0, 100, 1) +
    slider("Particle density", "density", 0, 2, 1) +
    slider("Animation speed", "speed", 0.25, 1.5, 0.05) +
    select(
      "Background quality",
      ["Automatic", "High", "Balanced", "Low", "Static"],
      p.quality,
      'data-motion="quality"',
    ) +
    "</div></section>"
  );
}
