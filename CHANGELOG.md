# Changelog

## 0.9.6-beta.1
- Collect mounted project child links even when hidden.
- Attempt expansion of explicit project and pinned disclosure controls.
- Preserve project child IDs and title matches.
- Coverage remains partial; no automatic deletion.

## 0.9.5-beta.1
- Cache ancestor visibility and avoid layout checks for unrelated elements.
- Bound scan, storage and active-tab operations with timeouts.
- Do not display old candidate counts while scanning or after a failed scan.
- Explicit missing-date count; no automatic deletion.

## 0.9.4-beta.1
- Read explicit sidebar update timestamps where present; exclude unavailable timestamps.
- Limit candidates to the current scan and show missing-date count.
- Link candidates to native ChatGPT management; no automatic deletion.
- Experimental, live testing required.

## 0.9.3
- Harden browser language initialization and clarify permanent installation and missing-file recovery.
- No deletion: reliable activity timestamps and complete project membership remain unavailable.

## 0.9.2
- Automatically use browser UI language: French, or English fallback.
- Remove manual language selection.
- Existing review-only limitation unchanged.

## 0.9.1
- Remove protected-chat lists, manual protection controls and advanced controls from the popup.
- Keep language, inactivity threshold and scan action; show review candidates only.
- Retention rules remain mandatory; deletion unavailable.

## 0.9.0
- Compact bilingual interface, default seven-day threshold.
- Explicit project and pinned retention rules.
- Exclude navigation shortcuts from scans and displayed inventory.
- No deletion; incomplete project and date evidence remains a blocker.

## 0.8.0
- Simplified popup, automatic scan, grouped results and no individual date inputs.
- Advanced controls collapsed by default; unknown dates stay excluded.
- Read-only behavior unchanged.

## 0.7.2
- Automatically scan the current ChatGPT sidebar when the extension popup opens.
- Distinguish pre-scan state from an actual empty scan, and show scan diagnostics.
- Preserve protection and non-deletion safeguards.

## 0.7.1
- Package both Chrome/Chromium and Firefox in one clearly labelled ZIP with two separate install folders.
- Keep single-browser ZIP packages for convenience.
- Add visible French installation steps, checksums, and explicit offline installation instructions.
- No change to the scanning algorithm or the read-only restriction.

## 0.7.0
- Fixed conversation identity handling: a project route and a normal route now map to the same chat.
- Reworked sidebar scanner to recognize section headings inside buttons and exclude main chat content.
- Updated browser tab detection, error reporting and popup UI with visible icon.
- Added migration from prior local inventory and protection IDs.
- Clarified Chrome/Chromium and Firefox manual update and toolbar pinning.
- Continued read-only/no-deletion safety behavior.

## 0.6.3
- Shared repository for Chrome/Chromium and Firefox.
- New chat-and-trash icon and bilingual documentation.

## 0.6.2
- Active-tab validation and empty-scan messaging.
