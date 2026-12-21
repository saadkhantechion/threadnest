async function showChats() {
  const status = document.querySelector("p");
  const list = document.querySelector("nav");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const { current, chats } = await chrome.tabs.sendMessage(tab.id, {
      type: "listSidebarChats"
    });
    if (!chats.length) {
      status.textContent = "No chats found. Expand the ChatGPT sidebar and reopen this popup.";
      return;
    }

    status.textContent = chats.length + " available · Opens in a new tab";
    for (const chat of chats) {
      const link = document.createElement("a");
      link.href = "https://chatgpt.com" + chat.path;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = chat.title;
      if (chat.id === current) link.setAttribute("aria-current", "page");
      list.append(link);
    }
  } catch {
    status.textContent = "Refresh the ChatGPT tab and reopen this popup.";
  }
}

showChats();
