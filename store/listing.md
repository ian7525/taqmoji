# Chrome Web Store listing

Text to paste into the Developer Dashboard. Keep it in sync with the code, `docs/privacy.html` and the dashboard
(policy, disclosures and actual behavior must match).

Rules (from the store guidelines):

- The first sentence says what the extension does.
- Don't repeat the same keyword more than 5 times (keyword stuffing).
- No anonymous testimonials.

## Fixed fields

| Field                                      | Value                                          |
| ------------------------------------------ | ---------------------------------------------- |
| Name (from `_locales`, en)                 | TaqMoji - Quick Emoji Copy                     |
| Name (from `_locales`, zh_TW)              | TaqMoji - Emoji速貼                            |
| Summary (from `_locales` `extDescription`) | Set in `public/_locales/*/messages.json`       |
| Privacy policy URL                         | https://ian7525.github.io/taqmoji/privacy.html |
| Support URL                                | https://github.com/ian7525/taqmoji/issues      |
| Homepage URL                               | https://github.com/ian7525/taqmoji             |
| Store page                                 | https://chromewebstore.google.com/detail/taqmoji-quick-emoji-copy/fbnbmfkhbbikjebjgdbcacpeeggoammb |

## Description — English

```
TaqMoji lets you copy any emoji in one click, so you never have to hunt for a shortcut again.

Main features
• One-click copy: click once, then paste anywhere — chats, email, documents.
• Recent tab: your last 24 picks are always one click away.
• Search in English or Chinese: type "smile" or "愛心" and press Enter to copy the top result.
• 12 categories, including original kaomoji like (っ˘ω˘ς) and decorative symbols.
• Keyboard friendly: open with Ctrl+Shift+E and move with the arrow keys.
• Light and dark themes, plus seasonal background effects you can switch off.

How to use
1. Click the TaqMoji icon in the toolbar (or press Ctrl+Shift+E).
2. Click the one you want.
3. Paste it anywhere with Ctrl+V.

Permissions and privacy
• storage: keeps your recent list and theme choice on this device only.
• TaqMoji makes no network requests and never reads your clipboard.
Privacy policy: https://ian7525.github.io/taqmoji/privacy.html

Support: https://github.com/ian7525/taqmoji/issues
```

## Description — 繁體中文

```
TaqMoji 讓你點一下就複製 emoji，再也不用到處找快捷鍵。

主要功能
• 一鍵複製：點一下，就能貼到聊天、郵件、文件等任何地方。
• 最近使用：最近用過的 24 個，打開就能直接點。
• 中英文搜尋：輸入「愛心」或「smile」，按 Enter 直接複製第一個結果。
• 12 個分類，還有原創顏文字如 (っ˘ω˘ς) 和裝飾符號。
• 鍵盤操作：按 Ctrl+Shift+E 開啟，用方向鍵移動。
• 深色／淺色主題，以及可以關閉的節日背景特效。

使用方式
1. 點工具列的 TaqMoji 圖示（或按 Ctrl+Shift+E）。
2. 點選想要的符號。
3. 按 Ctrl+V 貼到任何地方。

權限與隱私
• storage：只在這台裝置上儲存最近使用清單與主題設定。
• TaqMoji 不會發出任何網路連線，也不會讀取你的剪貼簿。
隱私權政策：https://ian7525.github.io/taqmoji/privacy.html

問題回報：https://github.com/ian7525/taqmoji/issues
```

## Screenshots

1280×800 JPEG, made with `store/screenshot-maker.html`, saved in `store/screenshots/`.
⏎ = press Enter in the tool for a line break there; other lines wrap by themselves.

| File | Popup capture | Title | Subtitle | Background |
|---|---|---|---|---|
| screenshot-1.jpg | Hearts tab, right after a click (toast visible) | Click once,⏎copy the emoji | Paste it anywhere with Ctrl+V | Light |
| screenshot-2.jpg | Search "smile" | Find it fast | Search in English or Chinese | Light |
| screenshot-3.jpg | Kaomoji tab | More than emoji | Original kaomoji⏎and decorative symbols | Light |
| screenshot-4.jpg | Recent tab, dark theme | Your favorites first | Recent tab⏎Light and dark themes | Dark |

## Privacy tab

### Single purpose

TaqMoji lets users find an emoji from a popup and copy it to the clipboard in one click, so they can paste it anywhere.

### Permission justification: `storage`

The "Recent" tab needs `storage` to remember which emoji the user copied. Each time the user copies one, its character
is saved to `chrome.storage.local` (up to 24 entries) and read back when the popup opens. The data never leaves the
device: the extension makes no network requests, and the data is deleted when the extension is removed.

### Data usage

- Remote code: **No, I am not using remote code** (all JS is in the package; no eval, no CDN).
- Data types collected: **none checked**. The recent list is the user's own picks, kept only in
  `chrome.storage.local`; nothing is sent off the device, read from web pages or tied to the user.
- Certifications: check all three (not sold to third parties; not used for unrelated purposes; not used for
  creditworthiness or lending).
- Privacy policy URL: https://ian7525.github.io/taqmoji/privacy.html
