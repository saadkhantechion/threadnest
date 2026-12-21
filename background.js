// Let Chrome enable the popup only on ChatGPT without reading browsing history.
chrome.runtime.onInstalled.addListener(async () => {
  await chrome.action.disable();
  const { onPageChanged, PageStateMatcher, ShowAction } = chrome.declarativeContent;
  onPageChanged.removeRules(undefined, () => {
    onPageChanged.addRules([{
      conditions: [new PageStateMatcher({
        pageUrl: { schemes: ["https"], hostEquals: "chatgpt.com" }
      })],
      actions: [new ShowAction()]
    }]);
  });
});
