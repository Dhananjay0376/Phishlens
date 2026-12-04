/**
 * PhishLens Chrome Extension — Content Script
 * Scans page DOM for links using suspicious TLDs or IP addresses.
 */

const SUSPICIOUS_TLDS = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top'];

function flagSuspiciousLinks() {
  const links = document.querySelectorAll('a[href]');
  links.forEach((link) => {
    try {
      const url = new URL(link.href);
      const host = url.hostname.toLowerCase();
      const isSusp = SUSPICIOUS_TLDS.some((tld) => host.endsWith(tld));
      const isIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(host);

      if (isSusp || isIp) {
        link.style.borderBottom = '2px dashed #EF4444';
        link.title = 'PhishLens Warning: Suspicious host detected';
      }
    } catch (e) {
      // Ignore relative or invalid URLs
    }
  });
}

function showWarningBanner(data) {
  if (document.getElementById('phishlens-warning-banner')) return;

  const isPhishing = data.verdict === 'PHISHING';
  const scorePct = Math.round((data.final_score || 0) * 100);
  const topSignal = (data.triggered_signals && data.triggered_signals[0]) || 'Suspicious visual or lexical indicators detected';

  const banner = document.createElement('div');
  banner.id = 'phishlens-warning-banner';
  banner.style.cssText = [
    'position:fixed', 'top:0', 'left:0', 'right:0', 'z-index:2147483647',
    `background:${isPhishing ? '#991B1B' : '#92400E'}`,
    'color:#FFFFFF', 'padding:10px 16px', 'font-family:system-ui,sans-serif',
    'font-size:13px', 'display:flex', 'align-items:center', 'justify-content:space-between',
    'box-shadow:0 4px 12px rgba(0,0,0,0.35)', 'border-bottom:2px solid rgba(255,255,255,0.25)'
  ].join(';');

  const text = document.createElement('span');
  text.textContent = `PhishLens ${data.verdict} (${scorePct}%): ${topSignal}`;

  const closeBtn = document.createElement('button');
  closeBtn.textContent = 'Dismiss';
  closeBtn.style.cssText = 'background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:12px;margin-left:12px;';
  closeBtn.addEventListener('click', () => banner.remove());

  banner.appendChild(text);
  banner.appendChild(closeBtn);
  document.documentElement.prepend(banner);
}

chrome.runtime.onMessage.addListener((request) => {
  if (request.action === 'showWarningBanner' && request.data) {
    showWarningBanner(request.data);
  }
});

// Run on page idle
if (document.readyState === 'complete') {
  flagSuspiciousLinks();
} else {
  window.addEventListener('load', flagSuspiciousLinks);
}
