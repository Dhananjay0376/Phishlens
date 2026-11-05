/**
 * PhishLens Chrome Extension — Service Worker
 * Intercepts tab navigation and communicates with PhishLens backend.
 */

const API_ENDPOINT = 'http://localhost:8000/api/v1/scan/url';

chrome.runtime.onInstalled.addListener(() => {
  console.log('PhishLens Extension installed and active.');
});

// Message listener from popup or content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scanCurrentUrl') {
    fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: request.url })
    })
      .then((res) => res.json())
      .then((data) => sendResponse({ success: true, data }))
      .catch((err) => sendResponse({ success: false, error: err.message }));
    return true; // Keep message channel open for async response
  }
});
