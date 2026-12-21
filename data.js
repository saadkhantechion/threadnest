// Shared by the isolated content script and the extension settings page.
const ThreadNestData = (() => {
  function conversationId(path) {
    return typeof path === "string"
      ? path.match(/^\/(?:g\/[\w.%-]+\/)?c\/([\w-]+)\/?$/)?.[1] ?? null
      : null;
  }

  function date(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const time = new Date(value + "T00:00:00Z");
    return Number.isFinite(time.getTime()) && time.toISOString().startsWith(value);
  }

  function valid(key, value) {
    if (key === "indexPaused" || key === "startCollapsed" ||
        /^folder:(unknown|\d{4}(-\d{2}){0,2})$/.test(key)) return typeof value === "boolean";
    if (key === "organizerView") return ["dates", "tags"].includes(value);
    if (/^date:[\w-]+$/.test(key)) return date(value);
    const match = key.match(/^(index|tags|favorite):([\w-]+)$/);
    if (!match || conversationId(value?.path) !== match[2] || typeof value.title !== "string") return false;
    const fields = ["title", "path"];
    if (match[1] === "tags") {
      if (!Array.isArray(value.tags) || !value.tags.length ||
          !value.tags.every(t => typeof t === "string" && t.trim())) return false;
      fields.push("tags");
    }
    if (match[1] === "index") {
      if (value.created !== "" && !date(value.created)) return false;
      fields.push("created");
    }
    return Object.keys(value).every(k => fields.includes(k));
  }

  function parseBackup(text) {
    const file = JSON.parse(text);
    if (file?.format !== "threadnest" || file.version !== 1 ||
        !file.records || Array.isArray(file.records) || typeof file.records !== "object" ||
        !Object.entries(file.records).every(([key, value]) => valid(key, value))) {
      throw new Error("Invalid ThreadNest backup. No changes were made.");
    }
    return file.records;
  }

  function records(all, prefix) {
    const result = {};
    for (const [key, value] of Object.entries(all)) {
      if (!key.startsWith(prefix)) continue;
      const name = key.slice(prefix.length);
      if (valid(name, value)) result[name] = value;
    }
    return result;
  }

  function scoped(prefix, values) {
    return Object.fromEntries(Object.entries(values).map(([key, value]) => [prefix + key, value]));
  }

  return { conversationId, valid, parseBackup, records, scoped };
})();
