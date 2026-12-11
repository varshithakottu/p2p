// Chrome Extension Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('SignBridge Omni Extension installed successfully.');
});

// Message listener for tab communications
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SCAN_ACTIVE_TAB') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'EXECUTE_DOM_SCAN' }, (response) => {
          sendResponse(response);
        });
      }
    });
    return true; // Keep message channel open for async response
  }
});
