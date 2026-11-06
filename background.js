const DEFAULT_SETTINGS = {
  enabled: true
};

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
  await chrome.storage.local.set({
    enabled: stored.enabled
  });
  await refreshRules();
});

chrome.runtime.onStartup.addListener(refreshRules);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "getSettings") {
    chrome.storage.local.get(DEFAULT_SETTINGS).then(sendResponse);
    return true;
  }

  if (message?.type === "setEnabled") {
    chrome.storage.local.set({ enabled: Boolean(message.enabled) }).then(async () => {
      await refreshRules();
      await notifyActiveTab();
      sendResponse({ ok: true });
    });
    return true;
  }

});

async function notifyActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: "settingsChanged" });
  } catch {
    // The active tab may be a browser-internal page.
  }
}

async function refreshRules() {
  const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);
  const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = existingRules.map((rule) => rule.id);

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds,
    addRules: []
  });

  await chrome.declarativeNetRequest.updateEnabledRulesets({
    disableRulesetIds: settings.enabled ? [] : ["ad_rules"],
    enableRulesetIds: settings.enabled ? ["ad_rules"] : []
  });
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (changeInfo.status !== "complete") return;
  const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);
  if (!settings.enabled) return;
  try {
    await chrome.tabs.sendMessage(tabId, { type: "settingsChanged" });
  } catch {
    // Some browser-internal pages do not allow content scripts.
  }
});
