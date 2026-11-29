# ChatGPT Recents Guard

**Browser extension for Chrome, Chromium and Firefox**  
Publisher: **VIG-tekh-labs** · Version **0.6.3**

[Documentation en français](README.fr.md)

## What it does

Recents Guard helps you review the conversations listed in your sidebar.

- Inventory conversation links currently visible in the browser.
- Mark project and pinned conversations as protected.
- Remember protected conversation identifiers between sessions.
- Filter the inventory using a last-activity date that **you have verified and entered**.
- Choose an inactivity threshold in days.
- Export a local JSON report.

**Read-only release:** The extension cannot delete, archive or modify conversations.

### Why deletion is not enabled

A conversation in “Recents” may also belong to a project. Sidebar visibility does not establish whether a chat is outside all projects. This version never treats an unknown project status or an unknown last-activity date as permission to delete.

## Install

### Chrome / Chromium

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Choose **Load unpacked**.
4. Select this repository's **`chrome/`** folder.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Choose **Load Temporary Add-on**.
3. Select **`firefox/manifest.json`**.

Temporary Firefox add-ons are removed when Firefox restarts. Permanent distribution requires appropriate signing and packaging.

## Usage

1. Open the supported chat website and expand the sidebar.
2. Open project and pinned sections and save the observed protections.
3. Open Recents and scan.
4. Choose a last-activity threshold; supply dates only when you have verified them.
5. Review or export the report.

The inventory can be incomplete if the sidebar is collapsed, its content has not loaded, or the website layout changes. A zero-result scan is **not** proof that there are no conversations.

## Privacy

The extension runs locally and stores its inventory in browser extension storage. It does not read conversation message bodies or send inventory data to an external server. An exported JSON report contains conversation titles and identifiers and should be handled as private data. See [PRIVACY.md](PRIVACY.md).

## Repository layout

```text
chrome/       Chrome / Chromium Manifest V3 extension
firefox/      Firefox WebExtension
README.md     English guide
README.fr.md  Guide français
PRIVACY.md    Privacy and data handling
CHANGELOG.md  Release history
```

## Project status

The source has been checked for JavaScript syntax and package structure; its behavior has not been fully validated against the current live sidebar in Chrome or Firefox. The two browser builds share the same core logic.

**Independent, unofficial project. Not affiliated with OpenAI.**

## Copyright

Copyright © 2026 VIG-tekh-labs. No open-source license has been granted in this package. Choose and add an explicit license before inviting reuse or redistribution.
