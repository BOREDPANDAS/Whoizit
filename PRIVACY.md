# Privacy Policy for Whoizit

**Last updated:** June 2026

Whoizit is a browser extension that helps readers keep track of characters and reading bookmarks for web novels.

## What data Whoizit collects

None. Whoizit does not collect, transmit, or sell any data to the developer or any third party.

## What data Whoizit stores, and where

Everything you enter — novel names, character names, aliases, descriptions, chapter bookmarks, and saved links — is stored locally on your device using the browser's built-in `chrome.storage.local` API. This data:

- Never leaves your device
- Is never sent to any server (Whoizit has no server)
- Is only accessible to you, within your own browser profile

## Why Whoizit requests the permissions it does

- **storage** — to save your character ledgers and bookmarks locally on your device.
- **tabs** — only used when you tap the 📌 "save current tab" button, to read the URL of the tab you're currently on so it can be saved as your bookmark. Whoizit does not read tab data at any other time.
- **host permissions (`<all_urls>`)** — used by the content script to highlight character names on whatever page you're reading, since you may read on any website. The content script only highlights text matching names you've personally added; it does not read, log, or transmit page content anywhere.
- **sidePanel** — to display Whoizit's interface in the browser's side panel.

## Third parties

Whoizit does not use analytics, advertising, or any third-party services.

## Changes to this policy

If this policy changes, the update will be posted in this same document in the project's repository.

## Contact

For questions, open an issue on the project's GitHub repository.
