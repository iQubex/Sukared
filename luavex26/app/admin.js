import { profiles, sample, stages } from "./service.js";
import { icon, btn, esc, heading, input, select, kv, date, pre } from "./ui.js";
import { records, feed, tick, revenue } from "./studio.js";
export function moduleForm(m) {
  return (
    '<form id="moduleform" class="stack"><label class="upload">' +
    icon("modules") +
    'Drop a .lua or .luau module here, or choose a file<input type="file" id="modulefile" accept=".lua,.luau" required></label>' +
    input(
      "Module name",
      m?.name || "",
      'id="modname" required maxlength="80"',
    ) +
    input("Description", m?.description || "", 'id="moddesc" maxlength="240"') +
    input(
      "Version",
      "",
      'placeholder="1.0.0" id="modversion" required maxlength="30"',
    ) +
    input(
      "Compatibility",
      m?.compat || "Luau / V4",
      'id="compat" required maxlength="100"',
    ) +
    select(
      "Profile assignment",
      ["All", ...Object.keys(profiles)],
      m?.profile,
      'id="modprofile"',
    ) +
    input(
      "Priority",
      m?.priority ?? 10,
      'type="number" min="0" max="999" required id="priority"',
    ) +
    '<input type="hidden" id="existing" value="' +
    esc(m?.id || "") +
    '"><button class="primary">Save draft</button></form>'
  );
}
export function moduleDetails(m) {
  let next = {
    Draft: ["Pending Validation"],
    "Pending Validation": ["Approved"],
    Approved: ["Active", "Archived"],
    Active: ["Disabled"],
    Disabled: ["Active", "Archived"],
    Archived: [],
  }[m.stage];
  return (
    kv({
      Description: m.description,
      Version: m.version,
      Bytes: m.size,
      "SHA-256": m.hash,
      Compatibility: m.compat,
      Validation: ["Draft", "Pending Validation"].includes(m.stage)
        ? "Pending"
        : "Metadata checked",
      Approval: ["Draft", "Pending Validation"].includes(m.stage)
        ? "Pending"
        : "Approved",
      Lifecycle: m.stage,
      Activation: m.profile === "All" ? "Global" : m.profile,
      Priority: m.priority,
    }) +
    "<details><summary>Admin source preview</summary>" +
    pre(m.source) +
    '</details><div class="actions">' +
    next
      .map((x) =>
        btn(
          x === "Active" ? "Enable globally / for profile" : x,
          "transition",
          "secondary",
          x,
        ),
      )
      .join("") +
    btn("Upload version", "module-version") +
    btn("Delete", "module-delete", "danger") +
    "</div><h3>Version history</h3>" +
    m.history
      .map(
        (h, i) =>
          "<p>" +
          esc(h.version) +
          " · " +
          date(h.at) +
          " " +
          btn("Restore as draft", "rollback", "", String(i)) +
          "</p>",
      )
      .join("") +
    "<h3>Audit history</h3>" +
    feed(m.events)
  );
}
export function adminExtra(k, s, u) {
  if (k === "runtime-modules")
    return (
      heading(
        "ADMIN / RUNTIME",
        "Runtime modules",
        "Uploaded source is stored as inert text. Only approved, active metadata enters the preview pipeline.",
      ) +
      btn("Upload module", "new-module", "primary") +
      '<div class="panel"><small>MOCK PIPELINE</small><div class="moduleflow">' +
      [
        ["custom", "Profile selection"],
        ["modules", "Active module metadata"],
        ["runtime", "Runtime configuration"],
        ["artifacts", "Preview"],
      ]
        .map(([i, t]) => "<span>" + icon(i) + t + "</span>")
        .join("") +
      "</div></div>" +
      records(k, s, u, true)
    );
  if (k === "samples")
    return (
      heading(
        "ADMIN / FIXTURES",
        "Sample generation",
        "Generate local sample records using the current admin credit balance.",
      ) +
      '<form id="samplesform" class="panel stack"><label>Source input<textarea id="samplesource" required>' +
      esc(sample) +
      '</textarea></label><div class="formgrid">' +
      select(
        "Profile",
        Object.keys(profiles),
        "Balanced",
        'id="sampleprofile"',
      ) +
      select(
        "Output mode",
        ["Standalone", "Hosted"],
        "Standalone",
        'id="samplemode"',
      ) +
      input(
        "Quantity",
        1,
        'required type="number" min="1" max="20" id="quantity"',
      ) +
      input(
        "Expiration (days)",
        7,
        'required type="number" min="1" max="90" id="expiry"',
      ) +
      '</div><button class="primary">Generate samples</button></form>' +
      records(k, s, u, true)
    );
  if (k === "audit-logs")
    return heading("ADMIN / EVENTS", "Audit logs") + feed(s.audit);
  if (k === "revenue")
    return (
      heading(
        "ADMIN / DEMO ECONOMY",
        "Revenue",
        "Only simulated credit purchases contribute to this total.",
      ) +
      '<div class="panel"><small>SIMULATED GROSS REVENUE</small><h2>' +
      revenue(s) +
      "</h2></div>" +
      feed(s.transactions.filter((t) => t.label === "Simulated $5 top-up"))
    );
  if (k === "announcements")
    return (
      heading("ADMIN / COMMUNICATION", "Announcements") +
      '<form class="panel stack" id="announce"><label>Workspace announcement<textarea id="message" required maxlength="600"></textarea></label><button class="primary">Publish locally</button></form>' +
      feed(s.announcements)
    );
  if (k === "protection-profiles")
    return (
      heading(
        "ADMIN / CONFIGURATION",
        "Protection profiles",
        "Choose the default runtime family used when selecting each preset.",
      ) +
      Object.entries(profiles)
        .map(
          ([n, d]) =>
            '<div class="panel"><h3>' +
            n +
            "</h3><p>" +
            d +
            "</p>" +
            select(
              "Default family",
              ["Rows", "Tape"],
              s.presets[n] || (n === "Phantom" ? "Tape" : "Rows"),
              'data-preset="' + n + '"',
            ) +
            "</div>",
        )
        .join("")
    );
}
