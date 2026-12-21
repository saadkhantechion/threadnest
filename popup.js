const start = document.querySelector("#start");
const search = document.querySelector("input");
const statusLine = document.querySelector('[role="status"]');
const list = document.querySelector("nav");
let active = "";
let items = [];
let currentId;
document.querySelector("#settings").onclick = () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("settings.html") + "#" + active });
};
start.onclick = async () => {
  start.disabled = true;
  try { await showChats("startProfile"); }
  finally { start.disabled = false; }
};

function render() {
  const query = search.value.trim().toLowerCase();
  const matches = items.filter(chat => chat.title.toLowerCase().includes(query));
  list.replaceChildren();
  statusLine.textContent = matches.length ? matches.length + " available · Opens in a new tab" : "No matching titles.";
  let cursor = 0;
  function more() {
    const end = Math.min(cursor + 50, matches.length);
    while (cursor < end) {
      const chat = matches[cursor++];
      const link = document.createElement("a");
      link.href = "https://chatgpt.com" + chat.path;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = chat.title;
      if (chat.id === currentId) link.setAttribute("aria-current", "page");
      list.append(link);
    }
    if (cursor < matches.length) {
      const next = document.createElement("button");
      next.textContent = "Show more";
      next.onclick = () => { next.remove(); more(); };
      list.append(next);
    }
  }
  more();
  list.scrollTop = 0;
}
search.addEventListener("input", render);

async function showChats(type = "listSidebarChats") {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const result = await chrome.tabs.sendMessage(tab.id, { type });
    document.querySelector("#welcome").hidden = !result.setup;
    active = result.scope || "";
    if (result.error || result.setup) {
      statusLine.textContent = result.error || "No matching profile found.";
      return;
    }
    items = result.chats;
    currentId = result.current;
    search.hidden = false;
    render();
  } catch {
    statusLine.textContent = "Refresh the ChatGPT tab and reopen ThreadNest.";
  }
}
showChats();
