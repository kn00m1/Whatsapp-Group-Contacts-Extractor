# Skill: Chrome Extension Development (MV3)

## Manifest V3 Key Changes
- **Background**: Replaced by Service Workers (`"background": { "service_worker": "background.js" }`).
- **Permissions**: Host permissions are separate from api permissions.
- **Action**: `browser_action` and `page_action` unified into `action`.

## Common Patterns

### Messaging (One-time)
Sender:
```javascript
const response = await chrome.runtime.sendMessage({type: "GREETING"});
```
Receiver:
```javascript
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GREETING") {
    sendResponse({farewell: "goodbye"});
  }
});
```

### Content Script Injection
Use static declaration in `manifest.json` usually, or `chrome.scripting.executeScript` for programmatic.

## Project Structure
- `manifest.json`: Root configuration.
- `src/background/`: Service worker logic.
- `src/content/`: Scripts running in web page context.
- `src/popup/`: UI logic.
- `src/assets/`: Icons and static images.
