const enabledInput = document.querySelector("#enabled");
const domainText = document.querySelector("#domain");
const statusText = document.querySelector("#status");
const siteLabel = document.querySelector("#site-label");

let currentDomain = "";
let settings = { enabled: true, allowlistedDomains: [] };

load();

enabledInput.addEventListener("change", async () => {
  await chrome.runtime.sendMessage({ type: "setEnabled", enabled: enabledInput.checked });
  settings.enabled = enabledInput.checked;
  render();
});

async function load() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentDomain = getDomain(tab?.url);
  settings = await chrome.runtime.sendMessage({ type: "getSettings" });
  render();
}

function render() {
  const supported = currentDomain === "iyf.tv" || currentDomain.endsWith(".iyf.tv");
  enabledInput.disabled = !supported;
  enabledInput.checked = supported && settings.enabled;
  siteLabel.textContent = supported ? "当前网站" : "支持范围";
  domainText.textContent = supported ? currentDomain : "仅限 www.iyf.tv";
  statusText.textContent = !supported ? "未启用" : !settings.enabled ? "已暂停" : "运行中";
}

function getDomain(url) {
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.hostname : "";
  } catch {
    return "";
  }
}
