# ChatGPT Recents Deleter — v0.9.6-beta.1

Independent extension by VIG-tekh-labs for Chrome/Chromium and Firefox.

[Download the complete source ZIP](https://github.com/VIG-tekh-labs/ChatGPT-Recents-Deleter/archive/refs/heads/main.zip)

## Usage
The interface follows the browser language (French or English; English fallback). Choose an inactivity threshold (default: seven days), and scan. Known project and pinned conversations are excluded from review. Unknown dates and membership are retained. **Experimental beta: reads explicit update timestamps when exposed by the sidebar. Candidates link to their conversations for manual verification and deletion using ChatGPT. No automated deletion.** Sidebar scanning cannot establish complete project membership or reliable activity timestamps. Previously recorded verified dates may be used for manual review only.

## Installation
Extract the archive into a permanent folder outside Downloads. The browser must retain access to popup.html, popup.js and icons. ERR_FILE_NOT_FOUND requires restoring the installed source folder or loading the new folder. Chrome: chrome://extensions → Developer mode → Load unpacked → chrome folder. To update, back up and replace the files in the existing installed folder, then Reload. Firefox: about:debugging#/runtime/this-firefox → Load Temporary Add-on → firefox/manifest.json. Temporary installation ends on restart; permanent distribution requires signing.

Historical packages in dist/ are older versions, not v0.9.6-beta.1. See PRIVACY.md and CHANGELOG.md. Unofficial; no affiliation with OpenAI. Runtime testing on both browsers remains necessary.


Project protection beta: attempts to expand explicit sidebar disclosure controls and records project conversation IDs and titles, including project-route links already mounted but hidden. Coverage is partial; no automated deletion.
