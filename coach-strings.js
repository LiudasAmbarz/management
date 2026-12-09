// Money Dad on the declaration trainer: text for each wizard step and for reactions to answers.
// Adds to MONEYDAD_STR from strings.js. {gross}, {npd}, {diff}, {lengvata}, {saved}, {amount} are filled in live.
(function () {
  const add = {
    en: {
      introQuip: [
        "Hi kiddo! I'm Money Dad. Let's fill in your first tax declaration together. It's a practice run, so mistakes are free.",
        "Tax declaration time! Grab a coffee. I'll sit right here in the corner and explain everything.",
      ],
      introFact: 'This trainer copies how the annual income declaration (<b>GPM311</b>) is filled in step by step. Nothing you type leaves this page. I\'ll pop up at every step with what matters, and I\'ll react if something looks off.',
      start: "Let's start",
      nextStep: 'Next step →',
      steps: {
        'pradzia': {
          q: 'Step zero: the certificate card. It\'s what employers, Sodra, your university and banks already told the tax office about you.',
          f: 'Open <b>“Peržiūrėti 2025 metų pažymos kortelę”</b> and check that it matches your payslips. Only had a salary and nothing to add? <b>Quick review</b> is enough. Paid for studies or had other income? Use the <b>wizard</b>, which is the button I\'d press.',
        },
        'grupe-a': {
          q: 'Group A: who you are and where your money goes. Check your IBAN twice. I check it three times. Experience.',
          f: 'Your refund is paid into this <b>IBAN</b>. One wrong digit and the money goes on an adventure without you. “Permanent resident of Lithuania?” For most students the answer is <b>Yes</b>.',
        },
        'grupe-b': {
          q: 'Group B: your salary. This is where NPD lives, my favourite three-letter word after “GPM”.',
          f: 'Employers reported <b>{gross}</b> gross. Your yearly tax-free amount (<b>NPD</b>) is <b>{npd}</b>: that part of your income isn\'t taxed. If your employer applied too little NPD during the year (no NPD request, or you only worked part of the year), that\'s where a refund comes from.',
          warn: '<br><b>Heads up:</b> after the NPD is recalculated, about <b>{diff}</b> more tax is due on your salary than was withheld. That usually happens when two employers both applied NPD.',
        },
        'grupe-c': {
          q: 'Group C: self-employment. Not a freelancer? Click “Ne” and move on. Fastest step of your life.',
          f: 'If you worked on an individual-activity certificate (coding, design, tutoring), the simplest option is <b>30% expenses without receipts</b>. In 2025, profit up to €20,000 is taxed at 5%.',
        },
        'grupe-d': {
          q: 'Group D: property. Sold a flat? No? Then your answer is the same as mine when Mom asks who ate the cake: “No.”',
          f: 'Rent from private people and selling things you owned only a short time are taxed at 15%. Didn\'t sell or rent anything out? It\'s “Ne” everywhere.',
        },
        'grupe-e': {
          q: 'Group E: investments. If you have stocks or ETFs, this is the moment of truth.',
          f: 'Up to <b>€500</b> of bank interest and up to €500 of profit from selling shares or ETFs per year is tax-free. P2P lending interest is taxed from the first euro (15%).',
        },
        'grupe-f': {
          q: 'Group F: gifts. Money from Grandma? Good news, kiddo.',
          f: 'Gifts from <b>close relatives</b> (parents, grandparents, siblings) aren\'t taxed and don\'t go here. From anyone else, up to €2,500 a year is tax-free. Above that, 15%.',
        },
        'grupe-g': {
          q: 'Group G: my favourite! This is where the state gives YOU money.',
          f: 'Paid for your studies yourself? Enter the amount and get <b>20%</b> back. Right now the deduction is <b>{lengvata}</b>, which lowers your tax by <b>{saved}</b>.',
        },
        'perziura-refund': {
          q: 'Drumroll… you get {amount} back! My belt is loosening already.',
          f: 'Check the summary, tick the confirmation box and submit. The money goes to the IBAN from group A.',
        },
        'perziura-due': {
          q: 'Hmm. You need to pay {amount}. Don\'t worry: better now than with late fees.',
          f: 'Pay it by the deadline (in 2026 that\'s 4 May, because 1 May is a holiday). Tick the confirmation box and submit first.',
        },
        'perziura-zero': {
          q: 'A draw! Nobody owes anybody. Like my chess games with the neighbour.',
          f: 'Tick the confirmation box and submit. Done.',
        },
        'pateikta': {
          q: 'Submitted! I\'m so proud I nearly took my belt off. Nearly.',
          f: 'One more thing: with form <b>FR0512</b> you can give <b>1.2%</b> of your income tax to a good cause. It costs you nothing. See you here next spring, kiddo.',
          due: '<br>Don\'t forget to pay <b>{amount}</b> by the deadline.',
        },
      },
      react: {
        'g-tuition-no': 'You really didn\'t pay for your studies? If you paid yourself, that\'s 20% back. Don\'t leave money on the table, kiddo.',
        'a-resident-no': 'Not a permanent resident? If you live in Lithuania, the answer is almost certainly “Taip”. Otherwise you lose the NPD and the deductions.',
        'c-iv-yes': 'A freelancer! Pick 30% expenses: no receipts to collect. Your desk drawer says thank you.',
        'e-int-yes': 'Interest! Up to €500 from bank deposits is tax-free. Just like my jokes.',
        'f-gift-yes': 'If the gift was from your parents or grandparents, it doesn\'t go here. Only gifts from others above €2,500.',
        'd-rent-yes': 'Renting out a flat? 15% tax on the rent. And be a nice landlord.',
        'b-sodra-yes': 'Were you sick? Sickness benefits are taxed at 15%, usually already withheld.',
        'iban-empty': 'No IBAN, no refund. Type your account number in. Yourself: I don\'t touch keyboards.',
        'confirm-missing': 'The checkbox, kiddo! Nothing gets submitted without it.',
        'profile': 'New test profile! Fresh numbers, same old dad. Let\'s go again.',
        'print': 'Printing is off in this trainer. In real life you\'d download the PDF here. Take a screenshot, I won\'t tell.',
        'tuition-added': 'Tuition added: {saved} less tax! Belt loosened a notch.',
      },
    },

    lt: {
      introQuip: [
        'Labas, vaike! Aš – Money Dad. Kartu užpildysim tavo pirmą deklaraciją. Čia treniruotė, tad klaidos nemokamos.',
        'Laikas deklaruoti! Įsipilk kavos. Sėdėsiu čia, kampe, ir viską paaiškinsiu.',
      ],
      introFact: 'Šis treniruoklis atkartoja, kaip žingsnis po žingsnio pildoma metinė pajamų deklaracija (<b>GPM311</b>). Niekas, ką įvesi, iš šio puslapio neišeina. Kiekviename žingsnyje pasakysiu, kas svarbu, ir sureaguosiu, jei kas atrodys keistai.',
      start: 'Pradėkim',
      nextStep: 'Kitas žingsnis →',
      steps: {
        'pradzia': {
          q: 'Nulinis žingsnis: pažymos kortelė. Tai, ką apie tave jau pranešė darbdaviai, Sodra, universitetas ir bankai.',
          f: 'Atsidaryk <b>„Peržiūrėti 2025 metų pažymos kortelę“</b> ir patikrink, ar sutampa su algalapiais. Turėjai tik algą ir nieko nepridėsi? Užtenka <b>greitosios peržiūros</b>. Mokėjai už studijas ar turėjai kitų pajamų? Rinkis <b>pildymą vedliu</b> – aš spausčiau būtent jį.',
        },
        'grupe-a': {
          q: 'A grupė: kas tu ir kur keliaus pinigai. IBAN patikrink du kartus. Aš tikrinu tris – patirtis.',
          f: 'Permoka grįš į šią <b>IBAN</b> sąskaitą. Vienas klaidingas skaitmuo – ir pinigai iškeliaus į nuotykius be tavęs. Ar esi nuolatinis Lietuvos gyventojas? Daugumai studentų atsakymas – <b>Taip</b>.',
        },
        'grupe-b': {
          q: 'B grupė: tavo alga. Čia gyvena NPD – mano mėgstamiausias trijų raidžių žodis po „GPM“.',
          f: 'Darbdaviai pranešė <b>{gross}</b> bruto pajamų. Tavo metinis neapmokestinamasis pajamų dydis (<b>NPD</b>) – <b>{npd}</b>: tiek pajamų neapmokestinama. Jei per metus darbdavys pritaikė per mažai NPD (nepateikei prašymo ar dirbai ne visus metus), būtent čia atsiranda permoka.',
          warn: '<br><b>Dėmesio:</b> perskaičiavus NPD, nuo algos priklauso apie <b>{diff}</b> daugiau GPM nei buvo išskaičiuota. Dažnai taip nutinka, kai NPD taikė du darbdaviai.',
        },
        'grupe-c': {
          q: 'C grupė: individuali veikla. Nesi freelanceris? Spausk „Ne“ ir eik toliau. Greičiausias žingsnis tavo gyvenime.',
          f: 'Jei dirbai pagal individualios veiklos pažymą (programavai, kūrei dizainą, korepetavai), paprasčiausia rinktis <b>30 % išlaidų be dokumentų</b>. 2025 m. pelnui iki 20 000 € taikomas 5 % GPM.',
        },
        'grupe-d': {
          q: 'D grupė: turtas. Pardavei butą? Ne? Tada tavo atsakymas toks pat kaip mano, kai mama klausia, kas suvalgė pyragą: „Ne“.',
          f: 'Nuomos pajamos iš gyventojų ir trumpai turėto turto pardavimas apmokestinami 15 %. Nieko nepardavei ir nenuomojai? Visur – „Ne“.',
        },
        'grupe-e': {
          q: 'E grupė: investicijos. Jei turi akcijų ar ETF, tai tiesos valanda.',
          f: 'Iki <b>500 €</b> indėlių palūkanų ir iki 500 € akcijų ar ETF pardavimo pelno per metus neapmokestinama. P2P skolinimo palūkanos apmokestinamos nuo pirmo euro (15 %).',
        },
        'grupe-f': {
          q: 'F grupė: dovanos. Pinigai iš močiutės? Geros naujienos, vaike.',
          f: 'Dovanos iš <b>artimų giminaičių</b> (tėvų, senelių, brolių ir seserų) neapmokestinamos ir čia nerašomos. Iš kitų – iki 2 500 € per metus neapmokestinama, daugiau – 15 %.',
        },
        'grupe-g': {
          q: 'G grupė: mano mėgstamiausia! Čia valstybė pinigus duoda TAU.',
          f: 'Pats mokėjai už studijas? Įrašyk sumą ir atgausi <b>20 %</b>. Dabar pritaikyta lengvata – <b>{lengvata}</b>, ji sumažina GPM <b>{saved}</b>.',
        },
        'perziura-refund': {
          q: 'Būgnų tratėjimas… tau grįžta {amount}! Diržas jau atsileidžia.',
          f: 'Patikrink suvestinę, pažymėk patvirtinimo varnelę ir pateik. Pinigai keliaus į A grupėje nurodytą IBAN.',
        },
        'perziura-due': {
          q: 'Hmm. Reikės primokėti {amount}. Nesijaudink – geriau dabar nei su delspinigiais.',
          f: 'Sumokėk iki termino (2026 m. – gegužės 4 d., nes gegužės 1-oji – šventė). Pirmiausia pažymėk varnelę ir pateik deklaraciją.',
        },
        'perziura-zero': {
          q: 'Lygiosios! Niekas niekam neskolingas. Kaip mano šachmatų partijos su kaimynu.',
          f: 'Pažymėk patvirtinimo varnelę ir pateik. Viskas.',
        },
        'pateikta': {
          q: 'Pateikta! Taip didžiuojuosi, kad vos nenusiėmiau diržo. Vos.',
          f: 'Dar vienas dalykas: formoje <b>FR0512</b> gali skirti <b>1,2 %</b> pajamų mokesčio geram tikslui. Tau tai nieko nekainuoja. Iki kito pavasario, vaike.',
          due: '<br>Nepamiršk iki termino sumokėti <b>{amount}</b>.',
        },
      },
      react: {
        'g-tuition-no': 'Tikrai nemokėjai už studijas? Jei mokėjai pats – tai 20 % atgal. Nepalik pinigų ant stalo, vaike.',
        'a-resident-no': 'Ne nuolatinis gyventojas? Jei gyveni Lietuvoje, atsakymas beveik tikrai „Taip“. Kitaip prarasi NPD ir lengvatas.',
        'c-iv-yes': 'Freelanceris! Rinkis 30 % išlaidas – jokių kvitų rinkimo. Tavo stalčius sako ačiū.',
        'e-int-yes': 'Palūkanos! Iki 500 € iš indėlių neapmokestinama. Kaip ir mano juokeliai.',
        'f-gift-yes': 'Jei dovana iš tėvų ar senelių – čia jos nerašyk. Tik dovanas iš kitų, viršijančias 2 500 €.',
        'd-rent-yes': 'Nuomoji butą? 15 % GPM nuo nuomos. Ir būk geras nuomotojas.',
        'b-sodra-yes': 'Sirgai? Ligos išmokos apmokestinamos 15 %, dažniausiai jau išskaičiuota.',
        'iban-empty': 'Be IBAN – jokios permokos. Įvesk sąskaitos numerį. Pats: aš prie klaviatūrų nelendu.',
        'confirm-missing': 'Varnelė, vaike! Be jos niekas nepateikiama.',
        'profile': 'Naujas testavimo profilis! Nauji skaičiai, tas pats senas tėtis. Važiuojam iš naujo.',
        'print': 'Šiame treniruoklyje spausdinimas išjungtas. Tikrame gyvenime čia atsisiųstum PDF. Padaryk ekrano nuotrauką – niekam nesakysiu.',
        'tuition-added': 'Studijos įrašytos: GPM mažesnis {saved}! Diržas atsileido viena skylute.',
      },
    },
  };
  // Field checks: Dad blocks the way to the next group and cracks his belt.
  add.en.check = {
    whip: [
      'STOP right there! Not one step further with that in the form.',
      'Oh no you don\'t. The belt is coming off.',
      'Hold it! VMI would bounce this, and so do I.',
      'Kid. KID. Look at this form. The belt has spoken.',
    ],
    crack: 'CRACK!',
    intro: 'Fix this and I\'ll let you through:',
    more: '…and {n} more.',
    showMe: 'Show me where',
    gotIt: 'Fixing it, Dad',
    fixed: 'Now that\'s a proper form. Belt goes back on. Onward!',
    submitBlocked: 'Not submitting with mistakes in it. Back to {group}!',
    errors: {
      required: '{field}: can\'t be empty.',
      nameFormat: '{field}: write your first and last name, letters only.',
      codeFormat: '{field}: must be exactly 11 digits (e.g. 39905120005).',
      codeDate: '{field}: the date inside the code (digits 2–7) isn\'t a real date.',
      codeCheck: '{field}: the last (check) digit doesn\'t add up. One digit is probably mistyped.',
      email: '{field}: that doesn\'t look like an email (name@domain.lt).',
      phone: '{field}: use +370 and 8 digits, e.g. +370 600 00000.',
      ibanFormat: '{field}: a Lithuanian IBAN is LT + 18 digits (20 characters).',
      ibanCheck: '{field}: the IBAN check digits don\'t add up. Copy it from your bank app.',
      number: '{field}: needs a number, in euros, like 1250.50.',
      negative: '{field}: can\'t be negative.',
      decimals: '{field}: at most 2 decimals (cents).',
      positive: '{field}: you said “Yes”, so enter an amount above 0 € (or switch to “No”).',
      tooBig: '{field}: can\'t be more than {other}.',
      oneOf: '{field}: you said “Yes”, so fill in at least one of the amounts.',
    },
  };
  add.lt.check = {
    whip: [
      'STOP! Nė žingsnio toliau su tokia forma.',
      'O ne ne ne. Diržas jau nusiima.',
      'Palauk! VMI tokios negrąžintų, bet aš tavęs nepraleisiu.',
      'Vaike. VAIKE. Pažiūrėk į formą. Diržas prabilo.',
    ],
    crack: 'PLIAKŠT!',
    intro: 'Pataisyk, tada praleisiu:',
    more: '…ir dar {n}.',
    showMe: 'Parodyk, kur',
    gotIt: 'Taisau, tėti',
    fixed: 'Štai tai forma! Diržas grįžta į vietą. Pirmyn!',
    submitBlocked: 'Su klaidomis nepateiksim. Grįžtam į {group}!',
    errors: {
      required: '{field}: negali būti tuščia.',
      nameFormat: '{field}: įrašyk vardą ir pavardę, tik raidėmis.',
      codeFormat: '{field}: turi būti lygiai 11 skaitmenų (pvz. 39905120005).',
      codeDate: '{field}: gimimo data kode (2–7 skaitmenys) neegzistuoja.',
      codeCheck: '{field}: nesutampa paskutinis (kontrolinis) skaitmuo. Turbūt kažkur apsirikai.',
      email: '{field}: neatrodo kaip el. paštas (vardas@domenas.lt).',
      phone: '{field}: rašyk +370 ir 8 skaitmenis, pvz. +370 600 00000.',
      ibanFormat: '{field}: Lietuvos IBAN – LT ir 18 skaitmenų (20 simbolių).',
      ibanCheck: '{field}: IBAN kontroliniai skaitmenys nesutampa. Nukopijuok iš banko programėlės.',
      number: '{field}: reikia skaičiaus eurais, pvz. 1250.50.',
      negative: '{field}: negali būti neigiama.',
      decimals: '{field}: daugiausia 2 skaitmenys po kablelio (centai).',
      positive: '{field}: atsakei „Taip“, tad įrašyk sumą didesnę nei 0 € (arba rinkis „Ne“).',
      tooBig: '{field}: negali būti daugiau nei {other}.',
      oneOf: '{field}: atsakei „Taip“, tad užpildyk bent vieną sumą.',
    },
  };
  for (const l of ['en', 'lt']) Object.assign(self.MONEYDAD_STR[l], add[l]);
})();
