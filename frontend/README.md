# PhishLens — React Threat Intelligence Dashboard

> **Owner**: Krishna ([@krishna-notfound](https://github.com/krishna-notfound))  
> **Framework**: React 18 + Vite 5 + TailwindCSS  
> **Status**: Completed  

---

## 🎨 Features

- **Multi-Modal Threat Scanner**: Input single URLs, raw email headers/text, or execute combined parallel inference.
- **Dynamic Risk Gauge**: Visual SVG meter indicating risk percentages with automatic color transitions (`SAFE` / `SUSPICIOUS` / `PHISHING`).
- **Explainable AI Indicators**: Checklist of triggered heuristics (e.g. brand impersonation, credential harvesting forms, typosquatted TLDs).
- **Diagnostics Drawer**: Collapsible raw JSON inspector with one-click copy to clipboard.
- **Persistent Telemetry Logs**: Audit history table querying the SQLite database with pagination and verdict filters.
- **Analyst Feedback Dialog**: Modal for reporting false positives and submitting accuracy feedback.
- **Interactive Demos**: One-click prefill buttons for live interview presentations.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation & Development
```bash
cd frontend

# Install dependencies
npm install

# Start development server on port 3000
npm run dev
```

Open `http://localhost:3000` in your browser. API requests are automatically proxied to the backend at `http://localhost:8000`.

### Production Build
```bash
npm run build
```
Generates optimized static assets inside `frontend/dist/`.
