# Whoizit

A small browser extension that helps you keep track of who's who while reading web novels — especially ones translated from Chinese, Korean, or Japanese, where names are easy to mix up.

It highlights characters you've logged on any page you're reading, and shows their description in a popup when you hover or click.

## Features

- **Per-novel ledgers** — keep separate character lists for each novel you're reading
- **Chapter bookmarks** — save which chapter you're on, plus a link back to the page you're reading it on. Tap 📌 while on that page to save it automatically, no copy-pasting required
- **Hover/click highlights** — known names get a subtle underline on the page; hover or tap to see who they are
- **Works on any site** — it's a content script, not tied to one reading platform
- **Name suggestions** — paste in a chunk of text and it'll suggest repeated capitalized name-like patterns to add (a simple heuristic, not AI — just a head start)
- **Lives in the side panel** — stays open alongside the page you're reading instead of closing every time you click away
- **No account, no server** — everything is stored locally in your browser via `chrome.storage`

## Installing it (not on the Chrome Web Store — yet)

1. Download or clone this repository.
2. Go to `chrome://extensions` in Chrome (or the equivalent in Edge/Brave).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select this folder.
5. Pin the extension from the puzzle-piece icon in your toolbar.

## How to use it

- Click the extension icon to open the side panel.
- Tap **+** to create a novel, or tap an existing one to open it.
- Inside a novel, tap **+** to add a character by hand, or use the **⋯** menu → "Paste text to find names" to get suggestions from a chunk of text.
- Use the **chapter field** at the top to jot down where you're at, and tap **📌** while you're on the actual reading page to save a link back to it. Tap **🔗** anytime to jump straight back there.
- Go back to any page you're reading on that novel — known names will be underlined. Hover or tap one to see its details.
- Use the **‹ Novels** back button to switch which novel is active (only one novel highlights on the page at a time).

## Known limitations

- Name detection on the page is exact-match against your saved names/aliases — it won't catch typos or alternate spellings you haven't added.
- The "suggest names" feature is a simple heuristic (repeated capitalized word patterns), not AI-based extraction, so it'll miss some names and occasionally suggest non-names.
- Data is stored per-browser-profile via `chrome.storage.local` — it won't sync across devices unless you export/import manually.

## Contributing

Issues and pull requests are welcome. This started as a simple personal tool, so there's plenty of room to improve name detection, add real AI-assisted extraction (with a user-supplied API key), or polish the UI.

## License

MIT — see [LICENSE](LICENSE).
