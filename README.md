# Sem IA

A WebExtension that blocks known artificial intelligence websites and hides AI assistants, chatbots, and AI generation buttons on other pages.

## Features

- local blocking of known AI services using native browser rules;
- interface detection in Portuguese and English, including content added after the page loads;
- removal of AI Overviews and the AI Mode shortcut from Google Search;
- removal of embedded Copilot results, shortcuts, and Copilot Search from Bing;
- blocking of Copilot pages and web frames used by sidebars;
- optional strict detection mode;
- allowlist and custom blocklist support;
- responsive interface for small screens;
- no servers, telemetry, or transmission of visited page content.

## Build the packages with Python

Only Python 3.10 or later is required. There are no external dependencies.

```powershell
python tools/build.py --check
python tools/build.py
```

The resulting packages are created at `dist/sem-ia-chromium.zip` and `dist/sem-ia-firefox.zip`.

## Development installation

### Chrome, Edge, Brave, and other Chromium browsers on desktop

1. Run `python tools/build.py`.
2. Extract `dist/sem-ia-chromium.zip`.
3. Open the browser's extensions page, enable developer mode, and choose **Load unpacked**.

Chrome and Edge for Android do not support installing standard browser extensions. Some Chromium-based Android browsers support extensions, but compatibility depends on the browser vendor.

### Firefox on desktop

1. Run `python tools/build.py`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on** and select `dist/sem-ia-firefox.zip`.

### Firefox for Android

The package includes the `gecko_android` declaration, but permanent mobile installation requires publishing and signing through Firefox Add-ons (AMO). For advanced testing, use Firefox Nightly or Beta with Mozilla's Android debugging tools.

## Customize blocked websites

Edit `config/ai-domains.json` and run `python tools/build.py` again. Add either a domain (`example.com`) or a specific path (`example.com/chat`).

## Limitations

- interface detection relies on evidence found in the page HTML; websites may change and require new detection patterns;
- strict mode may hide legitimate elements, so it is disabled by default;
- extensions cannot run scripts on internal browser pages or certain extension stores;
- Safari and iPhone support requires conversion and signing with Xcode and an Apple Developer account;
- extensions cannot directly control Edge's internal sidebar interface. Copilot is blocked when the sidebar loads a recognized web page, frame, or network endpoint, but Microsoft may provide internal versions that bypass extensions.

## Privacy

Settings are stored in `storage.local`. The extension contains no remote code, analytics, or network requests of its own.
