const $ = id => document.getElementById(id);
const db = chrome.storage.local;
const { records, scoped, parseBackup } = ThreadNestData;
const scope = location.hash.slice(1);
const notice = text => { $("notice").textContent = text; };
let active = false;

function showUsage() {
  const limit = db.QUOTA_BYTES;
  db.getBytesInUse(null).then(bytes => {
    $("capacity").max = limit;
    $("capacity").value = bytes;
    $("capacity").hidden = false;
    const used = bytes < 1024 ? bytes + " B" : (bytes / 1024).toLocaleString(undefined, {maximumFractionDigits: 1}) + " KiB";
    $("bytes").textContent = used + " of " + (limit / 1048576).toFixed(1) + " MiB across all profiles and earlier data.";
  }).catch(() => { $("bytes").textContent = "Storage measurement unavailable."; });
}

function render(all) {
  showUsage();
  active = /^tn:[\w-]+:$/.test(scope) && Object.keys(all).some(k => k.startsWith(scope + "anchor:"));
  $("profile").hidden = !active;
  $("legacy").hidden = !Object.keys(records(all, "")).length;
  $("migrate").hidden = !active;
  if (!active) return;
  const data = records(all, scope);
  const count = kind => Object.keys(data).filter(k => k.startsWith(kind + ":")).length;
  $("summary").textContent = count("index") + " indexed · " + count("favorite") + " favorites · " + count("tags") + " tagged";
  const tagNames = new Set();
  for (const [key, value] of Object.entries(data)) {
    if (key.startsWith("tags:")) for (const tag of value.tags) tagNames.add(tag.toLowerCase());
  }
  $("coverage").textContent = tagNames.size + " unique tags · " + count("date") + " manual dates";
  $("indexing").checked = !data.indexPaused;
  $("collapsed").checked = data.startCollapsed === true;
}

function download(data) {
  const json = JSON.stringify({ format: "threadnest", version: 1, records: data }, null, 2);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  link.download = "threadnest-" + new Date().toISOString().slice(0, 10) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

async function merge(data, all) {
  const keys = Object.keys(data);
  const ids = keys.filter(k => /^(index|favorite|tags|date):/.test(k)).map(k => k.split(":")[1]);
  const known = new Set(Object.keys(all).filter(k => k.startsWith(scope)).map(k => k.split(":").pop()));
  if (ids.length && !ids.some(id => known.has(id))) {
    throw Error("No matching chats. Load a chat from this backup before importing.");
  }
  const other = new Set(Object.keys(all).filter(k => k.startsWith("tn:") && !k.startsWith(scope))
    .map(k => k.split(":").pop()));
  if (ids.some(id => other.has(id))) throw Error("Some chats belong to another profile. Import cancelled.");
  if (!confirm("Merge " + keys.length + " records into this profile? Matching records will be replaced.")) return;
  await db.set(scoped(scope, data));
  notice("Imported " + keys.length + " records.");
}

function bind(id, action, needsProfile = true) {
  const button = $(id);
  button.addEventListener(button.type === "checkbox" || button.type === "file" ? "change" : "click", async () => {
    button.disabled = true;
    try {
      const all = await db.get(null);
      if (needsProfile && (!active || !Object.keys(all).some(k => k.startsWith(scope + "anchor:")))) {
        throw Error("Reopen settings from a matched ChatGPT tab.");
      }
      await action(all);
    } catch (error) {
      notice(error instanceof SyntaxError ? "Invalid JSON. No changes were made." : error.message);
    } finally {
      button.disabled = false;
      render(await db.get(null));
    }
  });
}

for (const [id, key] of [["indexing", "indexPaused"], ["collapsed", "startCollapsed"]]) {
  bind(id, async () => {
    await db.set({ [scope + key]: id === "indexing" ? !$(id).checked : $(id).checked });
    notice(id === "indexing" ? "Indexing preference saved." : "Drawer preference applies on the next page load.");
  });
}
bind("clear", async all => {
  if (!confirm("Clear this profile’s index and pause indexing? Tags and favorites stay.")) return;
  await db.set({ [scope + "indexPaused"]: true });
  await db.remove(Object.keys(all).filter(k => k.startsWith(scope + "index:")));
  notice("Index cleared and paused.");
});
bind("export", all => download(records(all, scope)));
$("restore").onclick = () => {
  $("file").value = "";
  $("file").click();
};
bind("file", async all => {
  const file = $("file").files[0];
  if (!file) return;
  if (file.size > 25 * 1024 * 1024) throw Error("Select a backup under 25 MB.");
  await merge(parseBackup(await file.text()), all);
});
bind("oldExport", all => download(records(all, "")), false);
bind("migrate", all => merge(records(all, ""), all));
bind("oldDelete", async all => {
  if (!confirm("Permanently erase all original pre-0.3 records?")) return;
  await db.remove(Object.keys(records(all, "")));
  notice("Old records erased.");
}, false);
bind("erase", async all => {
  if (!confirm("Permanently erase this profile including tags, favorites and index?")) return;
  await db.remove(Object.keys(all).filter(k => k.startsWith(scope)));
  notice("Profile erased.");
});
bind("reset", async () => {
  if (!confirm("Permanently erase ALL ThreadNest profiles, old data and preferences in this browser?")) return;
  await db.clear();
  notice("All ThreadNest data erased.");
}, false);

chrome.storage.onChanged.addListener(() => db.get(null).then(render));
db.get(null).then(all => {
  render(all);
  notice(active ? "Managing profile " + scope.slice(3, 11) : "No profile selected. Open ThreadNest on ChatGPT to get started.");
}).catch(() => notice("Unable to read local storage."));
