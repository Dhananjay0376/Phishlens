/**
 * PhishLens Frontend — API Client
 * Wraps REST calls to FastAPI backend with error handling and typing.
 */

const BACKEND_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/$/, '') : '';
const API_BASE = `${BACKEND_URL}/api/v1`;

export async function checkHealth() {
  const res = await fetch(`${BACKEND_URL}/health`);
  if (!res.ok) throw new Error('Backend offline');
  return res.json();
}

export async function scanURL(url) {
  const res = await fetch(`${API_BASE}/scan/url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'URL scan request failed');
  }
  return res.json();
}

export async function scanEmail(text, url = null) {
  const res = await fetch(`${API_BASE}/scan/email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, url })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Email scan request failed');
  }
  return res.json();
}

export async function scanCombined(email_text, url = null) {
  const res = await fetch(`${API_BASE}/scan/combined`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email_text, url })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Combined multimodal scan failed');
  }
  return res.json();
}

export async function scanImage(file, url = null) {
  const formData = new FormData();
  formData.append('file', file);
  if (url && url.trim()) {
    formData.append('url', url.trim());
  }
  const res = await fetch(`${API_BASE}/scan/image`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Image scan request failed');
  }
  return res.json();
}

export async function fetchHistory(skip = 0, limit = 20, verdict = null) {
  let url = `${API_BASE}/history/?skip=${skip}&limit=${limit}`;
  if (verdict) url += `&verdict=${verdict}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to load scan history');
  return res.json();
}

export async function fetchStats() {
  const res = await fetch(`${API_BASE}/history/stats/summary`);
  if (!res.ok) throw new Error('Failed to load telemetry stats');
  return res.json();
}

export async function submitFeedback(scan_id, is_correct, comment = '') {
  const res = await fetch(`${API_BASE}/feedback/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scan_id, is_correct, comment })
  });
  if (!res.ok) throw new Error('Failed to submit analyst feedback');
  return res.json();
}

export async function testGmailConnection({ email, app_password }) {
  const res = await fetch(`${API_BASE}/gmail/test-connection`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, app_password })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Gmail connection test failed');
  }
  return res.json();
}

export async function scanGmailInbox({ email, app_password, max_emails = 5, unread_only = false, scan_links = true }) {
  const res = await fetch(`${API_BASE}/gmail/scan-inbox`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, app_password, max_emails, unread_only, scan_links })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to scan Gmail inbox');
  }
  return res.json();
}

export async function scanBatch(urls, concurrency = 5) {
  const res = await fetch(`${API_BASE}/scan/batch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ urls, concurrency })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Batch URL scan failed');
  }
  return res.json();
}

export async function scanBatchCsv(file, concurrency = 5) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${API_BASE}/scan/batch-csv?concurrency=${concurrency}`, {
    method: 'POST',
    body: form
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'CSV batch scan failed');
  }
  return res.json();
}

export async function fetchBrands() {
  const res = await fetch(`${API_BASE}/brands/`);
  if (!res.ok) throw new Error('Failed to load registered brands');
  return res.json();
}

export async function registerBrand({ brandName, portalUrl = '', logoFile = null }) {
  const form = new FormData();
  form.append('brand_name', brandName);
  if (portalUrl) form.append('portal_url', portalUrl);
  if (logoFile) form.append('logo_file', logoFile);
  const res = await fetch(`${API_BASE}/brands/register`, {
    method: 'POST',
    body: form
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to register custom brand');
  }
  return res.json();
}

