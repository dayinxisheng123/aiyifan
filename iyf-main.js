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
    if (!player) return;

    const adManager = findProperty(player.__ngContext__, "pgmp") || findProperty(player, "pgmp");
    if (!adManager || !("dataList" in adManager)) return;

    try {
      if (adManager.dataList !== EMPTY_AD_LIST) adManager.dataList = EMPTY_AD_LIST;
    } catch {
      // Angular internals can be replaced during route changes.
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

  function cleanIyfPlayer() {
    if (!extensionIsEnabled()) return;
    clearAdQueue();
    resumeAfterAd();
    hideAdElements();
  }

  const observer = new MutationObserver(cleanIyfPlayer);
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
    cleanIyfPlayer();
  };
  observeDocument();

  setInterval(cleanIyfPlayer, 500);
})();
