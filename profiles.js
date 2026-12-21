// A profile match is evidence of sidebar continuity, not authentication.
function threadNestScope(all, ids) {
  const matches = new Set();
  const visible = new Set(ids);
  for (const key of Object.keys(all)) {
    const match = key.match(/^(tn:[\w-]+:)(anchor|index|tags|favorite):([\w-]+)$/);
    if (match && visible.has(match[3])) matches.add(match[1]);
  }
  return matches.size === 1 ? [...matches][0] : matches.size ? "ambiguous" : "";
}

(() => {
  const db = chrome.storage.local;
  const roots = "nav, aside, [role=navigation], #stage-slideover-sidebar, #sidebar";
  const selector = `:is(${roots}) a[href*="/c/"]`;
  let all = {};
  let mounted;
  let loaded = false;
  let initialization;
  let scheduled;
  let stopped = false;
  let lastScan = 0;

  function visibleLinks() {
    const links = new Map();
    for (const link of document.querySelectorAll(selector)) {
      if (link.origin !== location.origin || link.closest('#chatgpt-organizer-panel, main, [hidden], [inert], [aria-hidden="true"]')) continue;
      const id = ThreadNestData.conversationId(link.pathname);
      if (!id || links.has(id) || !link.getClientRects().length ||
          getComputedStyle(link).visibility !== "visible") continue;
      links.set(id, link);
    }
    return links;
  }

  function stop() {
    stopped = true;
    observer.disconnect();
    clearTimeout(scheduled);
    clearInterval(watchdog);
    mounted?.dispose();
    mounted = null;
  }

  function scopedStore(scope) {
    function check() {
      if (stopped || mounted?.scope !== scope ||
          threadNestScope(all, visibleLinks().keys()) !== scope) throw Error("Profile changed");
    }
    return {
      set(values) {
        check();
        return db.set(ThreadNestData.scoped(scope, values));
      },
      remove(keys) {
        check();
        return db.remove([keys].flat().map(key => scope + key));
      },
      get() {
        check();
        return ThreadNestData.records(all, scope);
      }
    };
  }

  function scan() {
    if (stopped || !loaded) return;
    if (!chrome.runtime?.id) return stop();
    lastScan = Date.now();
    const links = visibleLinks();
    const scope = threadNestScope(all, links.keys());
    if (mounted && scope !== mounted.scope) {
      mounted.dispose();
      mounted = null;
    }
    if (scope && scope !== "ambiguous") {
      if (!mounted) {
        mounted = mountThreadNest(scope, scopedStore(scope), ThreadNestData.records(all, scope));
      }
      mounted.refresh(links);
    }
    return { scope, links };
  }

  function schedule() {
    if (scheduled || stopped) return;
    scheduled = setTimeout(() => {
      scheduled = null;
      scan();
    }, 100);
  }

  // Only the extension popup can opt a new profile into indexing.
  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (message.type !== "listSidebarChats" && message.type !== "startProfile") return;
    async function reply() {
      await initialization;
      const state = scan();
      if (!state) return { error: "Refresh ChatGPT and reopen ThreadNest." };
      const { scope, links } = state;
      if (!links.size) return { error: "Expand the ChatGPT sidebar and load a chat to unlock ThreadNest." };
      if (scope === "ambiguous") return { error: "Chats match multiple profiles. ThreadNest is locked. Review settings." };
      if (!scope && message.type === "startProfile") {
        const prefix = "tn:" + crypto.randomUUID() + ":";
        const seeds = [...links.keys()].slice(0, 10).map(id => [prefix + "anchor:" + id, true]);
        const initial = Object.fromEntries(seeds);
        await db.set(initial);
        Object.assign(all, initial);
        scan();
      }
      return mounted ? { scope: mounted.scope, ...mounted.snapshot() } : { setup: true };
    }
    reply().then(respond, () => respond({ error: "Cannot access local storage. Refresh ChatGPT." }));
    return true;
  });

  // Avoid walking whole message subtrees during streaming responses.
  const observer = new MutationObserver(changes => {
    for (const change of changes) {
      const target = change.target.parentElement && change.target.nodeType === 3
        ? change.target.parentElement : change.target;
      if (target.closest?.("#chatgpt-organizer-panel, main")) continue;
      if (target.closest?.(roots + ", title") ||
          [...change.addedNodes, ...change.removedNodes].some(node =>
            node.matches?.(roots) || node.querySelector?.(roots))) {
        schedule();
        break;
      }
    }
  });
  const watchdog = setInterval(() => {
    if (!chrome.runtime?.id) stop();
    else if (!document.hidden && Date.now() - lastScan > 4500) scan();
  }, 5000);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || stopped) return;
    for (const [key, change] of Object.entries(changes)) {
      if (change.newValue === undefined) delete all[key];
      else all[key] = change.newValue;
      if (mounted && key.startsWith(mounted.scope)) {
        mounted.apply(key.slice(mounted.scope.length), change.newValue);
      }
    }
    if (loaded && !stopped) scan();
  });
  initialization = db.get(null).then(saved => {
    all = saved;
    loaded = true;
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["href", "hidden", "inert", "aria-hidden"] });
    document.addEventListener("visibilitychange", scan);
    window.addEventListener("pageshow", scan);
    window.addEventListener("resize", schedule);
    window.navigation.addEventListener("currententrychange", schedule);
    scan();
  }).catch(stop);
})();
