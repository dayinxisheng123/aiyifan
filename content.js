const AD_SELECTORS = [
  '[id^="ad-"]', '[id*="-ad-"]', '[id$="-ad"]', '[id="ad"]',
  '[class^="ad-"]', '[class*=" ad-"]', '[class$="-ad"]', '[class="ad"]',
  '[data-ad]', '[data-ad-slot]', '[data-advertisement]', '[aria-label*="advertisement" i]',
  'ins.adsbygoogle', '.adsbygoogle', '.ad-container', '.advertisement',
  '.ad-wrapper', '.ad-banner', '.ad-box', '.sponsor-ad', '.commercial'
];

let settings = { enabled: true };

if (isSupportedSite()) {
  // The main-world player hook starts at document_start. Enable it by default
  // while storage is loading; initialize() removes this when disabled.
  document.documentElement.setAttribute("data-clean-page", "");
}

initialize();

async function initialize() {
  settings = await chrome.storage.local.get(settings);
  if (!isSupportedSite()) return;
  apply();
  observeDom();
}

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "settingsChanged") {
    chrome.storage.local.get(settings).then((next) => {
      settings = next;
      apply();
    });
  }
});

function apply() {
  if (!isSupportedSite()) {
    document.documentElement.removeAttribute("data-clean-page");
    return;
  }
  const domain = location.hostname;
  document.documentElement.toggleAttribute("data-clean-page", Boolean(settings.enabled));
}

function isSupportedSite() {
  return isDomain(location.hostname, "iyf.tv") || isDomain(location.hostname, "kubb.tv");
}

function isDomain(hostname, rootDomain) {
  return hostname === rootDomain || hostname.endsWith(`.${rootDomain}`);
}

function observeDom() {
  const observer = new MutationObserver(() => {
    if (document.documentElement.hasAttribute("data-clean-page")) hideAds();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  hideAds();
}

function hideAds() {
  for (const selector of AD_SELECTORS) {
    document.querySelectorAll(selector).forEach((node) => {
      if (node instanceof HTMLElement) node.setAttribute("data-clean-page-hidden", "true");
    });
  }
}
