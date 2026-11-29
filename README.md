# ChatGPT Recents Deleter — Recents Guard

**Chrome / Chromium and Firefox extension (version 0.7.2)**  
Publisher: **VIG-tekh-labs**  

**Current status: read-only inventory. No chat deletion or automatic archival.** This is intentional: ChatGPT's sidebar does not reliably prove that a conversation does not belong to a project, and may not supply verified last-activity timestamps. The repository name describes the project's longer-term purpose, not an implemented deletion feature.

## Current version: 0.7.2

- [**COMPLETE pack — Chrome + Firefox 0.7.2**](https://github.com/VIG-tekh-labs/ChatGPT-Recents-Deleter/raw/refs/heads/main/dist/ChatGPT-Recents-Deleter-COMPLET-Chrome-Firefox-v0.7.2.zip)
- [**Chrome / Chromium 0.7.2**](https://github.com/VIG-tekh-labs/ChatGPT-Recents-Deleter/raw/refs/heads/main/dist/chatgpt-recents-guard-chrome-v0.7.2.zip)
- [**Firefox 0.7.2**](https://github.com/VIG-tekh-labs/ChatGPT-Recents-Deleter/raw/refs/heads/main/dist/chatgpt-recents-guard-firefox-v0.7.2.zip)

Each browser has its own folder. **Manually installed extensions do not automatically update from GitHub.**

## Downloads

- **Complete package**: `ChatGPT-Recents-Deleter-COMPLET-Chrome-Firefox-v0.7.2.zip`, containing both `Chrome/` and `Firefox/`.
- **Chrome only**: `chatgpt-recents-guard-chrome-v0.7.2.zip`.
- **Firefox only**: `chatgpt-recents-guard-firefox-v0.7.2.zip`.

Distribution ZIP files are under `dist/` on GitHub. Source folders are `chrome/` and `firefox/`.

## Automatic scan and diagnostics

Opening the popup on the active ChatGPT tab now starts a local sidebar inventory automatically. Before the first scan, the inventory displays “No scan has run yet,” rather than a misleading zero. If the first scan sees no conversation, a single retry follows after a short delay. After scanning, status reports recognized conversation links and sidebar headings. The manual scan button remains available. A zero count never constitutes evidence that there are no chats or that they are safe to delete.

## What works

- Scan visible conversation links from the active ChatGPT sidebar.
- Record project and pinned links as protected.
- Match a project URL and a normal chat URL by their underlying conversation identifier.
- Record a manually verified last-activity date for each known conversation.
- Filter by your chosen inactivity threshold and flag **manual-review candidates only**.
- Export an inventory JSON report stored and processed locally.
- Switch UI language between English and French.
- Show the app logo in its popup and browser extension management interface.

Only visible links can be inventoried; virtualized, collapsed or undisplayed items remain unknown. Unknown project membership is never treated as deletion permission. No conversation message bodies are read and no inventory data is sent to a developer-run server.

## Install or update Chrome / Chromium without the Web Store

1. Download `chatgpt-recents-guard-chrome-v0.7.2.zip` from the project release, and **extract** it into a permanent folder.
2. In Chrome, open `chrome://extensions` and turn on **Developer mode**.
3. If updating an unpacked installation, **preserve the existing installed folder** and replace its extension files with the contents of the new ZIP (first back up the folder). Click **Reload** on the existing extension's card. This normally preserves the unpacked extension ID and local inventory. Alternatively, remove the old version and use **Load unpacked**, selecting the folder that directly contains `manifest.json`; removing/reinstalling may lose extension-local data.
4. Open the **puzzle-piece Extensions menu** in the browser toolbar and **pin Recents Guard** to make the icon permanently visible. Chrome normally hides unpinned extension icons by default.
5. Open `https://chatgpt.com/`, show your sidebar, click the extension icon and choose **Scan visible conversations**.

Never select the ZIP directly when using Chrome's **Load unpacked**. The folder selected must contain `manifest.json` and `icons/` immediately inside it.

## Install or update Firefox without the Add-ons store

1. Extract `chatgpt-recents-guard-firefox-v0.7.2.zip` into a permanent folder.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on** and select **`manifest.json`** from inside the extracted Firefox folder.
4. If an older temporary version is loaded, replace its files in the same folder and press **Reload** on its debugging card; if needed, remove the old temporary add-on and load the new `manifest.json`.
5. Open Firefox's extensions (puzzle-piece) menu, then select Recents Guard. To show its icon in the toolbar, use the add-on's menu and choose **Pin to Toolbar** where supported.

**Firefox temporary add-ons are disabled on browser restart.** Normal permanent Firefox installations require Mozilla signing; an unsigned release archive is not a permanently installable XPI.

## Repository

```
chrome/              Chrome/Chromium extension
firefox/             Firefox extension
README.md            English instructions
README.fr.md         Guide français
PRIVACY.md           Privacy details
CHANGELOG.md         Version history
```

## Verification

Manifests and icon assets are validated; source JavaScript is syntax-checked. A smoke test runs in Chromium against a synthetic ChatGPT-style sidebar. Live ChatGPT changes can alter results, and real Firefox runtime testing is still necessary.

Independent, unofficial project. Not affiliated with OpenAI. Copyright © 2026 VIG-tekh-labs. No open-source license has been granted by this release.
