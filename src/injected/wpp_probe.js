/**
 * WA Extractor Probe v3.0
 * Uses Webpack require to access internal WhatsApp Stores directly.
 * Based on patterns from WPPConnect/wa-js library.
 */

(function () {
    console.log("WA Extractor: Probe v3 initializing...");

    // --- Module Discovery ---
    let waRequire = null;

    function initWebpack() {
        if (waRequire) return true;

        try {
            if (window.webpackChunkwhatsapp_web_client) {
                window.webpackChunkwhatsapp_web_client.push([
                    ["wa_extractor_hook"],
                    {},
                    (req) => { waRequire = req; }
                ]);
                console.log("WA Extractor: Webpack hook installed.");
                return true;
            }
        } catch (e) {
            console.error("WA Extractor: Failed to hook Webpack:", e);
        }
        return false;
    }

    // --- Store Finder ---
    function findModule(filterFn) {
        if (!waRequire || !waRequire.m) return null;

        for (const id of Object.keys(waRequire.m)) {
            try {
                const mod = waRequire(id);
                if (mod && filterFn(mod)) {
                    return mod;
                }
            } catch (e) {
                // Module might not be importable
            }
        }
        return null;
    }

    function findStore() {
        // Look for the main Store object that has Chat, Contact, Msg collections
        return findModule((mod) => {
            if (mod.default && mod.default.Chat && mod.default.Contact && mod.default.Msg) {
                return true;
            }
            if (mod.Chat && mod.Contact && mod.Msg) {
                return true;
            }
            return false;
        });
    }

    function findContactStore() {
        // Look for ContactCollection (has getContact, find, etc.)
        return findModule((mod) => {
            const target = mod.default || mod;
            if (target && typeof target.get === 'function' && typeof target.find === 'function') {
                // Check if it looks like a contact collection
                if (target.length > 0) {
                    const first = target.models ? target.models[0] : target[0];
                    if (first && first.id && (first.pushname !== undefined || first.isMyContact !== undefined)) {
                        return true;
                    }
                }
            }
            return false;
        });
    }

    function findChatStore() {
        // Look for ChatCollection
        return findModule((mod) => {
            const target = mod.default || mod;
            if (target && typeof target.get === 'function' && typeof target.getActive === 'function') {
                return true;
            }
            // Alternative: check for getActiveChat
            if (target && typeof target.getActive === 'function') {
                return true;
            }
            return false;
        });
    }

    // --- Extraction Logic ---
    function scrape() {
        try {
            // 1. Initialize Webpack
            if (!initWebpack()) {
                return { error: "Could not hook into WhatsApp Webpack. Is the page fully loaded?" };
            }

            // 2. Find Current Chat via React (most reliable for "which chat am I looking at")
            const mainPanel = document.querySelector('#main');
            if (!mainPanel) {
                return { error: "Please open a group chat first." };
            }

            const reactKey = Object.keys(mainPanel).find(k => k.startsWith('__reactFiber$'));
            if (!reactKey) {
                return { error: "React Fiber not found." };
            }

            let fiber = mainPanel[reactKey];
            let chatData = null;
            let depth = 0;

            while (fiber && depth < 100) {
                const props = fiber.memoizedProps;
                if (props) {
                    if (props.chat) {
                        chatData = props.chat;
                        break;
                    }
                    if (props.conversation) {
                        chatData = props.conversation;
                        break;
                    }
                }
                fiber = fiber.return;
                depth++;
            }

            if (!chatData) {
                return { error: "Could not find chat data in React state." };
            }

            // 3. Get Group Participants
            const groupMeta = chatData.groupMetadata;
            if (!groupMeta) {
                return { error: "This doesn't appear to be a group chat." };
            }

            const participants = groupMeta.participants;
            if (!participants || participants.length === 0) {
                return { error: "No participants found in group metadata." };
            }

            const rawParticipants = participants._models || participants;

            // 4. Try to access ContactStore to resolve richer data
            let contactStore = null;
            try {
                const storeModule = findStore();
                if (storeModule) {
                    contactStore = storeModule.default ? storeModule.default.Contact : storeModule.Contact;
                }
            } catch (e) {
                console.warn("Could not find ContactStore:", e);
            }

            // Also try to find ChatStore for last message info
            let chatStore = null;
            try {
                const storeModule = findStore();
                if (storeModule) {
                    chatStore = storeModule.default ? storeModule.default.Chat : storeModule.Chat;
                }
            } catch (e) {
                console.warn("Could not find ChatStore:", e);
            }

            // 5. Extract each participant
            const extracted = rawParticipants.map(p => {
                let contact = p.contact || p;

                // Try to get richer contact from Store
                if (contactStore && p.id) {
                    try {
                        const storeContact = contactStore.get(p.id);
                        if (storeContact) {
                            contact = storeContact;
                        }
                    } catch (e) { }
                }

                // Helper
                const get = (k) => (contact[k] !== undefined ? contact[k] : "");

                // Phone Resolution
                let phone = "";
                let user = "";

                // Priority: wid > id > phoneNumber
                // Helper to safely extract user from various formats
                const extractUser = (val) => {
                    if (!val) return null;
                    if (typeof val === 'string') return val.split('@')[0];
                    if (typeof val === 'object' && val.user) return val.user;
                    if (typeof val === 'object' && val._serialized) return val._serialized.split('@')[0];
                    return null;
                };

                if (contact.wid && contact.wid.user) {
                    user = contact.wid.user;
                } else if (contact.id && contact.id.user) {
                    user = contact.id.user;
                    // Check if this is a LID
                    if (contact.id.server === 'lid') {
                        // Try to find real phone from phoneNumber field
                        const phoneUser = extractUser(contact.phoneNumber);
                        if (phoneUser) {
                            user = phoneUser;
                        } else if (p.id && p.id.user && p.id.server !== 'lid') {
                            user = p.id.user;
                        }
                    }
                } else if (contact.phoneNumber) {
                    user = extractUser(contact.phoneNumber) || "";
                }

                // Format phone
                if (user && /^\d+$/.test(user)) {
                    phone = "+" + user;
                } else if (user) {
                    phone = "Hidden/LID-" + user.substring(0, 8);
                } else {
                    phone = "Unknown";
                }

                // Names
                const pushname = get('pushname') || get('notifyName');
                const name = get('name') || get('displayName');
                const verifiedName = get('verifiedName');
                const formatted = get('formattedName');

                // Blocked
                const isBlocked = contact.isBlocked === true;

                // Labels
                const labels = get('labels') || [];

                // Last Message (try to get from private chat if exists)
                let lastMsg = { text: "", date: "", type: "", status: "" };

                if (chatStore && contact.id) {
                    try {
                        const privateChat = chatStore.get(contact.id);
                        if (privateChat && privateChat.lastReceivedKey) {
                            const lm = privateChat.lastReceivedKey;
                            // This gives us the key; actual message would need MsgStore
                            // For now, try simple lastMsg access
                            if (privateChat.msgs && privateChat.msgs.last()) {
                                const msgObj = privateChat.msgs.last();
                                lastMsg.text = msgObj.body || msgObj.caption || `[${msgObj.type}]`;
                                lastMsg.type = msgObj.type;
                                lastMsg.status = msgObj.ack;
                                if (msgObj.t) {
                                    lastMsg.date = new Date(msgObj.t * 1000).toLocaleString();
                                }
                            }
                        }
                    } catch (e) { }
                }

                return {
                    phone_number: phone,
                    formatted_phone: formatted || phone,
                    is_my_contact: !!get('isMyContact'),
                    saved_name: name || "",
                    public_name: pushname || verifiedName || "",
                    is_blocked: isBlocked,
                    labels: Array.isArray(labels) ? labels.join('; ') : "",
                    last_msg_text: lastMsg.text,
                    last_msg_date: lastMsg.date,
                    last_msg_type: lastMsg.type,
                    last_msg_status: lastMsg.status
                };
            });

            // Get group name
            const groupName = chatData.name || chatData.formattedTitle || groupMeta.subject || "WhatsApp_Group";

            return { success: true, data: extracted, groupName: groupName };

        } catch (e) {
            console.error("WA Extractor Probe Error:", e);
            return { error: "Probe Error: " + e.message };
        }
    }

    // --- Message Handler ---
    window.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'WA_EXTRACTOR_RUN') {
            console.log("WA Extractor: Received extraction request.");
            const result = scrape();
            window.postMessage({ type: 'WA_EXTRACTOR_RESULT', payload: result }, '*');
        }
    });

    console.log("WA Extractor: Probe v3 ready.");
})();
