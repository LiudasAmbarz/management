# Money Dad · Deklaracijos treniruoklis

A practice version of the Lithuanian annual income tax declaration (GPM311), with **Money Dad** living in the corner of the screen. He walks first-timers through every step, explains the tax words, cracks dad jokes, and won't let you move on with a mistake in the form: he pulls his belt off and cracks it.

> **This is a training simulator, not VMI.** Nothing is sent anywhere. All data is example data; don't type in your real personal code or bank account. File your real declaration only on the official VMI website.

Student project for the challenge *"Money basics nobody taught us"*.

## Try it

It's a plain web page: no build step, no install.

- **Locally:** serve the folder and open it in a browser, for example
  ```
  npx serve .
  ```
  then open the address it prints. (Opening `index.html` straight from disk works too, but browsers block the sounds that way.)
- **Online:** turn on GitHub Pages for this repo (*Settings → Pages → Deploy from branch → main / root*) and share the link.

## What Dad does

- **Welcomes you** with three choices: start the wizard, a 4-question quiz ("Do I even need to file?"), or a glossary of tax words in plain language.
- **Coaches every step** (start, groups A–G, review, submitted) using your live numbers: your gross income, tax-free amount (NPD), tuition deduction, and the final refund or amount to pay.
- **Reacts to your answers**: e.g. picking "No" for tuition ("Don't leave money on the table, kiddo"), choosing self-employment, gifts, rent, sick pay, or leaving the IBAN empty.
- **Checks every field** and blocks "Next", the step menu and "Submit" while anything is wrong:
  - Group A: full name (letters only), personal code (11 digits, real birth date, correct check digit), email, phone (+370 or 8 + 8 digits), IBAN (LT + 18 digits with a valid checksum).
  - Group B: every employer needs a name and income above 0; tax withheld can't exceed income; sick-pay amounts if you said "Yes".
  - Groups C–G: answered "Yes"? Then the amount must be above 0. No letters, negative numbers or more than 2 decimals anywhere. Withheld tax can't exceed the income, expenses can't exceed revenue, tuition needs the school name.
  - Mistakes get a red outline and a short note under the field. Dad grunts, cracks his belt (with sound) and says what's wrong. Fix it and the belt goes back on.
- **Belt meter**: good moves loosen Dad's belt, mistakes tighten it (he goes red and sweats).
- **Click Dad** for a random money joke or tip.
- **LT | EN** switch and a 🔊 mute button at the bottom of his speech bubble. "Ne dabar, tėti" hides him for an hour.

## Files

| File | What it is |
|---|---|
| `index.html` | The trainer page: the GPM311 wizard. |
| `vmi.css` | Styles for the wizard. |
| `vmi.js` | Wizard logic: steps, test profiles, tax calculation, review and "submit". |
| `strings.js` | Dad's general texts in Lithuanian and English (jokes, quiz, glossary). |
| `coach-strings.js` | Dad's step-by-step coaching, reactions and field-check messages (LT + EN). |
| `dad.js` | Dad himself: drawing, speech bubble, coaching, field checks, belt, sounds. |
| `whip.mp3` | Belt crack sound. |
| `voice-en-whip.mp3` | Dad's recorded English voice for the six "belt" lines. |

## How Dad hooks into the wizard

`dad.js` doesn't change the wizard; it listens to it:

- `window` event **`vmi:stepchange`** with `detail = { step, group, summary }`. Step ids: `pradzia`, `grupe-a` … `grupe-g`, `perziura`, `pateikta`. `summary` holds the live numbers (`empGross`, `annualNpd`, `npdRecalcDiff`, `claimedLengvata`, `lengvataTaxSaved`, `balance`, `status` = `refund` | `due` | `zero`).
- **`window.VMI_MOCK_STATE`** for the current numbers, and `data-vmi-field` attributes on the inputs.
- Navigation buttons (`#btn-step-next`, `#btn-quick-review`, the step menu) are checked before the wizard sees the click; if a group has mistakes, the click is stopped.

## Sounds and voice

- On a mistake: a short synthesized grunt, then two cracks from `whip.mp3`, then Dad's voice line (English only for now).
- The voice lines all sit in one file; their start and end times are in `VOICE` near the top of the sound section in `dad.js`. To add Lithuanian, record the same lines, add the file, and add an `lt` entry with its times.

## Test data

The page has three test profiles (top of the wizard): **refund** (student with tuition), **due** (two employers, NPD recalculated) and **self-employed**. Their personal codes and IBANs are made-up but pass the real checksums, so an untouched form goes through without Dad complaining.

## For testers and the team

Dad keeps a log of what happened in this browser only (nothing is sent). In the browser console:

```js
MoneyDad.log()    // what Dad showed and what you clicked
MoneyDad.reset()  // start fresh
MoneyDad.tip()    // show a random tip
```

## Disclaimer

Tax facts are simplified for practice and based on the 2025 tax year (GPM 20 %, tax-free amount formula, 20 % back on tuition, filing deadline 1 May, in 2026 moved to 4 May). Money Dad is not VMI and is not tax advice. Not affiliated with Valstybinė mokesčių inspekcija.
