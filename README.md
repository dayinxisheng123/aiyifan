
# Aiyifan Ad Blocker

A lightweight browser extension based on Manifest V3 for Google Chrome and Microsoft Edge, designed to block ads and improve the viewing experience on `www.iyf.tv` and `www.kubb.tv`.

## Features

- Blocks common advertising network requests using `declarativeNetRequest`.
- Hides common ad containers, advertising iframes, and promotional elements using content scripts.
- Clears the video player's ad queue on Aiyifan and Kubb, and resumes normal video playback when an ad state is detected.
- Runs exclusively on `iyf.tv`, `kubb.tv`, and their subdomains, without affecting Youku or other websites.
- Supports global pause and resume controls through the extension popup.
- Provides a master toggle to enable or disable Aiyifan ad blocking globally.
- Version 0.3.1 improves internal ad queue removal for the Kubb player and synchronizes toggle changes with the current page immediately.

## Supported Websites

- https://www.iyf.tv
- https://www.kubb.tv

## Supported Browsers

- Google Chrome
- Microsoft Edge

## Installation

1. Download or clone this repository.
2. Open the browser's extension management page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the project directory.
6. Open a video page on Aiyifan or Kubb and click the extension icon in the browser toolbar to manage ad blocking.

## Notes

The video player implementations of both websites may change over time. Site-specific logic may require updates to remain compatible with changes to the internal player structure.

If advertisements are inserted directly into the video stream on the server side, browser-side scripts cannot remove those embedded ad segments.
