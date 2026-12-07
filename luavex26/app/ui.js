export const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
export const date = (v) =>
  new Date(v).toLocaleString("en-GB", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export const slug = (v) => v.toLowerCase().replaceAll(" ", "-");
export const icon = (name, size = 18) =>
  '<svg class="lv-icon" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="./assets/icons.svg#' +
  name +
  '"></use></svg>';
const railIcons = {
  Overview: "overview", Dashboard: "overview", Storage: "storage", History: "history",
  Modules: "modules", "Sample Generator": "samples", "Credit History": "wallet",
  Obfuscator: "obfuscator",
  "My Scripts": "scripts",
  "Hosted Artifacts": "artifacts",
  "Build History": "history",
  Credits: "credits",
  Plans: "plans",
  Documentation: "docs",
  Settings: "settings",
  Support: "support",
  Users: "users",
  Builds: "compiler",
  Samples: "scripts",
  "Protection Profiles": "shield",
  "Runtime Modules": "modules",
  Revenue: "credits",
  Announcements: "announce",
  "System Health": "health",
  "Audit Logs": "history",
};
export const link = (name, path, c = "") =>
  '<a class="' +
  c +
  '" href="#/' +
  path +
  '">' +
  (/^(admin|studio)\//.test(path) && railIcons[name]
    ? icon(railIcons[name])
    : "") +
  esc(name) +
  "</a>";
const buttonIcons={
 "logout":"sign-out","menu":"menu","close":"close","build":"obfuscator","refresh":"update","output-copy":"copy",
 "output-download":"download","source-copy":"copy","source-download":"download","new-script":"scripts",
 "buy-storage":"purchase","revoke":"disable","saved-copy":"copy","saved-download":"download",
 "saved-manifest":"download","viewer-copy":"copy","viewer-download":"download","viewer-edit":"rename",
 "inspect":"search","user-details":"users","bootstrap":"download","script-history":"history"
};
export const btn = (name, act, c = "", v = "") =>
  '<button type="button" class="' +
  c +
  '" data-do="' +
  act +
  '" data-value="' +
  esc(v) +
  '">' +
  (act === "profile-info"
    ? icon(v.toLowerCase())
    : act === "stage"
      ? icon(
          ["scripts", "compiler", "shield", "runtime", "artifacts"][Number(v)],
        )
      : buttonIcons[act] ? icon(buttonIcons[act]) : "") +
  esc(name) +
  "</button>";
export const opts = (a, v) =>
  a
    .map(
      (x) =>
        "<option " + (x === v ? "selected" : "") + ">" + esc(x) + "</option>",
    )
    .join("");
export const select = (name, a, v, attr = "") =>
  "<label>" + name + "<select " + attr + ">" + opts(a, v) + "</select></label>";
export const input = (name, value, attr = "") =>
  "<label>" + name + '<input value="' + esc(value) + '" ' + attr + "></label>";
export const badge = (v) => '<span class="badge">' + esc(v) + "</span>";
export const heading = (over, title, description = "") =>
  '<header class="heading"><small>' +
  esc(over) +
  "</small><h1>" +
  esc(title) +
  "</h1><p>" +
  esc(description) +
  "</p></header>";
export const logo =
  '<a class="brand" href="#/"><img src="./assets/mark.svg" alt="">Lua<span>Vex</span></a>';
export function notice(t, kind = "info") {
  let el = document.querySelector("#toast");
  const d = document.querySelector("#modal");
  (d.open ? d : document.body).append(el);
  el.dataset.kind = kind;
  el.textContent = t;
  el.classList.add("visible");
  clearTimeout(notice.timer);
  notice.timer = setTimeout(() => el.classList.remove("visible"), 3200);
}
export function modal(title, body) {
  const d = document.querySelector("#modal");
  const toast = document.querySelector("#toast");
  if (toast) document.body.append(toast);
  d.innerHTML =
    '<div class="dialoghead"><h2>' +
    esc(title) +
    "</h2>" +
    btn("×", "close", "icon") +
    "</div>" +
    body;
  d.setAttribute("aria-label", title);
  if (!d.open) d.showModal();
}
export function download(name, content) {
  const u = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  notice("Download started");
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
export const pre = (s) =>
  "<pre><code>" +
  esc(s).replace(
    /\b(local|function|return|end|true|false|number)\b/g,
    "<em>$1</em>",
  ) +
  "</code></pre>";
export function metrics(items) {
  return (
    '<div class="metrics">' +
    items
      .map(
        ([k, v]) =>
          "<article><small>" +
          esc(k) +
          "</small><strong>" +
          esc(v) +
          "</strong></article>",
      )
      .join("") +
    "</div>"
  );
}
export function kv(o) {
  return (
    "<dl>" +
    Object.entries(o)
      .map(([k, v]) => "<dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd>")
      .join("") +
    "</dl>"
  );
}
