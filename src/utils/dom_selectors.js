/**
 * DOM Selectors for WhatsApp Web.
 * Assigned to a global namespace to be accessible by content scripts without modules.
 */
// Ensure namespace exists
window.WA_EXTRACTOR = window.WA_EXTRACTOR || {};

window.WA_EXTRACTOR.Selectors = {
    // The clickable header of a group chat window to open info
    groupHeader: 'header[class*="_"]',

    // The group info sidebar container
    groupInfoSideBar: 'div[class*="_"][role="application"]',

    // The list of participants within the sidebar (initial view)
    participantList: 'div[aria-label="Group info"] div[role="list"]',

    // Individual participant item
    participantItem: 'div[role="listitem"]',

    // The text element containing the phone number/name
    participantName: 'span[dir="auto"]',

    // "View all" button in the sidebar
    viewAllButton: 'span[role="button"], div[role="button"]',
    // Heuristic: specific text check might be needed in code

    // The modal that opens after clicking "View all"
    modalContainer: 'span[class*="_"] div[role="dialog"]', // Generic dialog selector

    // The list inside the modal
    modalList: 'div[role="dialog"] div[role="list"]'
};
