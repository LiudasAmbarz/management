# Mock VMI EDS · GPM311 Vedlys

Mokomasis Lietuvos **Valstybinės mokesčių inspekcijos (EDS)** metinės pajamų mokesčio deklaracijos (**GPM311**) pildymo vedlio puslapis, sukurtas pagal oficialų VMI vaizdo įrašą ([Pajamų mokesčio deklaracijos pildymas vedliu](https://www.youtube.com/watch?v=1V5CNqUwW_g)), kad ant jo galėtumėte tiesiogiai prijungti ir testuoti savo **Chrome plėtinį** be Smart-ID prisijungimo.

---

## Kaip paleisti

1. **Tiesiog naršyklėje:** atidarykite `index.html` (veikia ir iš `file://`, ir per vietinį serverį, ir per GitHub Pages).
2. **Per vietinį serverį (jei reikia `http://localhost` plėtiniui):**
   ```powershell
   npx serve -l 8000
   # arba su Python:
   py -m http.server 8000
   ```
3. **Testų patikra:**
   ```bash
   node scripts/test-vmi.mjs
   ```

---

## Vedlio struktūra (pagal VMI vaizdo įrašą)

- `#pradzia` — Greitoji peržiūra vs. Vedlys + išskleidžiama **2025 m. pažymos kortelė**
- `#grupe-a` — **A Grupė:** Bendrieji duomenys, IBAN sąskaita, rezidento statusas, dalyvumas
- `#grupe-b` — **B Grupė:** Darbo pajamos (redaguojama lentelė + pridėjimas), NPD, Sodros išmokos
- `#grupe-c` — **C Grupė:** Individuali veikla (30 % išlaidos / faktinės) ir verslo liudijimas
- `#grupe-d` — **D Grupė:** Turto pajamos (NT, automobilis < 3 m., būsto nuoma)
- `#grupe-e` — **E Grupė:** Palūkanos, akcijos / ETF, dividendai
- `#grupe-f` — **F Grupė:** Kitos pajamos ir dovanos > 2 500 €
- `#grupe-g` — **G Grupė:** Lengvatos (studijų įmokos, gyvybės draudimas, III pakopos pensija)
- `#perziura` — Deklaracijos formavimas, loginių klaidų patikra ir peržiūra
- `#pateikta` — Priimta deklaracija, grąžintina suma arba apmokėjimas per VIISP (kodas `1441`)

---

## Chrome plėtinio integravimo taškai (`DOM hooks`)

Jūsų Chrome plėtinys gali lengvai nuskaityti, kuriame VMI žingsnyje yra vartotojas ir kokie jo skaičiai:

1. **URL hash ir `<body>` atributai:**
   - `window.location.hash`: `#pradzia`, `#grupe-a` … `#grupe-g`, `#perziura`, `#pateikta`
   - `document.body.dataset.vmiStep` (pvz. `"grupe-b"`) ir `document.body.dataset.vmiGroup` (`"0"`–`"9"`)
2. **Custom DOM įvykis:**
   ```js
   window.addEventListener('vmi:stepchange', (e) => {
     // e.detail = { step, group, summary }
   });
   ```
3. **Būsenos objektas:** `window.VMI_MOCK_STATE` (`{ step, profileId, taxpayer, summary }`)
4. **Laukų selektoriai:** kiekvienas įvesties laukas ir mygtukas turi aiškų `id` bei `data-vmi-field="..."` atributą (pvz. `[data-vmi-field="g-tuition-amount"]`, `[data-vmi-field="a-iban"]`, `[data-vmi-field="c-iv-revenue"]`).
