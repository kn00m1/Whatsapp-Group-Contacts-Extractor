document.addEventListener('DOMContentLoaded', () => {
    const extractBtn = document.getElementById('extractBtn');
    const statusDiv = document.getElementById('status');

    extractBtn.addEventListener('click', async () => {
        // Set loading state
        extractBtn.classList.add('loading');
        extractBtn.disabled = true;
        statusDiv.textContent = '';
        statusDiv.className = '';

        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

            if (!tab.url.includes('web.whatsapp.com')) {
                showStatus('Please open WhatsApp Web first.', 'error');
                resetButton();
                return;
            }

            // Function to send message
            const sendMessage = () => {
                chrome.tabs.sendMessage(tab.id, { action: 'EXTRACT' }, (response) => {
                    if (chrome.runtime.lastError) {
                        const errorMsg = chrome.runtime.lastError.message;
                        if (errorMsg.includes("Receiving end does not exist")) {
                            // Injection fallback
                            injectScripts(tab.id).then(() => {
                                // Retry message once
                                chrome.tabs.sendMessage(tab.id, { action: 'EXTRACT' }, (resp2) => {
                                    handleResponse(resp2);
                                });
                            }).catch(err => {
                                showStatus('Injection failed: ' + err.message, 'error');
                                resetButton();
                            });
                        } else {
                            showStatus('Error: ' + errorMsg, 'error');
                            resetButton();
                        }
                    } else {
                        handleResponse(response);
                    }
                });
            };

            const handleResponse = (response) => {
                if (chrome.runtime.lastError) {
                    showStatus('Error: ' + chrome.runtime.lastError.message, 'error');
                    resetButton();
                    return;
                }
                if (response && response.status === 'STARTED') {
                    showStatus('Extraction complete! Check your downloads.', 'success');
                } else if (response && response.status === 'ERROR') {
                    showStatus('Error: ' + response.message, 'error');
                } else {
                    showStatus('Error: Unknown response from content script.', 'error');
                }
                resetButton();
            };

            sendMessage();

        } catch (err) {
            showStatus('Error: ' + err.message, 'error');
            resetButton();
        }
    });

    function showStatus(message, type) {
        statusDiv.textContent = message;
        statusDiv.className = type;
    }

    function resetButton() {
        extractBtn.classList.remove('loading');
        extractBtn.disabled = false;
    }

    async function injectScripts(tabId) {
        await chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ['src/utils/dom_selectors.js', 'src/utils/country_helper.js', 'src/content/content.js']
        });
    }
});
