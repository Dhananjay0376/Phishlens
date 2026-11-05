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

// Run on page idle
if (document.readyState === 'complete') {
  flagSuspiciousLinks();
} else {
  window.addEventListener('load', flagSuspiciousLinks);
}
