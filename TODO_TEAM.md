# Team Action Plan Before 12:40 Sharp

Everything core is built and working. Here is what each of the **4 teammates** should do right now so you hit **12:40 submission** smoothly (plus tomorrow's **12:00 video**).

---

## Dev 1 — Chrome Extension & Real VMI DOM Polish
- [ ] Pull the repo locally and load `extension/` via `chrome://extensions` (**Developer mode -> Load unpacked**).
- [ ] Log into real `deklaravimas.vmi.lt` on **your own** laptop (never screen-share personal data!) and check whether `extension/content.js` field selectors (`tagVmiFieldsIfPresent()`) catch real GPM311 inputs — add extra Lithuanian label keywords if needed, then run `bash scripts/sync-extension.sh` if touching `shared/*`.
- [ ] Optionally update `extension/popup.js` line 55 with your actual live demo URL (e.g., GitHub Pages URL).

## Dev 2 — Live Hosting & Live AI Key Setup
- [ ] Turn on **GitHub Pages** on `LiudasAmbarz/management` (`Settings -> Pages -> Branch: main -> / (root)`) so judges & classmates can open the sandbox on their phones/laptops in 1 click without cloning.
- [ ] Grab a free **Gemini API key** (from Google AI Studio) to showcase **Live AI mode** during the pitch (keep Smart Demo AI as automatic safety fallback — never commit API keys to Git!).

## Dev 3 — Course Model & Pitch Proof Check
- [ ] Walk through **Tab 4: Course Model Live** and verify every number and copy matches your course slides:
  - **Value Proposition Canvas** (Jobs, Pains, Gains)
  - **Customer Segments ("Who Pays?")** pricing assumptions (`€2.50/student/yr` Uni vs `€6/junior/yr` Employer)
  - **Rogers' Adoption Factors** (test clicking through the app so `5/5 Demonstrated Live` lights up cleanly during demo!)
- [ ] Prepare the 3-bullet explanation of why **VMI (annual hero)** + **Payslip & BNPL (monthly habit)** solves Rogers' *Compatibility & Trialability*.

## Dev 4 — Rapid User Testing (3–5 Classmates) & 12:40 Submission
- [ ] By **12:00**, sit 3–5 fellow students in front of the live link (give **zero** instructions!).
- [ ] Let them switch a persona on VMI GPM311, click **Ask Dad**, and check a BNPL offer.
- [ ] Record their **real** Clarity (1–5), Would Use (1–5), and 1-sentence feedback directly in **Tab 4 -> 4. Rapid Prototyping & Real User Testing Log**, then click **Export JSON/CSV** to back up your evidence!
- [ ] Submit the hackathon form **by 12:30** (buffer before the **12:40 sharp lock**).

---

## Tomorrow (10 Dec, 12:00) — "Topic 10 Hackathon: Video" Quick Script (60–90s)
1. **0:00–0:15 (Pain):** Student opens VMI EDS / first payslip / €29/mo BNPL couch and freezes.
2. **0:15–0:35 (Magic):** Money Dad pops up at bottom-right, cracks a dad joke, highlights the NPD trap & tuition refund (`+€320`), and answers a live AI question.
3. **0:35–0:55 (Habit + Payslip/BNPL):** Quick flash of Payslip Neto breakdown & "34 kebabs lost" BNPL detector.
4. **0:55–1:15 (Course Model Live):** Show **Tab 4** working in-app (Value Prop Canvas + Who Pays University/Employer toggle + 5/5 Rogers + real classmate test quotes).
