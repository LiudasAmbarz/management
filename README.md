# Money Dad (Tėtis Finance) — F4 Hackathon MVP

**Money Dad** is a Chrome extension and interactive Lithuanian money sandbox built for the **F4 Challenge (*"Money basics nobody taught us"*)**.

A warm, joke-cracking Lithuanian dad sits at the bottom-right of your browser (`deklaravimas.vmi.lt`, job offer/payslip portals, and our safe no-login sandbox) to walk young earners step-by-step through:
1. **VMI Tax Declaration (GPM311 Practice Sandbox)** — spot mid-year NPD traps when switching jobs, claim 20% university tuition refunds (*lengvata*), and calculate *Individuali veikla* (30% assumed expenses).
2. **First Payslip & Job Offer Decoder** — verified 2026 Lithuanian payroll formulas (`MMA €1,153`, `max NPD €747`, `20% GPM`, `6.98% PSD`, `12.52% VSD`, optional `3% II-pillar`).
3. **BNPL & First Flat Reality Check** — unmask hidden effective APR on `"€29/month!"` financing, compare against inflation & 7% 10-year compounding, and check whether rent + winter *šildymas* fits your real *Neto*.
4. **Ask Dad AI (Dual-Mode)** — works out-of-the-box via a context-aware Smart Demo AI that reads your live numbers, AND supports live **Google Gemini**, **OpenAI**, **OpenRouter**, or a zero-dependency Node proxy (`server/proxy.js`).
5. **Course Model Built Into the App** — live **Value Proposition Canvas**, **Customer Segments ("Who Pays?")** ROI model (`Student Free` / `University` / `Employer HR`), real-time **Rogers' Diffusion of Innovations** tracker, and a **Rapid Prototyping User-Testing Log** with JSON/CSV export.

---

## Quick Start (Web Sandbox)

No build tools or `npm install` needed:

```bash
# Serve locally (recommended)
python3 -m http.server 8000
# Open http://localhost:8000
```

Or enable **GitHub Pages** on `LiudasAmbarz/management` (`Settings -> Pages -> Deploy from branch: main / (root)`) for an instant public demo URL!

---

## Load the Chrome Extension (Unpacked MV3)

1. Make sure `extension/shared/` is synced (already synced; re-run `bash scripts/sync-extension.sh` if you edit `shared/*`).
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `extension/` folder inside this repository.
5. Visit `https://deklaravimas.vmi.lt`, `https://www.vmi.lt`, or open the popup to jump straight into the Practice Sandbox.

---

## Enable Live LLM AI ("Ask Dad")

**Option A — In-browser (fastest for hackathon demo):**
1. Click **Money Dad** at the bottom-right -> click the **⚙ Settings** gear icon.
2. Select **Google Gemini API** (or OpenAI / OpenRouter).
3. Paste your API key (saved only in your browser's `localStorage` / `chrome.storage.local` — never committed to GitHub) and click **Test Connection**.

**Option B — Optional Local Node Proxy (`server/proxy.js`):**
```bash
GEMINI_API_KEY="your-key-here" node server/proxy.js
# Listening on http://localhost:8787
```
Then choose **Local Proxy (`http://localhost:8787`)** in Money Dad's Settings modal.

---

## Verify Math & Sync

```bash
bash scripts/sync-extension.sh
node scripts/test-math.mjs
```

> *Disclaimer: Money Dad is an educational guide based on 2026 Lithuanian tax/payroll parameters. Always confirm official figures on `vmi.lt` before submitting real tax filings.*
