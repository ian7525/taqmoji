import { defineConfig } from "wxt";

// https://wxt.dev/api/config.html
// Text in __MSG_*__ comes from public/_locales/<lang>/messages.json.
export default defineConfig({
  manifest: {
    name: "__MSG_extName__",
    description: "__MSG_extDescription__",
    default_locale: "en",
    permissions: ["storage"],
    action: {
      default_title: "__MSG_actionTitle__",
    },
    commands: {
      _execute_action: {
        suggested_key: { default: "Ctrl+Shift+E", mac: "Command+Shift+E" },
        description: "__MSG_commandOpen__",
      },
    },
  },
});
