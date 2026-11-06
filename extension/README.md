# PhishLens — Chrome Browser Extension

> **Owner**: Krishna ([@krishna-notfound](https://github.com/krishna-notfound))  
> **Manifest Version**: V3  
> **Status**: Completed  

---

## 🚀 Overview

The **PhishLens Chrome Extension** brings automated multi-modal threat analysis directly to the browser:
- Automatically reads the active browser tab's URL.
- Queries the local PhishLens FastAPI backend (`/api/v1/scan/url`).
- Displays a real-time risk gauge (`SAFE`, `SUSPICIOUS`, `PHISHING`) and triggered explainability signals.
- Underlines suspicious phishing TLDs and IP-based links directly in the webpage DOM.

---

## 🛠️ How to Install in Chrome

1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** toggle in the top-right corner.
3. Click **Load unpacked**.
4. Select the `extension/` directory inside this repository (`d:\PhishLens\extension`).
5. The **PhishLens Protection** shield icon will appear in your Chrome toolbar!
