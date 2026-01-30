# WA Contact Extractor

A Chrome extension to extract group member contacts from WhatsApp Web and export them to CSV.

## Features

- 📥 **One-click extraction** - Export all group members instantly
- 📊 **Rich data** - Phone number, name, public name, blocked status, and more
- 🌍 **Country detection** - Automatically identifies country from phone number
- 📁 **Smart naming** - CSV file named after the group

## Installation

### From Chrome Web Store
*(Coming soon)*

### Manual Installation (Developer Mode)
1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `WA-Extractor` folder

## Usage

1. Open [WhatsApp Web](https://web.whatsapp.com) and log in
2. Navigate to any group chat
3. Click the extension icon in your toolbar
4. Click "Extract Contacts"
5. CSV file will download automatically

## Exported Fields

| Field | Description |
|-------|-------------|
| country_code | Detected country code (e.g., 91) |
| country_name | Country name (e.g., India) |
| phone_number | Full phone number with + prefix |
| formatted_phone | Display-formatted phone |
| is_my_contact | Whether saved in your contacts |
| saved_name | Name saved in your contacts |
| public_name | Public profile name (pushname) |
| is_blocked | Whether you've blocked them |
| labels | WhatsApp Business labels |
| last_msg_* | Last message details (if available) |

## Privacy

This extension:
- ✅ Works entirely locally in your browser
- ✅ Does not send any data to external servers
- ✅ Does not store any contact information
- ✅ Only activates on WhatsApp Web

## Technical Notes

- Uses React Fiber inspection to access WhatsApp's internal state
- Resolves Privacy IDs (LIDs) to actual phone numbers where possible
- Some contacts may show as "Hidden/LID-..." if they have phone privacy enabled

## Support

For issues or feature requests, please open an issue on GitHub.

## License

MIT License - Feel free to use and modify.

---

Made with ❤️ for productivity
