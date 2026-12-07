import { appearance } from "./appearance.js";
import { sample, profiles, defaults } from "./service.js";
import {
  esc,
  btn,
  link,
  heading,
  input,
  select,
  date,
  badge,
  kv,
  metrics,
  pre,
  slug,
} from "./ui.js";
export const userNav = [
  "Overview",
  "Obfuscator",
  "My Scripts",
  "Hosted Artifacts",
  "Build History",
  "Credits",
  "Plans",
  "Documentation",
  "Settings",
  "Support",
];
export const adminNav = [
  "Overview",
  "Users",
  "Builds",
  "Hosted Artifacts",
  "Samples",
  "Protection Profiles",
  "Runtime Modules",
  "Credits",
  "Revenue",
  "Announcements",
  "System Health",
  "Audit Logs",
  "Settings",
];
export let edit = {
  source: sample,
  name: "orbit.luau",
  config: defaults("Balanced"),
  result: null,
  busy: false,
  log: "Ready for a local preview.",
  fold: false,
};
export function resetEditor() {
  Object.assign(edit, {
    source: sample,
    name: "orbit.luau",
    config: defaults("Balanced"),
    result: null,
    busy: false,
    stage: 0,
    log: "Ready for a local preview.",
    fold: false,
  });
}
export const tick = (label, value, attr, tip = "") =>
  '<label class="switch" title="' +
  esc(tip) +
  '"><span>' +
  label +
  '</span><input type="checkbox" ' +
  (value ? "checked" : "") +
  " " +
  attr +
  "></label>";
const steps = [
  "Source received",
  "Compiler processing",
  "Runtime configuration",
  "Artifact preparation",
  "Build completed",
];
export function track(stage, failed) {
  return (
    '<div class="build-track' +
    (failed ? " failed" : "") +
    '" aria-label="Simulated build pipeline">' +
    steps
      .map(
        (label, i) =>
          '<span class="' +
          (stage > i + 1 ? "done" : stage === i + 1 ? "done live" : "") +
          '">' +
          label +
          "</span>",
      )
      .join("") +
    "</div>"
  );
}
export function workspace(u, s) {
  let c = edit.config,
    p = u.prefs;
  return (
    heading(
      "DEVELOPER WORKSPACE",
      "Obfuscator",
      "Edit Luau source and generate a local preview artifact.",
    ) +
    '<div class="workhead"><span class="badge">MOCK BUILD</span>' +
    input("Filename", edit.name, 'id="filename" maxlength="80"') +
    btn(
      edit.busy ? "Building…" : "Build preview ▷",
      "build",
      "primary " +
        (edit.busy
          ? "loading"
          : edit.result
            ? "complete"
            : edit.log.includes("Failed ·")
              ? "error"
              : ""),
    ).replace(
      "<button ",
      edit.busy ? "<button disabled aria-busy=true " : "<button ",
    ) +
    "</div>" +
    track(edit.stage || 0, edit.log.includes("Failed ·")) +
    '<div class="workgrid"><div><div class="panel editorpanel" id="dropzone"><div class="bar">Source editor <code>LUAU</code></div><div class="toolbar"><label class="filebtn">Upload<input type="file" accept=".lua,.luau" id="sourcefile"></label>' +
    ["Copy", "Download", "Clear", "Fold"]
      .map((t) => btn(t, "source-" + t.toLowerCase(), "bare"))
      .join("") +
    '</div><div class="monacobox"><div id="monaco"></div></div><div class="instrumentfoot">Drop a .lua or .luau file <span>Ctrl + Enter to build</span></div></div><div class="panel"><div class="bar">Protected output preview <code>LOCAL</code></div>' +
    (edit.result
      ? pre(edit.result.output) +
        btn("Copy output", "copy-output", "secondary") +
        btn("Download output", "download-output", "secondary")
      : "<p>Your generated preview will appear here after a successful build.</p>") +
    '</div><div class="panel" role="status"><small>BUILD LOG</small><pre>' +
    esc(edit.log) +
    "</pre>" +
    (edit.busy ? "<progress></progress>" : "") +
    "</div>" +
    (edit.result
      ? '<div class="panel"><h3>Result summary</h3>' +
        kv(buildInfo(edit.result)) +
        "</div>"
      : "") +
    '</div><aside class="panel config"><small>CONFIGURATION</small><h3>Build settings</h3>' +
    select(
      "Protection profile",
      Object.keys(profiles),
      c.profile,
      'data-config="profile"',
    ) +
    select(
      "Output mode",
      ["Standalone", "Hosted"],
      c.mode,
      'data-config="mode"',
    ) +
    "<hr>" +
    select(
      "Runtime family",
      ["Rows", "Tape"],
      c.family,
      'data-config="family"',
    ) +
    select(
      "Transport decoder",
      ["Indexed", "Sequential"],
      c.decoder,
      'data-config="decoder"',
    ) +
    [
      ["Runtime Shield", "shield"],
      ["Runtime Integrity", "integrity"],
      ["Resource Protection", "resource"],
      ["Deferred Registers", "deferred"],
      ["Experimental options ⓘ", "experimental"],
    ]
      .map(([t, k]) =>
        tick(
          t,
          c[k],
          'data-config="' + k + '"',
          k === "experimental"
            ? "Preview experimental runtime metadata for evaluation."
            : "",
        ),
      )
      .join("") +
    "<hr><small>ACTIVE MODULES</small><p>" +
    esc(
      s.modules
        .filter(
          (m) => m.stage === "Active" && [c.profile, "All"].includes(m.profile),
        )
        .map((m) => m.name)
        .join(", ") || "No matching modules.",
    ) +
    "</p></aside></div>"
  );
}
export const buildInfo = (b) => ({
  "Build ID": b.id,
  Profile: b.profile,
  "Input bytes": b.input,
  "Output bytes": b.size,
  "Duration (ms)": Number(b.duration).toFixed(2),
  "Runtime family": b.family,
  Decoder: b.decoder,
  Status: b.status,
  "SHA-256": b.hash,
  Created: date(b.at),
  Modules: (b.modules || []).join(", ") || "None",
  Error: b.error || "None",
});
export const listState = { query: "", filter: "All", sort: "Newest", page: 1 };
export function inventory(title, rows, columns, filters = [], bulk = false) {
  let { query, filter, sort, page } = listState;
  let found = rows.filter(
    (r) =>
      r.search.toLowerCase().includes(query.toLowerCase()) &&
      (filter === "All" || r.tags.includes(filter)),
  );
  if (sort === "Oldest") found.reverse();
  if (sort === "Name A–Z")
    found.sort((a, b) => a.search.localeCompare(b.search));
  let pages = Math.max(1, Math.ceil(found.length / 6));
  page = listState.page = Math.min(page, pages);
  return (
    '<section class="inventory"><div class="listbar"><input aria-label="Search records" placeholder="Search records…" id="search" value="' +
    esc(query) +
    '">' +
    select("Filter", ["All", ...new Set(filters)], filter, 'id="filter"') +
    select("Sort", ["Newest", "Oldest", "Name A–Z"], sort, 'id="sort"') +
    (bulk ? btn("Revoke selected", "bulk", "secondary") : "") +
    '</div><div class="tablewrap"><table><thead><tr>' +
    (bulk ? "<th>Select</th>" : "") +
    columns.map((c) => "<th>" + esc(c) + "</th>").join("") +
    "</tr></thead><tbody>" +
    found
      .slice((page - 1) * 6, page * 6)
      .map(
        (r) =>
          "<tr>" +
          (bulk
            ? '<td><input type="checkbox" aria-label="Select ' +
              esc(r.id) +
              '" data-bulk="' +
              esc(r.id) +
              '"></td>'
            : "") +
          r.cells.map((c) => "<td>" + c + "</td>").join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table>" +
    (!found.length
      ? '<div class="empty"><h3>No matching ' +
        esc(title.toLowerCase()) +
        "</h3><p>New records appear here, or adjust your filters.</p></div>"
      : "") +
    '</div><div class="pager">' +
    btn("← Previous", "page", "", "-1") +
    "<span>Page " +
    page +
    " of " +
    pages +
    " · " +
    found.length +
    " records</span>" +
    btn("Next →", "page", "", "1") +
    "</div></section>"
  );
}
const row = (x, tags, cells, search) => ({
  id: x.id,
  tags,
  cells,
  search:
    search ||
    [x.name, x.id, x.profile, x.status, x.owner].filter(Boolean).join(" "),
});
export function records(kind, s, u, admin) {
  const own = (a) => a.filter((x) => admin || x.owner === u.id),
    pro = Object.keys(profiles);
  if (kind === "my-scripts")
    return inventory(
      "scripts",
      own(s.scripts).map((x) =>
        row(
          x,
          [x.profile, x.status],
          [
            esc(x.name),
            esc(x.profile),
            date(x.modified),
            x.count,
            badge(x.status),
            btn("Details", "script", "", "" + x.id),
          ],
        ),
      ),
      ["Name", "Profile", "Modified", "Builds", "Status", "Actions"],
      pro,
    );
  if (kind === "builds" || kind === "build-history")
    return inventory(
      "builds",
      own(s.builds).map((x) =>
        row(
          x,
          [x.profile, x.status],
          [
            esc(x.id),
            esc(x.owner),
            esc(x.profile),
            x.size + " B",
            x.duration.toFixed(2) + " ms",
            badge(x.status),
            esc(x.error || "—"),
            btn("Details", "build-info", "", x.id),
          ],
        ),
      ),
      [
        "Build ID",
        "Owner",
        "Profile",
        "Size",
        "Duration",
        "Status",
        "Error",
        "Actions",
      ],
      [...pro, "Success", "Failed"],
    );
  if (kind === "hosted-artifacts" || kind === "samples")
    return inventory(
      "artifacts",
      own(s.artifacts)
        .filter((x) =>
          kind === "samples"
            ? x.scope === "Sample"
            : x.mode === "Local reference",
        )
        .map((x) => {
          const status =
            x.status === "Active" && Date.parse(x.expires) <= Date.now()
              ? "Expired"
              : x.status;
          return row(
            x,
            [x.profile, status],
            [
              esc(x.name),
              esc(x.id),
              esc(x.profile),
              date(x.expires),
              badge(status),
              btn("Details", "artifact", "", x.id),
            ],
          );
        }),
      ["Name", "ID", "Profile", "Expiration", "Status", "Actions"],
      [...pro, "Active", "Revoked", "Expired"],
      true,
    );
  if (kind === "users")
    return inventory(
      "accounts",
      s.users.map((x) =>
        row(
          x,
          [x.status, x.role],
          [
            esc(x.name),
            esc(x.role),
            x.balance,
            badge(x.status),
            btn("Manage", "user", "", x.id),
          ],
        ),
      ),
      ["Account", "Role", "Credits", "Status", "Actions"],
      ["user", "admin", "Active", "Suspended"],
    );
  if (kind === "runtime-modules")
    return inventory(
      "modules",
      s.modules.map((x) =>
        row(
          x,
          [x.stage, x.profile],
          [
            esc(x.name),
            esc(x.version),
            esc(x.profile),
            x.priority,
            badge(x.stage),
            btn("Inspect", "module", "", x.id),
          ],
        ),
      ),
      ["Name", "Version", "Profile", "Priority", "Lifecycle", "Actions"],
      [
        "Draft",
        "Pending Validation",
        "Approved",
        "Active",
        "Disabled",
        "Archived",
      ],
    );
}
export function overview(s, u, admin) {
  let builds = s.builds.filter((x) => admin || x.owner === u.id),
    arts = s.artifacts.filter(
      (x) =>
        (admin || x.owner === u.id) &&
        x.status === "Active" &&
        Date.parse(x.expires) > Date.now(),
    ),
    ok = builds.filter((x) => x.status === "Success").length;
  return (
    heading(
      admin ? "ADMINISTRATION" : "STUDIO / OVERVIEW",
      admin ? "Administration" : "Workspace overview",
      admin
        ? "Manage the local demonstration environment."
        : "Welcome back, " + u.name + ".",
    ) +
    metrics(
      admin
        ? [
            ["Registered users", s.users.length],
            [
              "Active accounts",
              s.users.filter((x) => x.status === "Active").length,
            ],
            [
              "Builds today",
              builds.filter(
                (x) =>
                  x.at.slice(0, 10) === new Date().toISOString().slice(0, 10),
              ).length,
            ],
            [
              "Success rate",
              builds.length
                ? Math.round((ok / builds.length) * 100) + "%"
                : "—",
            ],
            ["Active artifacts", arts.length],
            [
              "Credits consumed",
              s.transactions.filter((t) => t.label.startsWith("Build ")).length,
            ],
            ["Simulated revenue", revenue(s)],
            ["System health", s.maintenance ? "Maintenance" : "Operational"],
          ]
        : [
            ["Available credits", u.balance],
            ["Total builds", builds.length],
            ["Successful builds", ok],
            ["Failed builds", builds.length - ok],
            ["Active artifacts", arts.length],
          ],
    ) +
    '<div class="twocol"><section class="panel"><small>BUILD TELEMETRY</small><h3>Profile usage</h3>' +
    Object.keys(profiles)
      .map(
        (p) =>
          '<div class="usage"><span>' +
          p +
          '</span><meter min="0" max="' +
          Math.max(1, builds.length) +
          '" value="' +
          builds.filter((b) => b.profile === p).length +
          '"></meter><code>' +
          builds.filter((b) => b.profile === p).length +
          "</code></div>",
      )
      .join("") +
    "<hr><p>Average mock build time · " +
    (ok
      ? (builds.reduce((a, b) => a + b.duration, 0) / ok).toFixed(2) + " ms"
      : "—") +
    '</p></section><section class="panel"><small>WORKSPACE FEED</small><h3>Recent activity</h3>' +
    feed(admin ? s.audit : s.transactions.filter((t) => t.owner === u.id)) +
    "</section></div><h2>Recent builds</h2>" +
    records("builds", { ...s, builds: builds.slice(0, 6) }, u, admin) +
    (s.announcements.length
      ? "<h2>Announcements</h2>" + feed(s.announcements)
      : "")
  );
}
export const feed = (a) =>
  a.length
    ? a
        .slice(0, 60)
        .map(
          (t) =>
            '<div class="feed"><span>' +
            esc(t.label) +
            "</span><small>" +
            esc(t.actor || "") +
            " " +
            date(t.at) +
            "</small></div>",
        )
        .join("")
    : "<p>No events recorded yet.</p>";
export const revenue = (s) =>
  "$" +
  s.transactions.filter((t) => t.label === "Simulated $5 top-up").length * 5;
export function credits(s, u, admin) {
  return (
    heading(
      "DEMO ECONOMY",
      "Credits",
      admin
        ? "Local ledger across all demo accounts."
        : "Each successful preview costs one demo credit.",
    ) +
    metrics([
      ["Current balance", u.balance],
      ["Pending rewards", 0],
      ["Cost per build", 1],
    ]) +
    '<div class="twocol"><section class="panel"><h3>Earn credits</h3><p>Claim 10 daily credits or redeem the demo code STUDIO26.</p>' +
    btn("Claim daily reward", "daily", "secondary") +
    input("Promotional code", "", 'id="promo"') +
    btn("Redeem code", "promo", "secondary") +
    '</section><section class="panel"><h3>Purchase credits</h3><p>Add 50 demo credits with a simulated $5 purchase.</p>' +
    btn("Simulate top-up", "purchase", "primary") +
    "<hr><small>REWARD PROVIDER</small><p>Advertising integration is offline. No reward requests are pending.</p></section></div><h2>Transaction history</h2>" +
    feed(
      s.transactions
        .filter((t) => admin || t.owner === u.id)
        .map((t) => ({
          ...t,
          label: (t.amount > 0 ? "+" : "") + t.amount + " · " + t.label,
          actor: t.owner,
        })),
    )
  );
}
export function settings(u) {
  let p = u.prefs;
  return (
    heading("PREFERENCES", "Settings", "Changes apply to this local account.") +
    appearance(p) +
    '<div class="formgrid"><section class="panel"><h3>Account</h3>' +
    input("Display name", u.name, 'id="accountname" maxlength="60"') +
    btn("Save name", "save-name", "secondary") +
    "<h3>Appearance</h3>" +
    select("Theme", ["Dark", "Light", "System"], p.theme, 'data-pref="theme"') +
    tick("Reduced motion", p.reduced, 'data-pref="reduced"') +
    '</section><section class="panel"><h3>Editor preferences</h3>' +
    select(
      "Font size",
      ["12", "14", "16", "18", "20"],
      String(p.size),
      'data-pref="size"',
    ) +
    select("Tab size", ["2", "4", "8"], String(p.tabs), 'data-pref="tabs"') +
    tick("Word wrap", p.wrap, 'data-pref="wrap"') +
    tick("Minimap", p.minimap, 'data-pref="minimap"') +
    "<h3>Notifications</h3>" +
    tick("Build notifications", p.notifications, 'data-pref="notifications"') +
    '</section><section class="panel"><h3>Sessions</h3><p>Local browser session · 8 hours</p>' +
    btn("Sign out", "logout", "secondary") +
    '</section><section class="panel"><h3>Privacy</h3><p>Your demo data is scoped to this browser and local server port.</p>' +
    link("Read privacy notes", "privacy") +
    "</section></div>"
  );
}
