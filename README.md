# TaqMoji Chrome Extension

Click the TaqMoji toolbar icon (or press `Ctrl+Shift+E`), click an emoji, and it is copied to the clipboard, ready to paste anywhere.

**[Install TaqMoji from the Chrome Web Store](https://chromewebstore.google.com/detail/taqmoji-quick-emoji-copy/fbnbmfkhbbikjebjgdbcacpeeggoammb)** (free)

- Category sidebar on the left (icons only; hover to see the name; scrolls when there are many):
  Recent, Hearts, Faces, Hands, Animals, Food, Nature, Travel, Activities, Objects, Symbols, Kaomoji, Decorations
- Kaomoji and decorations are original combinations, e.g. `(っ˘ω˘ς)`, `ʕ•̀ω•́ʔ✧`, `✧･ﾟ: *✧･ﾟ:*`. Longer items automatically get wider cells.
- 🕘 Recent: remembers up to 24 emoji
- Search: English and Chinese keywords both work, e.g. "smile", "愛心". Press Enter to copy the first result.
- Keyboard: press ↓ in the search box to move into the grid, use the arrow keys to move, Enter / Space to copy
- Light / dark switch to the right of the search box. Follows the system setting at first, then remembers your choice.
- Seasonal decorations, switched automatically by date (edit `src/season.ts` to change the periods):
  - Dec 1–24, Christmas: falling snow and string lights
  - Dec 25 – Jan 31, New Year: fireworks, with "Happy New Year {year}" in the middle (the year is calculated automatically)
  - Other months: the normal look
  - While a seasonal effect is active, a small ✨ switch appears next to the version number (bottom right) to turn it off; the choice is remembered

> Users install it from the [Chrome Web Store](https://chromewebstore.google.com/detail/taqmoji-quick-emoji-copy/fbnbmfkhbbikjebjgdbcacpeeggoammb) and **do not need Node.js**. Node.js is only needed for development and packaging.

## Development

Requires Node.js 20 or later.

```bash
npm install      # first time only
npm run dev      # opens Chrome with the extension loaded; reloads on code changes
npm test         # unit tests
npm run compile  # TypeScript type check
npm run build    # builds .output/chrome-mv3/
npm run zip      # builds the store upload .output/taqmoji-<version>-chrome.zip
```

### Install it in your own Chrome

1. `npm run build`
2. Open `chrome://extensions` and turn on "Developer mode" (top right)
3. Click "Load unpacked" and choose the `.output/chrome-mv3` folder
4. Click the puzzle icon in the toolbar and pin "TaqMoji"

## Adding emoji

Edit [`src/stickers.ts`](src/stickers.ts) only:

```ts
{ emoji: '🥹', en: ['holding back tears', 'touched'], zh: ['感動', '忍住眼淚'] },
```

- `en` and `zh` are English and Chinese search keywords. Both are searchable whatever the UI language is.
- The hover tooltip uses the first keyword in the current UI language.
- New category: add a `{ id, icon, name: { en, zh }, items }` object with a unique `id`.
- Then run `npm run build` again and click reload in `chrome://extensions` (`npm run dev` reloads automatically).

## Extension icon

The source artwork is `design/icon.svg` (a smiley on a hang tag; "taq" sounds like "tag").

- 32 / 48px PNGs in `public/icon/` are exported from `design/icon.svg`.
- 16px uses the simplified `design/icon-16.svg` (no string or thin outline, bolder face) so it stays readable when tiny.
- 128px is the store icon: the artwork is 96×96 with 16px of transparent padding on every side, as the Chrome Web Store image guidelines require.

After changing an SVG, export the PNGs again with `design/export-icons.html` (open it in Chrome).

## UI language

The UI follows Chrome's language setting: Traditional Chinese (`zh_TW`) shows Chinese, every other language shows English.
UI text lives in `public/_locales/en/messages.json` and `public/_locales/zh_TW/messages.json`. Both files must have the same keys (a unit test checks this).
To try the other language, change the display language in Chrome Settings → Languages and restart Chrome.

## Keyboard shortcut

The default is `Ctrl+Shift+E` (`Command+Shift+E` on Mac). If it clashes with another program, change it at `chrome://extensions/shortcuts`.

## Releasing a new version

1. Bump `version` in `package.json` (e.g. `1.0.0` → `1.1.0`; the store requires every upload to have a higher version)
2. `npm run zip`
3. Upload the new zip in the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) and submit it for review
4. Once approved, Chrome updates installed copies automatically in the background; users don't need to do anything

## First Chrome Web Store submission

1. Register a Chrome Web Store developer account (one-time US$5 fee) and turn on 2-Step Verification
2. `npm run zip`, then click "Add new item" in the Developer Dashboard and upload the zip
3. Store listing:
   - Description and category (suggested: Productivity)
   - 128×128 icon (`public/icon/128.png`)
   - At least one screenshot (1280×800 or 640×400)
4. Privacy tab:
   - Single purpose: "Lets users quickly find and copy emoji to the clipboard"
   - Permission justification: `storage` keeps the list of recently used emoji on this device only; nothing is sent anywhere
   - Data usage and privacy policy URL: data stored only on the device still counts as handling user data, so disclose it and link a public privacy policy
5. Submit for review (usually takes a few days)

## Project structure

```
entrypoints/
  popup/          popup window (index.html, main.ts, style.css)
public/_locales/  UI text (English, Traditional Chinese)
src/
  stickers.ts     ★ emoji data
  search.ts       search
  recent.ts       recently used
  clipboard.ts    copy to clipboard
  layout.ts       how many grid cells long items (kaomoji) take
  storage.ts      chrome.storage wrapper
design/           icon sources (SVG) and the PNG export tool
public/icon/      extension icons (PNG, exported from design/*.svg)
tests/            unit tests (vitest)
wxt.config.ts     manifest settings (name, permissions, shortcut)
```
