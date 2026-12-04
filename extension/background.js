/**
 * PhishLens Chrome Extension — Service Worker
 * Intercepts tab navigation and communicates with PhishLens backend.
 */

const API_ENDPOINT = 'http://localhost:8000/api/v1/scan/url';
const CACHE_TTL_MS = 5 * 60 * 1000;
const urlCache = new Map();
const inFlight = new Map();

chrome.runtime.onInstalled.addListener(() => {
  console.log('PhishLens Extension installed and active.');
});

function isScannableUrl(url) {
  if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) return false;
  try {
    const host = new URL(url).hostname;
    return host !== 'localhost' && host !== '127.0.0.1';
  } catch {
    return false;
  }
}

function updateBadge(tabId, verdict) {
  const styles = {
    PHISHING: { text: '!', color: '#EF4444' },
    SUSPICIOUS: { text: '?', color: '#F59E0B' },
    SAFE: { text: 'OK', color: '#10B981' }
  };
  const cfg = styles[verdict] || { text: '', color: '#6B7280' };
  chrome.action.setBadgeText({ tabId, text: cfg.text }).catch(() => {});
  chrome.action.setBadgeBackgroundColor({ tabId, color: cfg.color }).catch(() => {});
}

async function scanUrl(url, force = false) {
  if (!force) {
    const cached = urlCache.get(url);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return cached.data;
    }
  }
  if (inFlight.has(url)) {
    return inFlight.get(url);
  }

  const req = fetch(API_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  })
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      urlCache.set(url, { data, ts: Date.now() });
      return data;
    })
    .finally(() => {
      inFlight.delete(url);
    });

  inFlight.set(url, req);
  return req;
}

// Real-time automatic scan on page navigation
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !isScannableUrl(tab?.url)) return;

  scanUrl(tab.url)
    .then((data) => {
      updateBadge(tabId, data.verdict);
      if (data.verdict === 'PHISHING' || data.verdict === 'SUSPICIOUS') {
        chrome.tabs.sendMessage(tabId, { action: 'showWarningBanner', data }).catch(() => {});
      }
    })
    .catch(() => {
      chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {});
    });
});

// Message listener from popup or content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scanCurrentUrl') {
    scanUrl(request.url, Boolean(request.force))
      .then((data) => {
        if (request.tabId) updateBadge(request.tabId, data.verdict);
        sendResponse({ success: true, data });
      })
      .catch((err) => sendResponse({ success: false, error: err.message }));
    return true; // Keep message channel open for async response
  }
});
