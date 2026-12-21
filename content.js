(() => {
  const id = "chatgpt-organizer-panel";
  if (document.getElementById(id)) return;

  function conversationId(path) {
    return path.match(/^\/(?:g\/[^/]+\/)?c\/([\w-]+)\/?$/)?.[1] ?? null;
  }

  const dates = new Map();
  const expanded = new Map();

  function localDay(date) {
    const pad = n => String(n).padStart(2, "0");
    return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
  }

  function creationDay(raw) {
    if (!raw) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      return localDay(new Date(raw + "T12:00:00")) === raw ? raw : "";
    }
    if (!/^\d{4}-\d{2}-\d{2}T/.test(raw) && !/^\d{10}(\d{3})?$/.test(raw)) return "";
    const date = new Date(/^\d+$/.test(raw) ? Number(raw) * (raw.length === 10 ? 1000 : 1) : raw);
    return Number.isFinite(date.getTime()) ? localDay(date) : "";
  }

  // Heuristic for the ID pattern observed in the sidebar. Never persist this guess.
  function estimateDay(id) {
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-8[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id)) return "";
    const ms = parseInt(id.slice(0, 8), 16) * 1000;
    if (ms < Date.UTC(2022, 10, 30) || ms > Date.now()) return "";
    return localDay(new Date(ms));
  }

  function renderHistory(chats, today, appendChat) {
    const folders = new Map();
    function folder(parent, path, label) {
      if (!folders.has(path)) {
        const node = element("details");
        const summary = element("summary");
        const total = element("b");
        summary.append(label, total);
        node.append(summary);
        node.open = query ? true : expanded.get(path) ?? (path === "unknown" || today.startsWith(path));
        node.addEventListener("toggle", () => {
          if (query || !node.isConnected || node.open === (expanded.get(path) ?? (path === "unknown" || today.startsWith(path)))) return;
          expanded.set(path, node.open);
          savePreference({ ["folder:" + path]: node.open });
        });
        parent.append(node);
        folders.set(path, { node, total, size: 0 });
      }
      const entry = folders.get(path);
      entry.total.textContent = String(++entry.size);
      return entry.node;
    }

    for (const chat of [...chats].sort((a, b) => b.day.localeCompare(a.day))) {
      let parent = list;
      if (chat.day) {
        const [year, month, day] = chat.day.split("-");
        const date = new Date(chat.day + "T12:00:00");
        parent = folder(parent, year, year);
        parent = folder(parent, year + "-" + month, month + " " + date.toLocaleDateString("en", { month: "long" }));
        parent = folder(parent, chat.day, day + " " + date.toLocaleDateString("en", { weekday: "long" }));
      } else {
        parent = folder(parent, "unknown", "Unknown Date");
      }
      appendChat(chat, parent);
    }
  }

  function datePicker(chat) {
    const input = element("input");
    input.type = "date";
    input.value = dates.get(chat.id) || "";
    input.title = "Set folder date for " + chat.title + ". Clear to use automatic grouping.";
    input.setAttribute("aria-label", input.title);
    input.addEventListener("change", async () => {
      const key = "date:" + chat.id;
      try {
        if (input.value) await chrome.storage.local.set({ [key]: input.value });
        else await chrome.storage.local.remove(key);
      } catch (error) {
        input.value = dates.get(chat.id) || "";
        storageError(error);
      }
    });
    return input;
  }

  // Scan on demand so the popup reflects newly loaded rows, even after dismissal.
  function sidebarChats() {
    const chats = new Map();
    const roots = "nav, aside, [role=navigation], #stage-slideover-sidebar, #sidebar";
    for (const link of document.querySelectorAll(`:is(${roots}) a[href*="/c/"]`)) {
      if (link.origin !== location.origin || link.closest('#chatgpt-organizer-panel, main, [hidden], [inert], [aria-hidden="true"]')) continue;
      const id = conversationId(link.pathname);
      if (!id || chats.has(id) || !link.getClientRects().length ||
          getComputedStyle(link).visibility !== "visible") continue;

      const title = link.innerText.trim() || link.getAttribute("aria-label") || "Untitled chat";
      const raw = link.dataset.createdAt || link.dataset.createTime ||
        link.querySelector('time[itemprop="dateCreated"]')?.dateTime;
      const created = creationDay(raw);
      const explicit = dates.get(id) || created;
      const day = explicit || estimateDay(id);
      const estimated = Boolean(day && !explicit);
      chats.set(id, { id, title, created, day, estimated, path: link.pathname, link });
    }
    return [...chats.values()];
  }

  // Store separate records so two tabs can discover different chats independently.
  const index = new Map();
  const observed = new Map();
  let paused = false;
  let writing = false;
  let failed = false;

  async function remember(live) {
    if (!ready || paused || writing || failed || disconnected || document.hidden) return;
    const batch = {};
    for (const { id, title, path, created } of live) {
      const previous = index.get(id);
      const record = {
        title: title === "Untitled chat" && previous ? previous.title : title,
        path,
        created: created || previous?.created || ""
      };
      // Ignore unchanged rows in stale tabs after a rename elsewhere.
      const fingerprint = JSON.stringify([title, path, created]);
      if (observed.get(id) === fingerprint) continue;
      observed.set(id, fingerprint);
      if (previous && previous.title === record.title && previous.path === path &&
          previous.created === record.created) continue;
      batch["index:" + id] = record;
    }
    if (!Object.keys(batch).length) return;
    writing = true;
    try {
      await chrome.storage.local.set(batch);
    } catch (error) {
      observed.clear();
      failed = true;
      storageError(error);
    } finally {
      writing = false;
    }
  }

  function combinedChats(live) {
    const all = new Map(live.map(chat => [chat.id, chat]));
    for (const [id, saved] of index) {
      const row = all.get(id);
      const explicit = dates.get(id) || row?.created || saved.created;
      const day = explicit || estimateDay(id);
      all.set(id, { ...saved, ...row, id, day, estimated: Boolean(day && !explicit) });
    }
    return [...all.values()];
  }

  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (message.type === "listSidebarChats") {
      respond({ current: conversationId(location.pathname), chats: combinedChats(sidebarChats()).map(({ id, title, path }) => ({ id, title, path })) });
    }
  });

  const panel = document.createElement("aside");
  panel.id = id;
  panel.setAttribute("aria-label", "Conversation organizer");

  function element(tag, text = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  const toggle = element("button", "Organizer");
  const drawer = element("section");
  drawer.id = "chatgpt-organizer-drawer";
  toggle.setAttribute("aria-controls", drawer.id);
  const header = element("header");
  const close = element("button", "×");
  close.setAttribute("aria-label", "Close organizer");
  header.append(element("strong", "Organizer"), close);
  const current = element("div");
  const title = element("strong");
  const identifier = element("code");
  const currentStar = element("button");
  current.append(currentStar, element("small", "Current chat"), title, identifier);
  const status = element("p");
  status.setAttribute("role", "status");
  status.hidden = true;
  const count = element("small");
  const list = element("nav");
  list.setAttribute("aria-label", "Favorites and indexed conversations");
  const tagged = new Map();
  const openGroups = new Map();
  let view = "dates";
  const views = element("footer");
  const byDate = element("button", "Dates");
  const byTag = element("button", "Tags");
  views.append(byDate, byTag);
  function selectView(next) {
    view = next;
    list.scrollTop = 0;
    update();
    savePreference({ organizerView: next });
  }
  byDate.onclick = () => selectView("dates");
  byTag.onclick = () => selectView("tags");

  const currentTags = element("button");
  currentTags.className = "tagControl";
  current.append(currentTags);
  const editor = element("form");
  editor.hidden = true;
  const caption = element("strong");
  const field = element("input");
  field.placeholder = "Work, AWS, Docker";
  field.setAttribute("aria-label", "Tags separated by commas");
  field.autocomplete = "off";
  const suggestions = element("aside");
  const save = element("button", "Save");
  save.type = "submit";
  const cancel = element("button", "Cancel");
  cancel.type = "button";
  cancel.onclick = () => { editor.hidden = true; };
  editor.append(caption, element("p", "Separate tags with commas. Clear all to remove."), field, suggestions, save, cancel);
  const search = element("input");
  search.type = "search";
  search.placeholder = "Filter by title";
  search.setAttribute("aria-label", search.placeholder);
  search.autocomplete = "off";
  search.spellcheck = false;
  let query = "";
  function filterTitles() {
    query = search.value.trim().toLowerCase();
    list.scrollTop = 0;
    update();
  }
  function matchesTitle(chat) {
    return chat.title.toLowerCase().includes(query);
  }
  search.addEventListener("input", filterTitles);
  search.addEventListener("keydown", event => {
    event.stopPropagation();
    if (event.key === "Escape" && search.value) {
      event.preventDefault();
      search.value = "";
      filterTitles();
    }
  });
  drawer.append(header, current, status, views, editor, search, list);

  function vocabulary() {
    const labels = new Map();
    for (const chat of tagged.values()) {
      for (const name of chat.tags) labels.set(name.toLowerCase(), name);
    }
    return labels;
  }

  function parseTags(text) {
    const labels = vocabulary();
    const unique = new Map();
    for (const part of text.split(",")) {
      const name = part.trim().replace(/\s+/g, " ");
      const key = name.toLowerCase();
      if (key && !unique.has(key)) unique.set(key, labels.get(key) || name);
    }
    return [...unique.values()];
  }

  function editTags({ id, title, path }) {
    caption.textContent = "Tags · " + title;
    field.value = tagged.get(id)?.tags.join(", ") || "";
    suggestions.replaceChildren();
    for (const name of [...vocabulary().values()].sort()) {
      const chip = element("button", name);
      chip.type = "button";
      chip.onclick = () => {
        field.value = parseTags(field.value + "," + name).join(", ");
        field.focus();
      };
      suggestions.append(chip);
    }
    editor.hidden = false;
    field.focus();
    editor.onsubmit = async event => {
      event.preventDefault();
      const tags = parseTags(field.value);
      const key = "tags:" + id;
      save.disabled = true;
      try {
        if (tags.length) await chrome.storage.local.set({ [key]: { title, path, tags } });
        else await chrome.storage.local.remove(key);
        editor.hidden = true;
        status.hidden = true;
      } catch (error) {
        storageError(error);
      } finally {
        save.disabled = false;
      }
    };
  }

  function renderTags(loaded, matches, appendChat) {
    const groups = new Map();
    let matchedTags = 0;
    for (const chat of tagged.values()) {
      const resolved = loaded.get(chat.id) || chat;
      if (!matchesTitle(resolved)) continue;
      matchedTags++;
      for (const name of chat.tags) {
        const key = name.toLowerCase();
        if (!groups.has(key)) groups.set(key, { name, chats: [] });
        groups.get(key).chats.push(resolved);
      }
    }
    list.append(element("small", "Tags · " + matchedTags + " tagged chats"));
    if (!query && !groups.size) list.append(element("p", "Use + Tags or # beside a chat to get started."));
    // Forget removed tags, but keep choices for groups hidden by a search.
    if (!query) {
      for (const key of openGroups.keys()) {
        if (key !== null && !groups.has(key)) openGroups.delete(key);
      }
    }
    function group(key, name, chats) {
      const folder = element("details");
      const heading = element("summary", name);
      heading.append(element("b", String(chats.length)));
      folder.append(heading);
      folder.open = openGroups.get(key) ?? (key === null);
      folder.addEventListener("toggle", () => {
        if (folder.isConnected) openGroups.set(key, folder.open);
      });
      list.append(folder);
      for (const chat of chats) appendChat(chat, folder);
    }
    for (const [key, entry] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
      group(key, "# " + entry.name, entry.chats);
    }
    const rest = matches.filter(chat => !tagged.has(chat.id));
    if (!query || rest.length) group(null, "Untagged", rest);
    return matchedTags + rest.length;
  }
  const controls = element("aside");
  controls.className = "indexControls";
  const total = element("label");
  const clear = element("button");
  clear.disabled = true;
  controls.append(total, clear);
  drawer.append(controls);
  clear.onclick = async () => {
    if (!paused && !confirm("Clear indexed chats for this Chrome profile and pause indexing? Favorites, tags and date settings will stay.")) return;
    clear.disabled = true;
    try {
      if (paused) {
        await chrome.storage.local.set({ indexPaused: false });
      } else {
        await chrome.storage.local.set({ indexPaused: true });
        const keys = Object.keys(await chrome.storage.local.get(null)).filter(key => key.startsWith("index:"));
        if (keys.length) await chrome.storage.local.remove(keys);
      }
      failed = false;
      status.hidden = true;
      update();
    } catch (error) {
      storageError(error);
    } finally {
      clear.disabled = false;
    }
  };
  panel.append(toggle, drawer);
  document.body.append(panel);

  // One key per chat lets independent edits from different tabs coexist.
  const prefix = "favorite:";
  const favorites = new Map();
  let ready = false;

  function applySetting(key, value) {
    if (key === "indexPaused") {
      paused = value === true;
      observed.clear();
      return;
    }
    if (key.startsWith("index:")) {
      const id = key.slice(6);
      if (typeof value?.title === "string" && typeof value.path === "string" &&
          conversationId(value.path) === id) {
        index.set(id, { title: value.title, path: value.path, created: creationDay(value.created) });
      } else index.delete(id);
      return;
    }
    if (key === "organizerView") view = value === "tags" ? "tags" : "dates";
    if (key.startsWith("tags:")) {
      const id = key.slice(5);
      if (value && typeof value.path === "string" && conversationId(value.path) === id &&
          typeof value.title === "string" && Array.isArray(value.tags) &&
          value.tags.every(name => typeof name === "string" && name.trim())) {
        tagged.set(id, { ...value, id });
      } else tagged.delete(id);
      lastRows = undefined;
      return;
    }
    if (key.startsWith("folder:")) {
      const path = key.slice(7);
      if (expanded.get(path) !== value) {
        if (typeof value === "boolean") expanded.set(path, value);
        else expanded.delete(path);
        lastRows = undefined;
      }
      return;
    }
    if (key.startsWith("date:")) {
      const id = key.slice(5);
      if (value && creationDay(value) === value) dates.set(id, value);
      else dates.delete(id);
      lastRows = undefined;
      return;
    }
    if (!key.startsWith(prefix)) return;
    const id = key.slice(prefix.length);
    if (value && typeof value.title === "string" && typeof value.path === "string" &&
        conversationId(value.path) === id) {
      favorites.set(id, { id, ...value });
    } else {
      favorites.delete(id);
    }
  }

  // A stale content script can throw before Chrome returns a promise.
  async function savePreference(values) {
    try {
      await chrome.storage.local.set(values);
    } catch (error) {
      storageError(error);
    }
  }

  let disconnected = false;
  function storageError(error) {
    if (disconnected || !chrome.runtime?.id || /extension context invalidated/i.test(error?.message)) {
      disconnected = true;
      clearInterval(timer);
      status.textContent = "Organizer disconnected. Refresh this ChatGPT tab to reconnect.";
      status.hidden = false;
      drawer.replaceChildren(header, status);
      return;
    }
    status.textContent = "Couldn’t access organizer storage. Refresh this tab and try again.";
    status.hidden = false;
  }

  async function loadSettings() {
    try {
      const saved = await chrome.storage.local.get(null);
      for (const [key, value] of Object.entries(saved)) applySetting(key, value);
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "local") return;
        for (const [key, change] of Object.entries(changes)) applySetting(key, change.newValue);
        update();
      });
      ready = true;
      clear.disabled = false;
      update();
    } catch (error) {
      storageError(error);
    }
  }

  function configureStar(button, chat) {
    const saved = favorites.has(chat.id);
    button.className = "star";
    button.disabled = !ready;
    button.textContent = saved ? "★" : "☆";
    button.title = saved ? "Remove from favorites" : "Add to favorites";
    button.setAttribute("aria-label", button.title + " — " + chat.title);
    button.onclick = async () => {
      const key = prefix + chat.id;
      button.disabled = true;
      status.hidden = true;
      try {
        if (saved) await chrome.storage.local.remove(key);
        else await chrome.storage.local.set({ [key]: { title: chat.title, path: chat.path } });
      } catch (error) {
        storageError(error);
      } finally {
        button.disabled = false;
      }
    };
  }

  let previousId;
  let previousTitle;
  let staleTitle;
  let lastRows;
  function update() {
    if (disconnected) return;
    if (!chrome.runtime?.id) {
      storageError();
      return;
    }
    const live = sidebarChats();
    remember(live);
    if (drawer.hidden) return;
    total.textContent = (paused ? "Paused" : index.size + " indexed") + " · " + live.length + " loaded";
    clear.textContent = paused ? "Resume indexing" : "Clear index";
    const chats = combinedChats(live);
    const chatId = conversationId(location.pathname);
    const tabTitle = document.title.trim().replace(/^ChatGPT\s+[-–—]\s+/i, "");
    if (chatId !== previousId) staleTitle = previousTitle;
    if (tabTitle !== staleTitle) staleTitle = undefined;
    previousId = chatId;
    previousTitle = tabTitle;
    const usable = tabTitle !== staleTitle && !/^(ChatGPT|New chat)$/i.test(tabTitle);
    title.textContent = chatId
      ? chats.find(chat => chat.id === chatId)?.title || favorites.get(chatId)?.title || (usable && tabTitle) || "Title unavailable"
      : "No conversation selected";
    identifier.textContent = chatId || "";

    currentStar.hidden = !chatId;
    if (chatId) configureStar(currentStar, { id: chatId, title: title.textContent, path: location.pathname });

    const today = localDay(new Date());
    const names = tagged.get(chatId)?.tags;
    currentTags.hidden = !chatId;
    currentTags.disabled = !ready;
    currentTags.textContent = names ? "# " + names.join(" · ") : "+ Tags";
    currentTags.title = "Edit tags for " + title.textContent;
    currentTags.onclick = () => editTags({ id: chatId, title: title.textContent, path: location.pathname });
    byDate.setAttribute("aria-pressed", String(view === "dates"));
    byTag.setAttribute("aria-pressed", String(view === "tags"));
    const rows = JSON.stringify([query, view, today, ready, chatId, [...favorites], chats.map(chat => [chat.path, chat.title, chat.day, chat.estimated])]);
    if (rows === lastRows) return;
    lastRows = rows;
    const loaded = new Map(chats.map(chat => [chat.id, chat]));
    const scroll = list.scrollTop;
    const focused = document.activeElement;
    const focusId = focused?.dataset?.chatId;
    const matches = chats.filter(matchesTitle);
    const saved = [...favorites.values()].map(chat => loaded.get(chat.id) || chat).filter(matchesTitle);
    list.replaceChildren(element("small", "Favorites · " + saved.length));
    if (!query && !favorites.size) list.append(element("p", "Select ☆ to save a chat here."));
    for (const chat of saved) appendChat(chat);
    let visible = matches.length;
    if (view === "tags") {
      visible = renderTags(loaded, matches, appendChat);
    } else {
      count.textContent = query ? "History · " + matches.length + " of " + chats.length
        : "History · " + chats.length + " available";
      list.append(count);
      const estimates = matches.filter(chat => chat.estimated).length;
      if (estimates) list.append(element("p", "≈ " + estimates + " dates estimated from chat IDs. Use the calendar to correct them."));
      if (!query && !chats.length) list.append(element("p", "Expand the ChatGPT sidebar to load conversations."));
      renderHistory(matches, today, appendChat);
    }
    if (query && !visible && !saved.length) list.append(element("p", "No matching titles in this view."));
    list.scrollTop = scroll;

    function appendChat(chat, parent = list) {
      const item = element("span");
      const star = element("button");
      configureStar(star, chat);
      star.dataset.chatId = chat.id;
      const row = element("a", chat.title);
      row.href = chat.path;
      row.title = chat.title;
      if (view === "dates" && parent !== list && chat.estimated) {
        row.textContent = "≈ " + chat.title;
        row.title = chat.title + " — estimated date " + chat.day;
      }
      if (chat.id === chatId) row.setAttribute("aria-current", "page");
      row.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        // Use ChatGPT's own navigation when the original row is still available.
        const native = sidebarChats().find(item => item.id === chat.id);
        if (native) {
          event.preventDefault();
          native.link.click();
        }
        if (window.innerWidth < 900) setOpen(false);
      });
      item.append(row);
      const edit = element("button", "#");
      const tags = tagged.get(chat.id)?.tags;
      edit.className = "tagControl";
      edit.disabled = !ready;
      edit.title = "Edit tags for " + chat.title + (tags ? " · " + tags.join(", ") : "");
      edit.setAttribute("aria-label", edit.title);
      if (tags) edit.textContent += tags.length;
      edit.onclick = () => editTags(chat);
      item.append(edit);
      if (view === "dates" && parent !== list) item.append(datePicker(chat));
      item.append(star);
      parent.append(item);
      if (focusId === chat.id && document.activeElement !== focused && !list.contains(document.activeElement)) {
        star.focus({ preventScroll: true });
      }
    }
  }

  let timer;
  function setOpen(open) {
    if (!open) editor.hidden = true;
    drawer.hidden = !open;
    toggle.hidden = open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) update();
  }

  toggle.addEventListener("click", () => {
    setOpen(true);
    close.focus();
  });
  function collapse() {
    setOpen(false);
    toggle.focus();
  }
  close.addEventListener("click", collapse);
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape" && !drawer.hidden) {
      event.stopPropagation();
      if (!editor.hidden) editor.hidden = true;
      else collapse();
    }
  });
  window.navigation.addEventListener("currententrychange", update);
  setOpen(window.innerWidth >= 1400);
  timer = setInterval(() => {
    if (!document.hidden && (!drawer.hidden || !paused)) update();
  }, 1500);
  loadSettings();
  console.info("[ChatGPT Conversation Organizer] Content script initialized.");
})();
