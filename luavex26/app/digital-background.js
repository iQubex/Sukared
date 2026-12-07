// A single decorative canvas per visible scene. All dimensions are CSS pixels.
const TAU = 2 * Math.PI;
export const motionDefaults = Object.freeze({
  animated: true,
  core: true,
  pointer: true,
  intensity: 50,
  density: 1,
  speed: 1,
  quality: "Automatic",
});
const rings = [
  { height: -69, radius: 82, bore: 46, depth: 9, sectors: 12 },
  { height: -40, radius: 70, bore: 38, depth: 10, sectors: 20 },
  { height: -15, radius: 83, bore: 40, depth: 10, sectors: 12 },
  { height: 13, radius: 62, bore: 29, depth: 9, sectors: 24 },
  { height: 41, radius: 80, bore: 38, depth: 11, sectors: 12 },
  { height: 72, radius: 84, bore: 39, depth: 13, sectors: 12 },
];
function ringPoint(r, a, h) {
  return [Math.cos(a) * r, h, Math.sin(a) * r];
}
function facets(ring) {
  const pieces = [];
  for (let i = 0; i < ring.sectors; i++) {
    const a = (i * TAU) / ring.sectors + 0.018,
      b = ((i + 1) * TAU) / ring.sectors - 0.018;
    const rim = ring.radius - (i % 4 === 2 ? 4 : 0),
      h = ring.height;
    const corners = [
      [rim, a],
      [rim, b],
      [ring.bore, b],
      [ring.bore, a],
    ];
    const top = corners.map(([r, t]) => ringPoint(r, t, h));
    const base = corners.map(([r, t]) => ringPoint(r, t, h - ring.depth));
    const facet = (points, kind, angle) =>
      pieces.push({
        points,
        kind,
        angle,
        center: points.reduce((s, p) => s + p[2], 0) / points.length,
      });
    facet(top, "plate", (a + b) / 2);
    const ridge = [
      ringPoint(rim - 1.8, a, h + 0.08),
      ringPoint(rim - 1.8, b, h + 0.08),
      top[1],
      top[0],
    ];
    facet(ridge, "bevel", (a + b) / 2);
    if (i % 4 === 0) {
      const t = (a + b) / 2;
      facet(
        [
          ringPoint(rim * 0.61, t - 0.024, h + 0.35),
          ringPoint(rim * 0.75, t - 0.024, h + 0.35),
          ringPoint(rim * 0.75, t + 0.024, h + 0.35),
          ringPoint(rim * 0.61, t + 0.024, h + 0.35),
        ],
        "slot",
        t,
      );
    }
    for (let j = 0; j < 4; j++)
      facet(
        [top[j], top[(j + 1) % 4], base[(j + 1) % 4], base[j]],
        j === 0 ? "rim" : "side",
        (a + b) / 2 + (j * Math.PI) / 2,
      );
    // Radial engraved grooves on alternating top sectors.
    if (i % 3 !== 1)
      for (let j = 1; j <= 3; j++) {
        const t = a + ((b - a) * j) / 5;
        facet(
          [
            ringPoint(rim * 0.78, t, h + 0.5),
            ringPoint(rim * 0.92, t, h + 0.5),
          ],
          "etch",
          t,
        );
      }
  }
  return pieces;
}
const shells = rings.map(facets);
function core(ctx, cx, cy, scale, clock, tilt, light, simple) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const project = (x, y, z) => [
    x * 0.99 + z * 0.095,
    z * 0.43 - y * 0.89 - x * 0.041,
  ];
  const grey = (n) => "rgb(" + n + " " + n + " " + n + ")";
  const orbit = (r, y, phase) => {
    ctx.save();
    ctx.strokeStyle = light ? "#0003" : "#fff3";
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.ellipse(0, -y * 0.89, r, r * 0.43, -0.04, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < (simple ? 1 : 3); i++) {
      const a = phase + (i * TAU) / 3;
      const [x, v] = project(Math.cos(a) * r, y, Math.sin(a) * r);
      ctx.fillStyle = light ? "#333" : "#c4c4c4";
      ctx.fillRect(x - 1.6, v - 0.8, 3.2, 1.6);
    }
    ctx.restore();
  };
  orbit(116, -31, (clock * TAU) / 24);
  for (let k = 0; k < shells.length; k++) {
    const angle =
      0.28 + tilt + (k % 2 === 0 ? (clock * TAU) / 60 : (-clock * TAU) / 46);
    const co = Math.cos(angle),
      si = Math.sin(angle);
    const visible = [];
    for (const f of shells[k]) {
      if (simple && f.kind === "etch") continue;
      let depth = 0;
      const points = f.points.map(([x, y, z]) => {
        const zz = x * si + z * co;
        depth += zz + y * 0.42;
        return project(x * co - z * si, y, zz);
      });
      visible.push({ f, points, z: depth / points.length });
    }
    visible.sort((a, b) => a.z - b.z);
    for (const { f, points } of visible) {
      const shine = Math.pow(Math.max(0, Math.cos(f.angle + angle + 1.12)), 4);
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      if (f.kind === "etch") {
        ctx.strokeStyle = "rgba(215,215,215,.48)";
        ctx.lineWidth = 0.48;
        ctx.stroke();
        continue;
      }
      ctx.closePath();
      const metal =
        f.kind === "bevel"
          ? 90 + shine * 139
          : f.kind === "slot"
            ? 12
            : f.kind === "plate"
              ? 46 + shine * 103 + (k === 5 ? 12 : 0)
              : f.kind === "rim"
                ? 29 + shine * 100
                : 17 + shine * 35;
      ctx.fillStyle = grey(Math.round(metal));
      ctx.fill();
      ctx.lineWidth = f.kind === "plate" ? 0.72 : 0.42;
      ctx.strokeStyle = grey(
        Math.round((f.kind === "plate" ? 102 : 58) + shine * 89),
      );
      ctx.stroke();
    }
  }
  const pulse = (Math.sin((clock * TAU) / 8) + 1) / 2;
  ctx.fillStyle = light
    ? "#303030"
    : "rgba(250,250,250," + (0.58 + pulse * 0.25) + ")";
  for (let i = 0; i < (simple ? 2 : 5); i++) {
    const t = (clock / 21 + i / 5) % 1,
      x = (t - 0.5) * 320;
    const y = 68 * Math.sin(t * TAU) - 16;
    ctx.fillRect(x, y, 2.8, 1.4);
  }
  ctx.restore();
}
function wave(ctx, w, h, t, amount, low, light, hero, delta) {
  const rows = low ? 9 : 14,
    cols = Math.round((low ? 33 : 53) * [0.74, 1, 1.25][amount]);
  const rgb = light ? "0,0,0" : "255,255,255";
  for (let layer = 0; layer < (low ? 1 : 2); layer++) {
    for (let r = 0; r < rows; r++) {
      const z = r / (rows - 1);
      ctx.beginPath();
      for (let j = 0; j <= cols; j++) {
        const x = j / cols,
          wobble =
            Math.sin(x * 7.4 + t * 0.23 + z * 2.4 + layer * 1.9) * 0.065 +
            Math.cos(x * 11.6 - z * 3 - t * 0.16) * 0.022;
        const y =
          h * (0.71 + z * 0.24 + layer * 0.07 + wobble * (hero ? 1 : 0.3)) +
          delta * z;
        const px = x * w;
        if (j) ctx.lineTo(px, y);
        else ctx.moveTo(px, y);
        if ((j + r) % 3 === 0) {
          const dot = 0.45 + z * 0.82;
          ctx.fillStyle =
            "rgba(" +
            rgb +
            "," +
            (layer ? 0.071 : 0.19) * (hero ? 1 : 0.3) +
            ")";
          ctx.fillRect(px, y, dot, dot);
        }
      }
      ctx.strokeStyle =
        "rgba(" + rgb + "," + (layer ? 0.04 : 0.1) * (hero ? 1 : 0.35) + ")";
      ctx.lineWidth = 0.68;
      ctx.stroke();
    }
  }
}
let active = null;
export function stopScene() {
  active?.();
  active = null;
}
export function startScene(canvas, prefs = {}) {
  stopScene();
  if (!canvas) return;
  const p = { ...motionDefaults, ...prefs },
    hero = canvas.dataset.scene === "hero",
    preview = canvas.dataset.scene === "preview",
    scene = hero || preview;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
    fine = matchMedia("(pointer:fine)");
  let w = 1,
    h = 1,
    raf = 0,
    visible = true,
    last = 0,
    clock = 0,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    slow = 0,
    adaptiveLow = false,
    disposed = false,
    lastWall = 0;
  const staticMode = () =>
    !p.animated ||
    Number(p.intensity) === 0 ||
    p.quality === "Static" ||
    p.reduced ||
    reduced.matches;
  const low = () =>
    p.quality === "Low" ||
    (p.quality === "Automatic" &&
      (adaptiveLow ||
        innerWidth < 700 ||
        (navigator.hardwareConcurrency || 4) <= 2));
  function draw() {
    const start = performance.now();
    ctx.clearRect(0, 0, w, h);
    const light = document.documentElement.dataset.theme === "light",
      mobile = hero && innerWidth <= 680;
    const cx = preview ? w * 0.5 : mobile ? w * 0.5 : w * 0.745,
      cy = preview ? h * 0.44 : mobile ? h * 0.652 : h * 0.39;
    const scale = preview
      ? Math.min(w / 260, h / 200) * 0.86
      : mobile
        ? Math.min(w / 245, h / 590)
        : Math.min(w / 655, h / 282, 2.13);
    wave(
      ctx,
      w,
      h,
      clock,
      Number(p.density),
      low() || mobile,
      light,
      scene,
      y * 6,
    );
    if (scene && p.core)
      core(
        ctx,
        cx + x * 8,
        cy + y * 4,
        scale,
        clock,
        x * 0.047,
        light,
        low() || mobile,
      );
    if (p.quality === "Automatic" && performance.now() - start > 13) slow += 2;
    else slow = Math.max(0, slow - 0.2);
    if (slow > 12 && !adaptiveLow) {
      adaptiveLow = true;
      size();
    }
    canvas.dataset.detail = low() ? "low" : "balanced";
  }
  function size() {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    const dpr = Math.min(
      devicePixelRatio || 1,
      low() ? 1.1 : p.quality === "High" ? 2 : 1.5,
    );
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function cancel() {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    lastWall = 0;
  }
  function frame(at) {
    raf = 0;
    if (disposed || !visible || document.hidden) return;
    const cap = low() || p.quality === "Balanced" || !scene ? 30 : 60;
    if (at - last >= 1000 / cap - 1) {
      const dt = last ? Math.min(80, at - last) : 0;
      last = at;
      clock += ((dt / 1000) * Number(p.speed) * Number(p.intensity)) / 50;
      x += (tx - x) * 0.045;
      y += (ty - y) * 0.045;
      draw();
    }
    if (lastWall && at - lastWall > 42 && p.quality === "Automatic")
      slow += 0.65;
    lastWall = at;
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    cancel();
    if (disposed || document.hidden || !visible) {
      canvas.dataset.motion = "paused";
      return;
    }
    if (staticMode()) {
      tx = ty = x = y = 0;
      canvas.dataset.motion = "static";
      draw();
    } else {
      canvas.dataset.motion = "running";
      raf = requestAnimationFrame(frame);
    }
  }
  const target = canvas.parentElement;
  function pointer(e) {
    if (scene && p.pointer && !staticMode() && fine.matches) {
      const r = target.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (2 * (e.clientX - r.left)) / r.width - 1));
      ty = Math.max(-1, Math.min(1, (2 * (e.clientY - r.top)) / r.height - 1));
    }
  }
  function leave() {
    tx = ty = 0;
  }
  const resize = new ResizeObserver(size);
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(canvas);
  target.addEventListener("pointermove", pointer, { passive: true });
  target.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  size();
  sync();
  active = () => {
    disposed = true;
    cancel();
    resize.disconnect();
    observer.disconnect();
    target.removeEventListener("pointermove", pointer);
    target.removeEventListener("pointerleave", leave);
    document.removeEventListener("visibilitychange", sync);
    reduced.removeEventListener("change", sync);
    canvas.width = canvas.height = 1;
  };
}
