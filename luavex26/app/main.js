import { track } from "./studio.js";
import { startScene, stopScene } from "./digital-background.js";
import { formatted } from "./appearance.js";
import { mount, dispose, fold } from "./editor.js";
import { createBuildClient } from "../generated/api/client.js";
import * as api from "./service.js";
import {
  esc,
  slug,
  btn,
  link,
  logo,
  notice,
  modal,
  pre,
  kv,
  date,
  input,
  select,
  download,
  heading,
} from "./ui.js";
import {
  nav,
  footer,
  landing,
  pricing,
  auth,
  docPage,
  status,
  stepText,
  docs,
} from "./public.js";
import {
  userNav,
  adminNav,
  edit,
  resetEditor,
  workspace,
  overview,
  credits,
  settings,
  records,
  buildInfo,
  listState,
  feed,
  tick,
} from "./studio.js";
import { adminExtra, moduleForm, moduleDetails } from "./admin.js";
const $ = (s) => document.querySelector(s),
  root = $("#app"),
  dlg = $("#modal");
let s = api.load(),
  u,
  admin = false,
  k = "",
  year = false,
  pending = "",
  reason = "",
  dest = "",
  focusId = "",
  confirmAction,
  previewTimer,
  logging = false;
const client = createBuildClient(api.prepareBuild);
const persist = () => api.save(s),
  go = (p) => {
    location.hash = "#/" + p;
  },
  pause = (ms) => new Promise((r) => setTimeout(r, ms));
function requireAdmin() {
  if (!admin || u?.role !== "admin")
    throw Error("Administrator session required.");
}
function owner(a, id) {
  const item = a.find((x) => x.id === id && (admin || x.owner === u.id));
  if (!item) throw Error("Record unavailable.");
  return item;
}
function fresh() {
  s = api.load();
  u = api.session(s);
  if (/^(studio|admin)$/.test(route()[0]) && !u) {
    reason = "Session expired or account unavailable. Sign in again.";
    go("signin");
    throw Error(reason);
  }
  if (route()[0] === "admin" && u?.role !== "admin")
    throw Error("Administrator session required.");
}
function route() {
  return location.hash.replace(/^#\/?/, "").split("/");
}
function preset(p) {
  return {
    ...api.defaults(p),
    ...(s.presets[p] ? { family: s.presets[p] } : {}),
  };
}
function theme() {
  let p = u?.prefs;
  document.documentElement.dataset.theme =
    p?.theme === "Light" ||
    (p?.theme === "System" &&
      matchMedia("(prefers-color-scheme: light)").matches)
      ? "light"
      : "dark";
  document.documentElement.classList.toggle("reduce", !!p?.reduced);
}
function change(label) {
  api.audit(s, u, label);
  persist();
  dlg.close();
  render();
  notice(label);
}
function confirm(title, message, fn) {
  confirmAction = fn;
  modal(
    title,
    "<p>" +
      esc(message) +
      '</p><div class="actions">' +
      btn("Cancel", "close", "secondary") +
      btn("Confirm", "confirm", "primary") +
      "</div>",
  );
}
function render() {
  stopScene();
  dispose();
  s = api.load();
  u = api.session(s);
  theme();
  let [area, page = "overview"] = route();
  k = page;
  admin = area === "admin";
  const priv = admin || area === "studio";
  if (priv && !u) {
    dest = route().join("/");
    reason = sessionStorage.getItem("lvx-session")
      ? "Your local session expired. Choose an account to continue."
      : "";
    go("signin");
    return;
  }
  if (admin && u.role !== "admin") {
    go("studio/overview");
    return;
  }
  let content;
  if (priv) {
    const items = admin ? adminNav : userNav;
    if (!items.map(slug).includes(k)) {
      go(area + "/overview");
      return;
    }
    if (k === "overview") content = overview(s, u, admin);
    else if (k === "obfuscator") content = workspace(u, s);
    else if (k === "settings") content = settings(u);
    else if (k === "plans") content = pricing(year);
    else if (k === "credits") content = credits(s, u, admin);
    else if (k === "documentation") content = docPage("");
    else if (k === "support")
      content =
        heading(
          "HELP CENTER",
          "Support",
          "Browse local documentation or copy a diagnostic summary for your own records.",
        ) +
        link("Read documentation", "docs", "secondary") +
        btn("Copy diagnostics", "diagnostic", "secondary");
    else if (k === "system-health")
      content =
        status(s) +
        tick("Maintenance notice", s.maintenance, 'id="maintenance"');
    else
      content =
        (admin && adminExtra(k, s, u)) ||
        heading(
          admin ? "ADMINISTRATION" : "WORKSPACE",
          items.find((x) => slug(x) === k),
        ) + records(k, s, u, admin);
    root.innerHTML =
      '<div class="shell"><aside class="rail">' +
      logo +
      "<small>" +
      (admin ? "ADMINISTRATION" : "DEVELOPER STUDIO") +
      "</small><nav>" +
      items
        .map((n) =>
          link(n, area + "/" + slug(n), slug(n) === k ? "current" : ""),
        )
        .join("") +
      '</nav><div class="railfoot">' +
      (u.role === "admin"
        ? link(
            admin ? "User workspace" : "Administration",
            (admin ? "studio" : "admin") + "/overview",
          )
        : "") +
      btn("Switch account", "switch", "bare") +
      btn("Sign out", "logout", "bare") +
      '</div></aside><div class="shellmain"><div class="shelltop">' +
      btn("☰", "menu", "mobile icon") +
      "<span>LuaVex <b>/</b> " +
      (admin ? "Administration" : "Developer studio") +
      '</span><code>● LOCAL</code></div><main id="main" tabindex="-1" class="inside">' +
      content +
      "</main></div></div>";
  } else {
    if (!area || area === "features") content = landing();
    else if (area === "pricing") content = pricing(year);
    else if (area === "docs") content = docPage(page);
    else if (area === "status") content = status(s);
    else if (area === "signin") content = auth(reason);
    else if (["terms", "privacy"].includes(area))
      content = heading(
        "LOCAL PROTOTYPE",
        area === "terms" ? "Terms of use" : "Privacy notes",
        area === "terms"
          ? "This local demonstration provides preview artifacts and simulated services. Use your own test material."
          : "Scripts, modules, preferences and credits are saved in this browser. Clearing site data removes them. Demo roles provide interface separation only.",
      );
    else content = heading("404", "Page unavailable") + link("Return home", "");
    root.innerHTML =
      nav() +
      '<main id="main" tabindex="-1" class="public ' +
      (!area || area === "features" ? "home" : "inner") +
      '">' +
      content +
      "</main>" +
      footer();
  }
  document.documentElement.classList.toggle(
    "ambient-off",
    u?.prefs?.animated === false ||
      Number(u?.prefs?.intensity) === 0 ||
      u?.prefs?.quality === "Static",
  );
  startScene(root.querySelector("canvas[data-scene]"), u?.prefs);
  document.title =
    (priv ? k.replaceAll("-", " ") : area || "Protection studio") +
    " · LuaVex 2.6";
  if ($("#monaco"))
    mount(
      $("#monaco"),
      edit,
      u.prefs,
      () => action("build").catch(fail),
      () => download(edit.name, edit.source),
    ).catch(fail);
  if (area === "features")
    requestAnimationFrame(() => $("#features")?.scrollIntoView());
}
async function fileText(file) {
  if (!file || !/\.lua(u)?$/i.test(file.name) || file.size > 131072)
    throw Error("Choose a .lua or .luau file up to 128 KiB.");
  return file.text();
}
async function loadSource(f) {
  const src = await fileText(f);
  edit.name = f.name;
  edit.source = src;
  edit.fold = false;
  render();
  notice("Source loaded");
}
async function build() {
  if (edit.busy) return;
  edit.busy = true;
  edit.result = null;
  const source = edit.source,
    config = { ...edit.config },
    name = edit.name.trim() || "untitled.luau",
    uid = u.id;
  try {
    edit.stage = 1;
    edit.log = "01  Reading source…";
    render();
    await pause(160);
    edit.log += "\n02  Preparing simulated output…";
    const advance = (n) => {
      edit.stage = n;
      const t = $(".build-track");
      if (t) t.outerHTML = track(n, false);
    };
    advance(2);
    await pause(150);
    advance(3);
    const b = await client.prepare(source, config);
    advance(4);
    await pause(160);
    fresh();
    if (u.id !== uid) throw Error("Account changed.");
    api.commitBuild(s, u, b, source, name);
    persist();
    edit.result = b;
    edit.stage = 5;
    edit.log += "\n03  Preview committed · " + b.id;
    if (u.prefs.notifications) notice("Build complete", "success");
  } catch (e) {
    if (u?.id === uid) {
      s = api.load();
      s.builds.unshift({
        ...config,
        owner: uid,
        id: api.id("lvx"),
        at: api.now(),
        size: 0,
        input: api.utf(source),
        duration: 0,
        status: "Failed",
        error:
          !source.trim() || api.utf(source) > 131072
            ? "DEMO-INPUT"
            : "DEMO-BUILD",
      });
      persist();
    }
    edit.log += "\nFailed · " + e.message;
    notice(e.message, "error");
  } finally {
    edit.busy = false;
    render();
  }
}
const copy = async (t) => {
  await navigator.clipboard.writeText(t);
  notice("Copied to clipboard");
};
function showModule(id) {
  requireAdmin();
  focusId = id;
  modal("Module details", moduleDetails(s.modules.find((m) => m.id === id)));
}
function userDialog(id) {
  requireAdmin();
  const x = s.users.find((a) => a.id === id);
  focusId = id;
  modal(
    x.name,
    kv({ ID: x.id, Plan: x.plan, Balance: x.balance, Status: x.status }) +
      select("Role", ["user", "admin"], x.role, 'id="userrole"') +
      select(
        "Account status",
        ["Active", "Suspended"],
        x.status,
        'id="userstatus"',
      ) +
      input("Credit adjustment", 0, 'type="number" id="adjust"') +
      btn("Review changes", "user-save", "primary") +
      "<h3>Administrative history</h3>" +
      feed(s.audit.filter((a) => a.label.includes(x.id))),
  );
}
function revoke(ids) {
  const valid = ids
    .map((id) => owner(s.artifacts, id))
    .filter((x) => x.status === "Active");
  if (!valid.length) throw Error("Select an active artifact.");
  confirm(
    "Revoke artifacts?",
    valid.length + " selected local reference(s) will stop serving previews.",
    () => {
      valid.forEach((x) => {
        let a = owner(s.artifacts, x.id);
        a.status = "Revoked";
        a.history.push("Revoked · " + api.now());
      });
      change("Revoked " + valid.length + " artifact(s)");
    },
  );
}
async function action(a, v, el) {
  if (a === "close") {
    dlg.close();
    return;
  }
  if (a === "menu") {
    root.classList.toggle("menuopen");
    return;
  }
  fresh();
  if (a === "confirm") {
    const fn = confirmAction;
    confirmAction = null;
    dlg.close();
    if (fn) await fn();
    return;
  }
  if (a === "stage" || a === "profile-info") {
    el.parentElement
      .querySelectorAll("button")
      .forEach((b) => b.classList.toggle("selected", b === el));
    if (a === "stage") $("#stagecopy").textContent = stepText[Number(v)];
    else {
      $("#pname").textContent = v;
      $("#pdesc").textContent = api.profiles[v];
    }
    return;
  }
  if (a === "preview") {
    clearTimeout(previewTimer);
    $("#demofile").textContent = "preview.luau";
    $("#democode").innerHTML = pre(
      "-- Simulated protected output\nreturn {\n    preview = true\n}",
    );
    if (
      !u?.prefs?.reduced &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      $("#democode").animate([{ opacity: 0.1 }, { opacity: 1 }], {
        duration: 220,
      });
    previewTimer = setTimeout(() => {
      if ($("#demofile")) {
        $("#demofile").textContent = "orbit.luau";
        $("#democode").innerHTML = pre(
          "local orbit = {}\nfunction orbit.position(t: number)\n    return math.cos(t) * 24\nend",
        );
      }
    }, 3200);
    return;
  }
  if (a === "discord") {
    modal(
      "Discord community",
      "<p>The community link is unconfigured in this local prototype.</p>" +
        link("Try mock Discord sign-in", "signin", "secondary"),
    );
    return;
  }
  if (a === "login") {
    if (logging) return;
    logging = true;
    el.textContent = "Opening workspace…";
    try {
      await pause(220);
      const acct = s.users.find((x) => x.id === (v === "discord" ? "user" : v));
      if (!acct || acct.status !== "Active") {
        reason = "This demo account is suspended.";
        render();
        return;
      }
      sessionStorage.setItem(
        "lvx-session",
        JSON.stringify({ id: acct.id, until: Date.now() + 8 * 3600000 }),
      );
      reason = "";
      resetEditor();
      let target =
        dest || (acct.role === "admin" ? "admin" : "studio") + "/overview";
      dest = "";
      go(target);
    } finally {
      logging = false;
    }
    return;
  }
  if (a === "logout" || a === "switch") {
    sessionStorage.removeItem("lvx-session");
    resetEditor();
    reason = "";
    dest = "";
    go("signin");
    return;
  }
  if (a === "billing") {
    year = v === "year";
    render();
    return;
  }
  if (a === "plan") {
    if (!u) {
      dest = "studio/plans";
      go("signin");
      return;
    }
    confirm(
      "Select " + v + "?",
      "Update this account’s simulated plan. Credits are managed separately.",
      () => {
        u.plan = v;
        change("Selected " + v + " plan");
      },
    );
    return;
  }
  if (a === "docsection") {
    $("#docsection").scrollIntoView();
    return;
  }
  if (a === "copydoc") {
    await copy(
      v === "API Overview"
        ? "-- Proposed client flow\n-- prepareBuild(source, config)"
        : api.sample,
    );
    return;
  }
  if (!u) throw Error("Sign in to continue.");
  if (a === "build") {
    await build();
    return;
  }
  if (a === "source-copy") {
    await copy(edit.source);
    return;
  }
  if (a === "source-download") {
    download(edit.name, edit.source);
    return;
  }
  if (a === "source-clear") {
    confirm("Clear source?", "Clear the current editor buffer.", () => {
      edit.source = "";
      render();
    });
    return;
  }
  if (a === "source-fold") {
    edit.fold = !edit.fold;
    await fold(edit.fold);
    return;
  }
  if (a === "copy-output") {
    await copy(edit.result.output);
    return;
  }
  if (a === "download-output") {
    download("preview.luau", edit.result.output);
    return;
  }
  if (a === "page") {
    listState.page = Math.max(1, listState.page + Number(v));
    render();
    return;
  }
  if (a === "build-info") {
    modal("Build details", kv(buildInfo(owner(s.builds, v))));
    return;
  }
  if (a === "script") {
    let x = owner(s.scripts, v);
    focusId = v;
    modal(
      x.name,
      kv({
        "Script ID": v,
        Created: date(x.created),
        Modified: date(x.modified),
        Profile: x.profile,
        Builds: x.count,
        Status: x.status,
      }) +
        input("Script name", x.name, 'id="rename" maxlength="80"') +
        '<div class="actions">' +
        btn("Rename", "rename") +
        btn("Open editor", "script-open") +
        btn("Download", "script-download") +
        btn("Delete", "script-delete", "danger") +
        "</div>",
    );
    return;
  }
  if (
    ["rename", "script-open", "script-download", "script-delete"].includes(a)
  ) {
    let x = owner(s.scripts, focusId);
    if (a === "rename") {
      let n = $("#rename").value.trim();
      if (
        !n ||
        s.scripts.some((y) => y.owner === u.id && y.id !== x.id && y.name === n)
      )
        throw Error("Choose a unique script name.");
      x.name = n;
      change("Script renamed");
    } else if (a === "script-open") {
      edit.source = x.source;
      edit.name = x.name;
      edit.config = preset(x.profile);
      edit.result = null;
      dlg.close();
      go("studio/obfuscator");
    } else if (a === "script-download") download(x.name, x.source);
    else
      confirm("Delete script?", x.name, () => {
        s.scripts = s.scripts.filter((y) => y.id !== x.id);
        change("Script deleted");
      });
    return;
  }
  if (a === "artifact") {
    const x = owner(s.artifacts, v);
    focusId = v;
    modal(
      x.name,
      kv({
        "Artifact ID": v,
        "Build ID": x.build,
        Profile: x.profile,
        Created: date(x.created),
        Expiration: date(x.expires),
        Status:
          x.status === "Active" && Date.parse(x.expires) <= Date.now()
            ? "Expired"
            : x.status,
        Scope: x.scope,
        "Access mode": x.mode,
        Bytes: x.size,
      }) +
        "<h3>Delivery history</h3>" +
        x.history.map((h) => "<p>" + esc(h) + "</p>").join("") +
        '<div class="actions">' +
        btn("Copy reference", "reference") +
        btn("Download", "deliver") +
        btn("Revoke", "revoke", "danger") +
        "</div>",
    );
    return;
  }
  if (a === "reference") {
    await copy("lvx-local://" + owner(s.artifacts, focusId).id);
    return;
  }
  if (a === "deliver") {
    const x = owner(s.artifacts, focusId);
    if (x.status !== "Active" || Date.parse(x.expires) <= Date.now())
      throw Error("Reference unavailable.");
    download(x.id + ".luau", x.output);
    x.history.push("Local download · " + api.now());
    persist();
    await action("artifact", x.id);
    return;
  }
  if (a === "revoke" || a === "bulk") {
    revoke(
      a === "bulk"
        ? [...document.querySelectorAll("[data-bulk]:checked")].map(
            (e) => e.dataset.bulk,
          )
        : [focusId],
    );
    return;
  }
  if (a === "daily" || a === "promo") {
    const key =
      u.id + "/" + (a === "daily" ? api.now().slice(0, 10) : "STUDIO26");
    if (a === "promo" && $("#promo").value.trim().toUpperCase() !== "STUDIO26")
      throw Error("Invalid promotional code.");
    if (s.claims[key]) throw Error("Already claimed.");
    s.claims[key] = true;
    api.transact(
      s,
      u,
      a === "daily" ? 10 : 26,
      a === "daily" ? "Daily reward" : "Promotional reward",
    );
    change("Reward claimed");
    return;
  }
  if (a === "purchase") {
    confirm(
      "Simulate a $5 purchase?",
      "Add 50 credits to your local balance.",
      () => {
        api.transact(s, u, 50, "Simulated $5 top-up");
        change("Demo credits added");
      },
    );
    return;
  }
  if (a === "save-name") {
    let n = $("#accountname").value.trim();
    if (!n) throw Error("Enter a display name.");
    u.name = n;
    change("Account updated");
    return;
  }
  if (a === "diagnostic") {
    await copy("LuaVex 2.6 | Local demo | " + u.id + " | " + api.now());
    return;
  }
  requireAdmin();
  if (a === "new-module" || a === "module-version") {
    modal(
      "Upload module draft",
      moduleForm(
        a === "module-version" ? s.modules.find((m) => m.id === focusId) : null,
      ),
    );
    return;
  }
  if (a === "module") {
    showModule(v);
    return;
  }
  if (a === "user") {
    userDialog(v);
    return;
  }
  if (a === "user-save") {
    let id = focusId,
      role = $("#userrole").value,
      status = $("#userstatus").value,
      delta = Number($("#adjust").value);
    if (!Number.isSafeInteger(delta))
      throw Error("Enter a whole credit amount.");
    if (id === u.id && (role !== "admin" || status !== "Active"))
      throw Error("Keep your current administrator active.");
    confirm(
      "Apply account changes?",
      id + " · " + role + " · " + status + " · credit adjustment " + delta,
      () => {
        const x = s.users.find((y) => y.id === id);
        if (delta) api.transact(s, x, delta, "Admin adjustment");
        Object.assign(x, { role, status });
        change("Updated account " + id);
      },
    );
    return;
  }
  const m = s.modules.find((x) => x.id === focusId);
  if (!m) throw Error("Module unavailable.");
  if (a === "transition") {
    const allowed = {
      Draft: ["Pending Validation"],
      "Pending Validation": ["Approved"],
      Approved: ["Active", "Archived"],
      Active: ["Disabled"],
      Disabled: ["Active", "Archived"],
      Archived: [],
    };
    if (!allowed[m.stage].includes(v)) throw Error("Invalid transition.");
    m.stage = v;
    m.events.unshift({ at: api.now(), label: v });
    change(m.name + " · " + v);
    return;
  }
  if (a === "module-delete") {
    confirm("Delete module?", m.name, () => {
      s.modules = s.modules.filter((x) => x.id !== m.id);
      change("Deleted module " + m.name);
    });
    return;
  }
  if (a === "rollback") {
    const h = m.history[Number(v)];
    confirm("Restore version as draft?", h.version, () => {
      const live = s.modules.find((x) => x.id === m.id);
      live.history.unshift(snapshot(live));
      Object.assign(live, h, { stage: "Draft" });
      live.events.unshift({ at: api.now(), label: "Restored " + h.version });
      change("Restored module draft");
    });
    return;
  }
}
function snapshot(m) {
  let { history, events, ...fields } = m;
  return { ...fields, at: api.now() };
}
async function form(e) {
  fresh();
  requireAdmin();
  const id = e.target.id;
  if (id === "announce") {
    let msg = $("#message").value.trim();
    if (!msg) throw Error("Enter an announcement.");
    s.announcements.unshift({ label: msg, at: api.now(), actor: u.name });
    change("Announcement published");
    return;
  }
  if (id === "moduleform") {
    let file = $("#modulefile").files[0],
      source = await fileText(file);
    if (!source.trim()) throw Error("Module is empty.");
    let v = {
      name: $("#modname").value.trim(),
      description: $("#moddesc").value.trim(),
      version: $("#modversion").value.trim(),
      compat: $("#compat").value.trim(),
      priority: Number($("#priority").value),
      profile: $("#modprofile").value,
      source,
      stage: "Draft",
      hash: await api.sha(source),
      size: api.utf(source),
    };
    if (!v.name || !v.version || !v.compat)
      throw Error("Complete required metadata.");
    let existing = $("#existing").value;
    fresh();
    requireAdmin();
    let m = s.modules.find((x) => x.id === existing);
    if (m) {
      if (m.version === v.version) throw Error("Choose a new version.");
      m.history.unshift(snapshot(m));
      Object.assign(m, v);
    } else {
      m = { ...v, id: api.id("mod"), history: [], events: [] };
      s.modules.unshift(m);
    }
    m.events.unshift({ at: api.now(), label: "Draft uploaded · " + m.version });
    change("Saved module " + v.name);
    return;
  }
  if (id === "samplesform") {
    let source = $("#samplesource").value,
      c = preset($("#sampleprofile").value),
      n = Number($("#quantity").value),
      days = Number($("#expiry").value);
    c.mode = $("#samplemode").value;
    const bs = [];
    for (let i = 0; i < n; i++) bs.push(await client.prepare(source, c));
    fresh();
    requireAdmin();
    for (let i = 0; i < bs.length; i++)
      api.commitBuild(
        s,
        u,
        bs[i],
        source,
        "sample-" + bs[i].id + ".luau",
        days,
        true,
      );
    change("Generated " + n + " samples");
  }
}
function fail(e) {
  notice(e.message || "Operation failed", "error");
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-do]");
  if (el) action(el.dataset.do, el.dataset.value, el).catch(fail);
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  form(e).catch(fail);
});
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.dataset.motion && el.type === "range") {
    applyMotion(el);
    return;
  }
  if (el.id === "filename") edit.name = el.value;
  if (el.id === "search") {
    listState.query = el.value;
    listState.page = 1;
    render();
    $("#search").focus();
    $("#search").setSelectionRange(el.value.length, el.value.length);
  }
  if (el.id === "docsearch")
    document
      .querySelectorAll("#doclinks a")
      .forEach(
        (a) =>
          (a.hidden = !a.textContent
            .toLowerCase()
            .includes(el.value.toLowerCase())),
      );
});
function applyMotion(el) {
  fresh();
  if (!u) return;
  const key = el.dataset.motion,
    value =
      el.type === "checkbox"
        ? el.checked
        : el.type === "range"
          ? Number(el.value)
          : el.value;
  u.prefs[key] = value;
  persist();
  const output = document.getElementById("out-" + key);
  if (output) output.value = formatted(key, value);
  document.documentElement.classList.toggle(
    "ambient-off",
    u.prefs.animated === false ||
      Number(u.prefs.intensity) === 0 ||
      u.prefs.quality === "Static",
  );
  startScene(root.querySelector("canvas[data-scene]"), u.prefs);
}
document.addEventListener("change", async (e) => {
  try {
    fresh();
    const el = e.target,
      v = el.type === "checkbox" ? el.checked : el.value;
    if (el.dataset.motion) {
      applyMotion(el);
      return;
    }
    if (el.id === "sourcefile") await loadSource(el.files[0]);
    if (el.dataset.config) {
      const key = el.dataset.config;
      if (key === "profile")
        edit.config = { ...preset(v), mode: edit.config.mode };
      else {
        edit.config[key] = v;
        if (key !== "mode") edit.config.profile = "Custom";
      }
      render();
    }
    if (el.dataset.pref) {
      u.prefs[el.dataset.pref] = v;
      persist();
      render();
    }
    if (["sort", "filter"].includes(el.id)) {
      listState[el.id] = v;
      listState.page = 1;
      render();
    }
    if (el.dataset.preset) {
      requireAdmin();
      s.presets[el.dataset.preset] = v;
      change("Updated " + el.dataset.preset + " preset");
    }
    if (el.id === "maintenance") {
      requireAdmin();
      s.maintenance = v;
      change("Maintenance notice updated");
    }
  } catch (e) {
    fail(e);
  }
});
for (const type of ["dragover", "drop"])
  document.addEventListener(type, (e) => {
    const zone = e.target.closest("#dropzone,.upload");
    if (!zone) return;
    e.preventDefault();
    if (type === "drop") {
      let f = e.dataTransfer.files[0];
      if (zone.id === "dropzone") loadSource(f).catch(fail);
      else $("#modulefile").files = e.dataTransfer.files;
    }
  });
window.addEventListener("hashchange", () => {
  dlg.close();
  root.classList.remove("menuopen");
  Object.assign(listState, {
    query: "",
    filter: "All",
    sort: "Newest",
    page: 1,
  });
  window.scrollTo(0, 0);
  render();
});
window.addEventListener("storage", () => {
  dlg.close();
  render();
});
matchMedia("(prefers-color-scheme: light)").addEventListener("change", theme);
setInterval(() => {
  if (u && !api.session(api.load())) {
    dlg.close();
    resetEditor();
    render();
  }
}, 5000);
if (!localStorage.getItem(api.key)) persist();
render();

for (const ev of ["dragenter", "dragover", "dragleave", "drop"]) {
  document.addEventListener(ev, (e) => {
    const z = e.target.closest?.("#dropzone,.upload");
    if (z)
      z.classList.toggle("dragging", ev === "dragenter" || ev === "dragover");
  });
}

const reduceMotion = () =>
  document.documentElement.classList.contains("reduce") ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;
document.addEventListener("pointerdown", (event) => {
  const button = event.target.closest(".hero .primary,.workhead .primary");
  if (!button || reduceMotion()) return;
  const r = button.getBoundingClientRect();
  button.style.setProperty("--hit-x", event.clientX - r.left + "px");
  button.style.setProperty("--hit-y", event.clientY - r.top + "px");
  button.classList.remove("hit");
  void button.offsetWidth;
  button.classList.add("hit");
});
