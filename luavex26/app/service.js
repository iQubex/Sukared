import fixtures from "./fixtures.js";
export const profiles = {
  Velocity: "A lightweight configuration for fast iteration.",
  Balanced: "A general-purpose preset for everyday releases.",
  Fortress: "Extended integrity checks for release candidates.",
  Phantom: "Experimental runtime settings for evaluation.",
  Custom: "Choose individual runtime and delivery options.",
};
export const plans = [
  ["Free", 0, 100, 2, "Community"],
  ["Premium", 12, 1200, 20, "Standard"],
  ["Developer", 29, 3500, 80, "Priority"],
  ["Enterprise", 89, 12000, 300, "Dedicated"],
];
export const sample =
  "-- LuaVex / orbit.luau\nlocal orbit = {}\n\nfunction orbit.position(t: number)\n    local radius = 24\n    return Vector3.new(\n        math.cos(t) * radius, 0,\n        math.sin(t) * radius\n    )\nend\n\nreturn orbit";
export const stages = [
  "Draft",
  "Pending Validation",
  "Approved",
  "Active",
  "Disabled",
  "Archived",
];
export const utf = (s) => new TextEncoder().encode(s).length;
export const id = (p) => p + "-" + crypto.randomUUID().slice(0, 8);
export async function sha(s) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    ),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
}
export const now = () => new Date().toISOString();
export function seed() {
  const users = ["user", "admin"].map((role) => ({
    id: role,
    name: role === "user" ? "Alex Morgan" : "Studio Admin",
    role,
    status: "Active",
    balance: 120,
    plan: "Free",
    prefs: {
      theme: "Dark",
      size: 14,
      tabs: 4,
      wrap: false,
      minimap: true,
      reduced: false,
      notifications: true,
    },
  }));
  const f = structuredClone(fixtures);
  const time = (i) => new Date(Date.now() - (i + 1) * 3600000).toISOString();
  f.builds.forEach((b, i) => (b.at = time(i)));
  f.scripts.forEach((x, i) => (x.created = x.modified = time(i)));
  f.transactions.forEach((t, i) => (t.at = time(i)));
  f.artifact.created = time(0);
  f.artifact.expires = new Date(Date.now() + 7 * 86400000).toISOString();
  users[0].balance -= f.transactions.length;
  return {
    users,
    builds: f.builds,
    scripts: f.scripts,
    artifacts: [f.artifact],
    modules: [],
    audit: [],
    announcements: [],
    transactions: f.transactions.concat(
      users.map((u) => ({
        owner: u.id,
        at: now(),
        label: "Demo opening balance",
        amount: 120,
      })),
    ),
    claims: {},
    presets: {},
    maintenance: false,
  };
}
export const key = "luavex.studio.2.6.1";
export const load = () =>
  JSON.parse(localStorage.getItem(key) || "null") || seed();
export const save = (s) => localStorage.setItem(key, JSON.stringify(s));
export function transact(s, u, amount, label) {
  if (u.balance + amount < 0) throw Error("Insufficient demo credits.");
  u.balance += amount;
  s.transactions.unshift({ owner: u.id, amount, label, at: now() });
}
export function audit(s, u, label) {
  s.audit.unshift({ actor: u.name, label, at: now() });
}
export function defaults(profile) {
  return {
    profile,
    mode: "Standalone",
    family: profile === "Phantom" ? "Tape" : "Rows",
    decoder: profile === "Velocity" ? "Sequential" : "Indexed",
    shield: true,
    integrity: profile !== "Velocity",
    resource: true,
    deferred: profile === "Fortress",
    experimental: profile === "Phantom",
  };
}
export async function prepareBuild(source, config) {
  if (!source.trim() || utf(source) > 131072)
    throw Error("Enter 1–131072 bytes of Luau source.");
  const started = performance.now(),
    digest = await sha(source),
    buildId = id("lvx");
  const output =
    "-- LuaVex 2.6 | simulated artifact\n-- " +
    buildId +
    " | " +
    config.profile +
    "\n-- Source fingerprint: " +
    digest +
    "\nreturn { preview = true }\n";
  return {
    ...config,
    id: buildId,
    input: utf(source),
    size: utf(output),
    output,
    hash: await sha(output),
    at: now(),
    duration: Math.max(0.01, performance.now() - started),
    status: "Success",
  };
}
export function commitBuild(s, u, b, source, name, days = 7, isSample = false) {
  if (u.status !== "Active") throw Error("Account suspended.");
  if (
    b.mode === "Hosted" &&
    s.artifacts.filter(
      (a) =>
        a.owner === u.id &&
        a.status === "Active" &&
        Date.parse(a.expires) > Date.now(),
    ).length >= plans.find((p) => p[0] === u.plan)[3]
  )
    throw Error("Hosted artifact limit reached for this plan.");
  transact(s, u, -1, "Build " + b.id);
  b.owner = u.id;
  b.modules = s.modules
    .filter(
      (m) =>
        m.stage === "Active" &&
        (m.profile === "All" || m.profile === b.profile),
    )
    .sort((a, c) => a.priority - c.priority)
    .map((m) => m.name + " " + m.version);
  s.builds.unshift(b);
  let script = s.scripts.find((x) => x.owner === u.id && x.name === name);
  if (!script) {
    script = { id: id("src"), owner: u.id, name, created: b.at, count: 0 };
    s.scripts.unshift(script);
  }
  Object.assign(script, {
    source,
    profile: b.profile,
    modified: b.at,
    status: "Saved",
    count: script.count + 1,
  });
  b.script = script.id;
  if (isSample || b.mode === "Hosted")
    s.artifacts.unshift({
      id: id(isSample ? "sample" : "art"),
      build: b.id,
      owner: u.id,
      name,
      profile: b.profile,
      created: b.at,
      expires: new Date(Date.now() + days * 86400000).toISOString(),
      status: "Active",
      scope: isSample ? "Sample" : "Workspace",
      mode: b.mode === "Hosted" ? "Local reference" : "Standalone",
      size: b.size,
      history: ["Created locally"],
      output: b.output,
    });
  return b;
}
export function session(s) {
  const v = JSON.parse(sessionStorage.getItem("lvx-session") || "null");
  return v && v.until > Date.now()
    ? s.users.find((u) => u.id === v.id && u.status === "Active")
    : null;
}
