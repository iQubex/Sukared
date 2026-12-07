import { icon } from "./ui.js";
import { profiles, plans, sample } from "./service.js";
import { link, btn, logo, pre, esc, heading, badge, metrics } from "./ui.js";
export const nav = () =>
  '<nav class="top">' +
  logo +
  '<div class="navlinks">' +
  [
    ["Home", ""],
    ["Features", "features"],
    ["Documentation", "docs"],
    ["Pricing", "pricing"],
    ["Status", "status"],
  ]
    .map(([n, p]) => link(n, p))
    .join("") +
  btn("Discord", "discord", "bare") +
  '</div><div class="navactions">' +
  link("Sign in", "signin", "signin") +
  link("Get started ↗", "signin", "primary") +
  btn("☰", "menu", "mobile icon") +
  "</div></nav>";
export const footer = () =>
  "<footer>" +
  logo +
  "<span>LuaVex 2.6 · Local prototype</span>" +
  link("Documentation", "docs") +
  link("Privacy", "privacy") +
  link("Terms", "terms") +
  "</footer>";
const features = [
  ["Virtualized execution", "Explore the Rows and Tape runtime families."],
  ["Runtime integrity", "Configure structural checks for a build."],
  ["Protection profiles", "Switch between five distinct configurations."],
  ["Hosted artifacts", "Track, inspect and revoke local references."],
  ["Build management", "Review source fingerprints and build records."],
  ["Resource protection", "Manage the resource protection preference."],
  ["Developer workflow", "Move from Luau source to a downloadable preview."],
  ["Performance architecture", "Compare measured mock generation times."],
];
const pipeline = [
  "Source code",
  "Compiler",
  "Protection pipeline",
  "Runtime",
  "Protected artifact",
];
export const stepText = [
  "Input starts as a local .lua or .luau file.",
  "The compiler stage is represented by a simulation.",
  "The selected profile supplies build configuration.",
  "Runtime family and decoder choices appear in the build record.",
  "Download the mock result or create a local hosted reference.",
];
export const faq = () =>
  '<div class="faq">' +
  [
    [
      "Does this run a real compiler?",
      "The studio creates a deterministic source fingerprint and a harmless preview. The production compiler is disconnected.",
    ],
    [
      "Where does my source go?",
      "Workspace data stays in this browser’s local storage on this origin.",
    ],
    [
      "Can I try hosted delivery?",
      "Choose Hosted to create a revocable local artifact reference.",
    ],
    [
      "Are credits or plans billable?",
      "Every balance, reward and purchase is simulated.",
    ],
  ]
    .map(
      ([q, a]) =>
        "<details><summary>" + q + "</summary><p>" + a + "</p></details>",
    )
    .join("") +
  "</div>";
const profilesUI = () =>
  '<div class="tabs">' +
  Object.keys(profiles)
    .map((n, i) => btn(n, "profile-info", i === 1 ? "selected" : "", n))
    .join("") +
  '</div><div class="panel profile"><small>PROFILE SPECIFICATION</small><h3 id="pname">Balanced</h3><p id="pdesc">' +
  profiles.Balanced +
  "</p></div>";
export function landing() {
  return (
    '<section class="hero"><canvas aria-hidden="true" data-scene="hero"></canvas><div class="herocopy"><div class="eyebrow"><i></i> LUAVEX 2.6 <span>/</span> DIGITAL CORE EDITION</div><h1>Your code.<br><b>Your control.</b></h1><p>A Luau protection workspace for developers who want precise control over their builds, runtime and hosted artifacts.</p><div class="actions">' +
    link("Start obfuscating ↗", "studio/obfuscator", "primary") +
    link("Explore LuaVex ↓", "features", "secondary") +
    '</div></div><div class="core-marker"><span>FIG. 01</span> VIRTUAL CORE</div><div class="instrument"><div class="bar sub"><span id="demofile">orbit.luau</span>' +
    btn("Run preview ▷", "preview", "bare") +
    '</div><div id="democode">' +
    pre(
      "local orbit = {}\nfunction orbit.position(t: number)\n    return math.cos(t) * 24\nend",
    ) +
    '</div><div class="instrumentfoot"><i></i> Local simulation <span>UTF-8 · Luau</span></div></div></section><section class="pipeline"><small>BUILD ARCHITECTURE</small><div>' +
    pipeline
      .map((n, i) =>
        btn(
          n + (i < 4 ? "  ›" : ""),
          "stage",
          i === 0 ? "selected" : "",
          String(i),
        ),
      )
      .join("") +
    '</div><p id="stagecopy">' +
    stepText[0] +
    '</p></section><section class="section" id="features"><small>PLATFORM CAPABILITIES</small><h2>Inside the workspace.</h2><div class="featuregrid">' +
    features
      .map(
        ([n, d], i) =>
          '<article><span class="glyph">' +
          icon(
            [
              "vm",
              "integrity",
              "custom",
              "artifacts",
              "history",
              "shield",
              "obfuscator",
              "compiler",
            ][i],
          ) +
          "</span><h3>" +
          n +
          "</h3><p>" +
          d +
          "</p></article>",
      )
      .join("") +
    '</div></section><section class="section"><small>BUILD CONFIGURATION</small><h2>A profile for each release.</h2>' +
    profilesUI() +
    '</section><div class="twocol section"><section><small>HOW IT WORKS</small><h2>From source to artifact.</h2><p>Import a script, choose your profile and run a preview. Each build records its configuration, size and SHA-256 digest.</p>' +
    link("Open the developer workspace ↗", "studio/obfuscator", "secondary") +
    "</section><section><small>HOSTED ARTIFACTS</small><h2>Manage each release.</h2><p>Inspect local delivery records, expiration dates and access modes in one inventory.</p>" +
    link("Explore hosted builds →", "docs/hosted-builds", "textlink") +
    '</section></div><section class="section"><small>PLANS</small><h2>Start with Free.</h2><p>Explore editable demo plans for individual developers and teams.</p>' +
    link("Compare plans →", "pricing", "secondary") +
    '</section><section class="section"><h2>Common questions.</h2>' +
    faq() +
    '</section><section class="cta"><h2>Build your first preview.</h2>' +
    link("Open LuaVex ↗", "signin", "primary") +
    "</section>"
  );
}
export function pricing(year = false) {
  return (
    heading(
      "PLANS / DEMONSTRATION",
      "Choose your workspace.",
      "Editable demo prices and allowances. All plan changes are simulated.",
    ) +
    '<div class="tabs">' +
    btn("Monthly", "billing", year ? "" : "selected", "month") +
    btn("Yearly", "billing", year ? "selected" : "", "year") +
    '</div><div class="pricegrid">' +
    plans
      .map(
        ([n, p, c, h, s]) =>
          '<article class="panel"><small>' +
          n.toUpperCase() +
          "</small><h2>$" +
          (year ? p * 10 : p) +
          "</h2><p>per " +
          (year ? "year" : "month") +
          "</p><hr><p>" +
          c +
          " credits per month</p><p>" +
          h +
          " hosted artifacts</p><p>" +
          s +
          " support</p>" +
          btn("Select " + n, "plan", "secondary", n) +
          "</article>",
      )
      .join("") +
    '</div><h2>Plan comparison</h2><div class="tablewrap"><table><tr><th>Plan</th><th>Monthly credits</th><th>Hosted limit</th><th>Support</th></tr>' +
    plans
      .map(
        ([n, , c, h, s]) =>
          "<tr><td>" +
          n +
          "</td><td>" +
          c +
          "</td><td>" +
          h +
          "</td><td>" +
          s +
          "</td></tr>",
      )
      .join("") +
    "</table></div><h2>Pricing questions</h2>" +
    faq()
  );
}
export const docs = {
  "Getting Started": [
    "Open the local studio",
    "Choose the demo user on the sign-in screen. Open Obfuscator, edit the example and select Build preview.",
  ],
  "Obfuscator Guide": [
    "Working with source",
    "Drop a .lua or .luau file into the editor. Press Ctrl+Enter to build and Ctrl+S to download the current source.",
  ],
  "Protection Profiles": [
    "Select a preset",
    "Velocity favors iteration. Balanced is general purpose. Fortress enables additional integrity options. Phantom exposes experimental settings. Custom supports individual choices.",
  ],
  "Standalone Builds": [
    "Download an output",
    "Choose Standalone and run a preview. Copy or download the generated stub from the output panel.",
  ],
  "Hosted Builds": [
    "Manage a reference",
    "Choose Hosted to register an artifact. Review its expiration and delivery history in Hosted Artifacts. Revocation disables local delivery.",
  ],
  "Runtime Configuration": [
    "Configure a runtime",
    "Choose Rows or Tape and an Indexed or Sequential decoder. Approved, active modules are listed by name in matching build metadata.",
  ],
  "Error Codes": [
    "Demo errors",
    "DEMO-INPUT identifies an empty or oversized input. DEMO-BUILD records a rejected local build. Details appear in Build History.",
  ],
  FAQ: [
    "Local persistence",
    "The demo uses browser storage. Returning to the same browser and port restores the workspace.",
  ],
  "API Overview": [
    "Proposed integration interface",
    "The local adapter prepares a build and commits the record. A future backend must authenticate users, validate options and own the authoritative build and credit transaction.",
  ],
};
export function docPage(topic) {
  let names = Object.keys(docs),
    i = Math.max(
      0,
      names.findIndex((n) => n.toLowerCase().replaceAll(" ", "-") === topic),
    ),
    n = names[i];
  const route = (k) => "docs/" + k.toLowerCase().replaceAll(" ", "-");
  return (
    heading(
      "DEVELOPER RESOURCES",
      "Documentation",
      "Guides for the LuaVex local studio.",
    ) +
    '<div class="docgrid"><aside class="panel"><input placeholder="Search guides" id="docsearch" aria-label="Search guides"><div id="doclinks">' +
    names.map((k) => link(k, route(k), k === n ? "current" : "")).join("") +
    '</div></aside><article class="panel"><small>GUIDE</small><h2>' +
    n +
    "</h2><details><summary>On this page</summary>" +
    btn(docs[n][0], "docsection", "bare") +
    '</details><h3 id="docsection">' +
    docs[n][0] +
    "</h3><p>" +
    docs[n][1] +
    "</p>" +
    pre(
      n === "API Overview"
        ? "-- Proposed client flow\n-- prepareBuild(source, config)"
        : sample,
    ) +
    btn("Copy example", "copydoc", "secondary", n) +
    '<hr><div class="actions">' +
    (i ? link("← " + names[i - 1], route(names[i - 1])) : "") +
    (i < names.length - 1
      ? link(names[i + 1] + " →", route(names[i + 1]))
      : "") +
    "</div></article></div>"
  );
}
export function status(s) {
  const services = [
    "Authentication",
    "Compiler",
    "Build API",
    "Hosted Delivery",
    "Database",
    "Artifact Storage",
    "Guardian",
    "Vault",
  ];
  return (
    heading(
      "OPERATIONS / SYNTHETIC DATA",
      "System health",
      "Local fixtures illustrate service behavior. No live probes are performed.",
    ) +
    metrics([
      ["Services", 8],
      ["Overall state", s.maintenance ? "Maintenance" : "Operational"],
      ["30-day fixture uptime", "99.96%"],
    ]) +
    '<div class="panel"><h3>Response times</h3><div class="bars">' +
    [
      20, 24, 22, 30, 27, 32, 43, 41, 49, 40, 36, 33, 22, 25, 28, 34, 30, 28,
      22, 24, 19, 18, 22, 26,
    ]
      .map(
        (v, i) =>
          '<i title="Hour ' +
          i +
          " · " +
          v +
          ' ms" style="height:' +
          v +
          'px"></i>',
      )
      .join("") +
    '</div><small>24 hourly samples · 18–49 ms</small></div><div class="tablewrap"><table><tr><th>Service</th><th>State</th><th>30-day uptime history</th></tr>' +
    services
      .map(
        (n, i) =>
          "<tr><td>" +
          icon(
            [
              "shield",
              "compiler",
              "runtime",
              "artifacts",
              "modules",
              "vault",
              "guardian",
              "vault",
            ][i],
          ) +
          " " +
          n +
          "</td><td>" +
          badge(s.maintenance ? "Maintenance" : "Operational") +
          "</td><td>" +
          (i === 2 ? "99.7% · one incident" : "100% · uninterrupted") +
          "</td></tr>",
      )
      .join("") +
    "</table></div><h3>Incident history</h3><p>Fixture day 12 · Build API latency · Resolved.</p><h3>Maintenance notices</h3><p>" +
    (s.maintenance
      ? "A local maintenance notice is active."
      : "No scheduled maintenance.") +
    "</p>"
  );
}
export function auth(reason) {
  return (
    '<section class="auth panel">' +
    heading(
      "LOCAL DEMO AUTHENTICATION",
      "Enter your workspace.",
      "Choose a demonstration account. Both accounts use this browser’s local data.",
    ) +
    (reason ? '<p class="alert">' + esc(reason) + "</p>" : "") +
    btn("Continue with Discord · mock", "login", "secondary", "discord") +
    "<hr>" +
    btn("Open demo user →", "login", "primary", "user") +
    btn("Open demo administrator →", "login", "secondary", "admin") +
    "<p>" +
    link("Terms", "terms") +
    " · " +
    link("Privacy", "privacy") +
    "</p></section>"
  );
}
