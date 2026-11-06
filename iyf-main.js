(() => {
  "use strict";

  const EMPTY_AD_LIST = new Proxy([], {
    set() {
      return true;
    },
    get(target, property, receiver) {
      if (["push", "unshift", "splice"].includes(property)) return () => 0;
      return Reflect.get(target, property, receiver);
    }
  });

  const AD_ELEMENTS = [
    "vg-pause-ads",
    "app-gg-block",
    "dn-floatads",
    ".publicbox",
    ".player-side.player-right",
    ".app-download-block",
    ".use-coin-box",
    "#main-player > .caption",
    "#preloader",
    ".overlap",
    ".overlay-logo"
  ];

  function findProperty(value, property) {
    if (!value || typeof value !== "object") return undefined;
    if (property in value) return value[property];
    if (!Array.isArray(value)) return undefined;
    for (const item of value) {
      if (item && typeof item === "object" && property in item) return item[property];
    }
    return undefined;
  }

  function extensionIsEnabled() {
    return document.documentElement?.hasAttribute("data-clean-page") === true;
  }

  function clearAdQueue() {
    const player = document.querySelector("aa-videoplayer");
    if (player) {
      const adManager = findProperty(player.__ngContext__, "pgmp") || findProperty(player, "pgmp");
      if (adManager && "dataList" in adManager) {
        try {
          if (typeof adManager.reset === "function") adManager.reset();
          adManager.dataList = EMPTY_AD_LIST;
          adManager.isPlayingAds = false;
          adManager.attenpToPlay = false;
        } catch {
          // Angular internals can be replaced during route changes.
        }
      }
    }

    scanKubbInternals();
  }

  function scanKubbInternals() {
    const roots = [
      document.querySelector("#main-player"),
      document.querySelector("#video_player"),
      document.querySelector("vg-player"),
      document.querySelector(".video-player")
    ].filter(Boolean);
    const seen = new Set();
    for (const root of roots) inspectValue(root.__ngContext__, seen, 0);
  }

  function inspectValue(value, seen, depth) {
    if (!value || typeof value !== "object" || seen.has(value) || depth > 5 || seen.size > 700) return;
    seen.add(value);

    if (Array.isArray(value.dataList) &&
      ("maxSecond" in value || "startSecond" in value || "everySecond" in value)) {
      try {
        if (typeof value.reset === "function") value.reset();
        value.dataList = EMPTY_AD_LIST;
        value.isPlayingAds = false;
        value.attenpToPlay = false;
      } catch {
        // The player may replace this object while changing media.
      }
    }

    if (Array.isArray(value.mediaList) && value.isPlayingAds) {
      const contentMedia = value.mediaList.filter((item) => item && !item.isAd);
      try {
        value.isPlayingAds = false;
        if (value.component) value.component.isPlayingAds = false;
        if (contentMedia.length && typeof value.playVideo === "function") {
          value.playVideo(contentMedia, false);
        }
      } catch {
        // The player can be between route transitions.
      }
    }

    if (depth === 5) return;
    const keys = Array.isArray(value) ? Object.keys(value) : Object.keys(value);
    for (const key of keys.slice(0, 180)) {
      const child = value[key];
      if (child && typeof child === "object" && !(child instanceof Node)) {
        inspectValue(child, seen, depth + 1);
      }
    }
  }

  function resumeAfterAd() {
    const mainPlayer = document.querySelector("#main-player");
    const pauseAd = document.querySelector("vg-pause-ads");
    const adState = mainPlayer?.classList.contains("publicplay") || pauseAd;
    if (!adState) return;

    mainPlayer?.classList.remove("publicplay");
    const video = document.querySelector("#video_player");
    if (video && !video.ended) video.play().catch(() => {});
  }

  function hideAdElements() {
    for (const selector of AD_ELEMENTS) {
      document.querySelectorAll(selector).forEach((element) => {
        if (element instanceof HTMLElement) {
          element.style.setProperty("display", "none", "important");
          element.style.setProperty("pointer-events", "none", "important");
        }
      });
    }
  }

  function cleanVideoPlayer() {
    if (!extensionIsEnabled()) return;
    clearAdQueue();
    resumeAfterAd();
    hideAdElements();
  }

  const observer = new MutationObserver(cleanVideoPlayer);
  const observeDocument = () => {
    if (!document.documentElement) {
      requestAnimationFrame(observeDocument);
      return;
    }
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-clean-page"],
      childList: true,
      subtree: true
    });
    cleanVideoPlayer();
  };
  observeDocument();

  setInterval(cleanVideoPlayer, 500);
})();
