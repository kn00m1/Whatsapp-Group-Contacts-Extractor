/**
 * Content script to extract contacts from WhatsApp Web.
 * Now uses Injection method for advanced data.
 */

// Removed import, relying on window.WA_EXTRACTOR.getCountry from country_helper.js

// Idempotency: Listener
if (!window.WA_EXTRACTOR_LISTENER_ADDED) {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === 'EXTRACT') {
            runAdvancedExtraction().then((count) => {
                console.log(`Extraction complete. Found ${count} contacts.`);
            }).catch(err => {
                console.error("Extraction failed:", err);
                alert("Extraction failed: " + (err.message || err));
            });
            sendResponse({ status: 'STARTED' });
        }
        return true;
    });
    window.WA_EXTRACTOR_LISTENER_ADDED = true;
    console.log("WA Extractor: Content Script Loaded.");
}

function injectProbe() {
    // Inject the probe script into the page context
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('src/injected/wpp_probe.js');
    script.onload = function () {
        this.remove();
    };
    (document.head || document.documentElement).appendChild(script);
}

// Inject immediately when content script loads so it's ready
injectProbe();

async function runAdvancedExtraction() {
    console.log("Starting Advanced Extraction...");

    // We communicate via window.postMessage
    return new Promise((resolve, reject) => {

        const listener = (event) => {
            if (event.source !== window) return;
            if (event.data.type === 'WA_EXTRACTOR_RESULT') {
                window.removeEventListener('message', listener);

                const result = event.data.payload;
                if (result.error) {
                    reject(result.error);
                } else if (result.success) {
                    processAndDownload(result.data, result.groupName);
                    resolve(result.data.length);
                } else {
                    reject("Unknown error from probe.");
                }
            }
        };

        window.addEventListener('message', listener);

        // Trigger
        window.postMessage({ type: 'WA_EXTRACTOR_RUN' }, '*');

        // Timeout
        setTimeout(() => {
            window.removeEventListener('message', listener);
            reject("Timeout waiting for WhatsApp internal data. Is the chat open?");
        }, 10000);
    });
}

function processAndDownload(data, groupName) {
    const getCountry = window.WA_EXTRACTOR && window.WA_EXTRACTOR.getCountry
        ? window.WA_EXTRACTOR.getCountry
        : (p) => "Unknown";

    const fields = [
        "country_code", "country_name", "phone_number", "formatted_phone",
        "is_my_contact", "saved_name", "public_name",
        "is_blocked", "labels",
        "last_msg_text", "last_msg_date", "last_msg_type", "last_msg_status"
    ];

    // CSV Header
    let csvContent = "data:text/csv;charset=utf-8," + fields.join(",") + "\n";

    const rows = data.map(item => {
        // Calculate country
        let cName = "Unknown";
        let cCode = "";

        // Only calculate if real number
        if (item.phone_number.startsWith('+')) {
            cName = getCountry(item.phone_number);
            cCode = item.phone_number.substring(1, 4);
        }

        return [
            cCode,
            cName,
            item.phone_number,
            item.formatted_phone,
            item.is_my_contact ? "Yes" : "No",
            item.saved_name,
            item.public_name,
            item.is_blocked ? "Yes" : "No",
            item.labels,
            item.last_msg_text,
            item.last_msg_date,
            item.last_msg_type,
            item.last_msg_status
        ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(",");
    });

    csvContent += rows.join("\n");

    // Sanitize group name for filename
    const safeName = (groupName || "whatsapp_contacts")
        .replace(/[^a-zA-Z0-9\s\-_]/g, '')
        .replace(/\s+/g, '_')
        .substring(0, 50);

    const filename = `${safeName}_contacts.csv`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
