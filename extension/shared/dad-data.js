(function (root) {
  'use strict';

  var DAD_JOKES = [
    "Why did the payslip go to therapy? It couldn't handle its gross issues, kiddo.",
    "NPD isn't a boyband—it's the slice of your salary VMI lets you keep tax-free. Don't waste it on two employers at once!",
    "Remember: 'Buy Now, Pay Later' really means 'Buy Now, Cry on the 15th'.",
    "Why did the young developer love May 1st? Because VMI finally texted back with a refund.",
    "I'm not saying your Sodra PSD is a bargain, but try breaking a leg without health insurance and tell me how cheap it feels.",
    "First flat rule from Dad: if your rent + Šildymas eats half your Neto, you're living in an apartment to pay for the wall paint.",
    "What's the difference between Bruto and Neto? Bruto is what you brag about at a party; Neto is what buys the kebabs.",
    "Why don't VMI forms ever get lonely? Because Sodra is always checking on them.",
    "Inflation is like a silent roommate who eats 3.5% of your cash under the mattress every year and never does the dishes.",
    "Think of compound interest like sourdough starter—leave €100 alone long enough and it feeds the whole kitchen.",
    "You paid university tuition yourself? Claim that GPM311 lengvata! Free money left on VMI's table makes Dad physically ill.",
    "Signing a 24-month couch BNPL for €29/mo? Son, by the time you pay it off, the couch will have a dent shaped like your regrets.",
    "Why did the freelancer bring a calculator to Wolt? To deduct 30% assumed expenses under Individuali veikla!",
    "Never put your 2-month apartment deposit in crypto the week before moving in. Dad's blood pressure can't take it.",
    "A raise pushed your monthly gross above €2,678? Congrats, your NPD just graduated to zero—and VMI says hi!",
    "What do Lithuanian winters and utility bills have in common? Both show up uninvited in January.",
    "Bruto is the movie trailer. Neto is the actual runtime after Sodra and GPM take their cut.",
    "Why did Dad put €50 into an emergency fund every payday? Because cars and boilers only break on Fridays after 5 PM.",
    "Check your VMI pre-filled GPM311 before clicking Submit—trust, but verify, just like checking the receipt at Maxima.",
    "If an influencer says 'free money in 3 clicks', hide your wallet and call Dad."
  ];

  var SCENARIOS = {
    vmi: {
      id: 'vmi',
      title: 'VMI Tax Declaration (GPM311)',
      badge: 'Hero Flow · Due May 4',
      summary: 'Step-by-step practice guide through Lithuania’s annual GPM311 form—catch NPD traps & claim student refunds.',
      quickQuestions: [
        'Why do I owe VMI money if I switched jobs?',
        'Can I claim university tuition on GPM311?',
        'How does Individuali Veikla 30% work?',
        'When is the VMI deadline?'
      ],
      steps: [
        {
          id: 'vmi-income',
          field: 'annualGross',
          title: '1. Check your Annual Bruto Income',
          tip: 'VMI pre-fills your employer salary on GPM311. Verify that your total annual gross matches your payslips—errors happen when employers report late.',
          dadQuote: "First rule of VMI: never blindly hit 'Submit' on a pre-filled form. Glance at your annual Bruto first, kiddo.",
          highlightValueKey: 'annualGross'
        },
        {
          id: 'vmi-npd',
          field: 'switchedJobsNpdTrap',
          title: '2. Spot the Mid-Year NPD Trap',
          tip: 'If you switched jobs, had two contracts overlap, or got a big raise mid-year, too much tax-free NPD may have been applied monthly—causing a surprise bill in spring.',
          dadQuote: "Two jobs applying full NPD at the same time is the #1 reason students owe VMI €150+ in spring. Toggle this on to see why!",
          highlightValueKey: 'npdAdjustmentTax'
        },
        {
          id: 'vmi-tuition',
          field: 'tuitionPaid',
          title: '3. Claim Tuition Relief (Lengvata)',
          tip: 'Paid for university or formal vocational tuition yourself (or via study loan repayments started)? You can recover up to 20% GPM back, within 25% of taxable income.',
          dadQuote: "Paid €1,600 for uni out of pocket? That can put €320 straight back into your bank account. Don't leave it with VMI!",
          highlightValueKey: 'tuitionPaid'
        },
        {
          id: 'vmi-pension',
          field: 'pensionIIIPaid',
          title: '4. III-Pillar Pension & Side Gigs',
          tip: 'Eligible III-pillar pension contributions (legacy contracts up to €1,500/yr) reduce taxable income, while Wolt/freelance income uses 30% assumed expenses.',
          dadQuote: "Got a side hustle delivering or freelancing? Declare it cleanly—30% counts as automatic expenses even with zero receipts!",
          highlightValueKey: 'netBalance'
        }
      ]
    },
    payslip: {
      id: 'payslip',
      title: 'First Payslip & Offer Decoder',
      badge: 'Every Payday',
      summary: 'See exactly where every euro of your Bruto offer goes: NPD, 20% GPM, 6.98% PSD, 12.52% VSD, and optional 3% pension.',
      quickQuestions: [
        'Explain my current payslip numbers',
        'Why is Bruto so different from Neto?',
        'Should I opt out of 2nd pillar 3%?',
        'How does 2026 NPD formula work?'
      ],
      steps: [
        {
          id: 'pay-gross',
          field: 'grossMonthly',
          title: '1. Start with Monthly Bruto (Gross)',
          tip: 'In Lithuania, job ads list Bruto (before tax). In 2026, minimum full-time wage (MMA) is €1,153 Bruto (€7.05/hr).',
          dadQuote: "When HR says '€1,500 salary', remember that's Bruto—never sign a rent contract until you know your Neto!",
          highlightValueKey: 'grossMonthly'
        },
        {
          id: 'pay-npd',
          field: 'applyNpd',
          title: '2. Apply NPD (Tax-Free Slice)',
          tip: 'In 2026, max NPD is €747 up to €1,153 gross, shrinking by 0.49× above €1,153 until reaching €0 at €2,677.49. Only apply it at ONE employer.',
          dadQuote: "Write the NPD request to your main employer—but if you work two jobs, leave NPD unchecked on the second one!",
          highlightValueKey: 'npd'
        },
        {
          id: 'pay-sodra',
          field: 'sodraBreakdown',
          title: '3. Sodra PSD (6.98%) + VSD (12.52%)',
          tip: '19.5% goes to Sodra before GPM applies: 6.98% pays your public healthcare (PSD) and 12.52% builds state pension, sick leave & maternity benefits.',
          dadQuote: "Good news: PSD means your doctor visits aren't €200 a pop, and VSD builds your unemployment safety net.",
          highlightValueKey: 'psdPlusVsd'
        },
        {
          id: 'pay-pension',
          field: 'pensionII',
          title: '4. Optional II-Pillar Pension (3%)',
          tip: 'Adds 3% of your gross pay into an investment fund (plus state top-up). You can adjust or opt out during legal windows, though long-term compounding helps.',
          dadQuote: "3% feels tiny on payday, yet compounded over 35 years it beats letting inflation nibble your savings.",
          highlightValueKey: 'net'
        }
      ]
    },
    bnpl: {
      id: 'bnpl',
      title: 'BNPL & First Flat Reality Check',
      badge: 'Monthly Decisions',
      summary: 'Unmask "only €29/month!" Buy Now Pay Later traps and stress-test whether a first apartment actually fits your Neto.',
      quickQuestions: [
        'Is this BNPL deal actually expensive?',
        'Can I afford this first flat?',
        'What does inflation do to my cash?',
        'How much cash do I need to move in?'
      ],
      steps: [
        {
          id: 'bnpl-price',
          field: 'cashPrice',
          title: '1. Compare Cash Price vs Total Paid',
          tip: 'Retailers highlight tiny monthly payments while hiding total repayment + contract admin fees ("sutarties administravimo mokestis").',
          dadQuote: "They never put the total euro price in big bold font—only '€29/mo'. Always multiply payment × months + admin fee!",
          highlightValueKey: 'extraCost'
        },
        {
          id: 'bnpl-apr',
          field: 'monthlyPayment',
          title: '2. Reveal the Effective APR & Opportunity Cost',
          tip: 'A 24-month €29 plan + €25 fee on a €499 item hides ~34% effective APR. Investing that extra €222 at 7% for 10 years grows to ~€437.',
          dadQuote: "That 'cheap' couch costs 34 kebabs in extra interest—money that could be earning 7% for you instead of a bank!",
          highlightValueKey: 'apr'
        },
        {
          id: 'flat-rent',
          field: 'rent',
          title: '3. Keep Rent + Utilities Under 35% of Neto',
          tip: 'In Vilnius/Kaunas, winter heating ("šildymas") can double utility bills. Aim for Rent + Utilities ≤ 35% of take-home pay so savings stay alive.',
          dadQuote: "Don't forget winter heating! A '€450' studio easily hits €600 in January. Keep total housing under 35% of Neto.",
          highlightValueKey: 'housingSharePct'
        },
        {
          id: 'flat-deposit',
          field: 'depositMonths',
          title: '4. Save the Move-In Cash Buffer First',
          tip: 'Lithuanian landlords commonly ask for 1st month rent + 1–2 months security deposit upfront before handing over keys.',
          dadQuote: "Before touring flats, stack 3× rent in cash (first month + 2× deposit) so you never put a deposit on BNPL credit!",
          highlightValueKey: 'moveInCash'
        }
      ]
    },
    course: {
      id: 'course',
      title: 'Course Model Live Engine',
      badge: 'F4 Theory In App',
      summary: 'See Value Proposition Canvas, Customer Segments (Who Pays), Rogers Adoption, and Real User Testing running live.',
      quickQuestions: [
        'Who pays for Money Dad?',
        'How does Rogers adoption work here?',
        'What pains and gains does this solve?',
        'Crack a dad joke!'
      ],
      steps: [
        {
          id: 'course-vpc',
          field: 'vpcPanel',
          title: '1. Value Proposition Canvas',
          tip: 'Maps real student Jobs (file first VMI tax, decode first payslip, rent safely) to concrete Pain Relievers and € Gains inside the UI.',
          dadQuote: "Theory shouldn't live on slides—watch the Value Prop Canvas update with your actual euros saved!",
          highlightValueKey: 'annualGross'
        },
        {
          id: 'course-segments',
          field: 'segmentSwitcher',
          title: '2. Customer Segments: Who Pays?',
          tip: 'Students never want another subscription. B2B2C sponsors (Universities & Junior-hiring Employers) pay €2–€8/seat to cut HR/student stress.',
          dadQuote: "Students get Dad free. Universities and Employers sponsor him because clueless payroll tickets cost them real money!",
          highlightValueKey: 'annualGross'
        }
      ]
    }
  };

  var VALUE_PROP_BY_SCENARIO = {
    vmi: {
      job: 'File my first VMI GPM311 declaration without making costly mistakes or missing student refunds.',
      pains: [
        'Scared of VMI portal jargon ("NPD perskaičiavimas", "GPM311") and surprise spring tax bills',
        'No idea tuition fees or III-pillar contributions can trigger a €200–€350 refund',
        'Overwhelmed declaring side-gig / Wolt / freelance income properly'
      ],
      gains: [
        'Spot hidden tax refunds in under 3 minutes',
        'Zero surprise VMI bills from mid-year job switches',
        'Calm confidence clicking Submit on real deklaravimas.vmi.lt'
      ],
      painRelievers: [
        'Chrome overlay sits directly inside VMI tabs & highlights one field at a time',
        'Instant simulation warns before two employers over-apply NPD',
        'Ask Dad AI translates Lithuanian tax terms into plain language'
      ],
      gainCreators: [
        'Live Refund / Owed Euro Tracker updates on every input',
        'Automatic 20% GPM relief calculation for tuition & pension contributions',
        'Shareable "Dad Approved Adulting" badge upon finishing'
      ],
      features: [
        'MV3 Chrome Extension + Safe No-Login VMI Practice Sandbox',
        '2026 Lithuania GPM311 & NPD Engine',
        'Context-Aware AI Dad + Dad Joke Stress Relief'
      ]
    },
    payslip: {
      job: 'Understand my first Lithuanian job offer and monthly payslip before signing or budgeting.',
      pains: [
        'Shock when a €1,500 Bruto offer turns into €1,022.89 in the bank',
        'Confusion over NPD vs GPM vs Sodra PSD/VSD vs II-pillar 3%',
        'Accidentally signing NPD forms at two jobs simultaneously'
      ],
      gains: [
        'Know exact Neto take-home pay to the cent before accepting an offer',
        'Understand what healthcare & pension benefits Sodra pays for',
        'Optimize NPD & pension elections without emailing HR 5 times'
      ],
      painRelievers: [
        'Interactive row-by-row payslip decoder synced with Dad explanations',
        'Visual Bruto-to-Neto stacked bar eliminates mental math',
        'Real-time 2026 NPD taper warning as salary grows above €1,153'
      ],
      gainCreators: [
        '1-click comparison of MMA, Junior, Mid, and Zero-NPD brackets',
        'Instant annual Neto projection for flat & savings planning',
        'Employer Sodra cost visibility (helps negotiate raises!)'
      ],
      features: [
        'Verified 2026 Lithuanian Payroll Calculator',
        'Clickable Payslip Line Spotlights',
        'Ask Dad AI with Live Salary Context'
      ]
    },
    bnpl: {
      job: 'Furnish my life and rent my first apartment without falling into hidden credit traps.',
      pains: [
        '"Only €29/month!" BNPL checkouts hide 30%+ effective APR and admin fees',
        'Underestimating Vilnius/Kaunas winter utilities and 2-month cash deposits',
        'Cash losing value to ~3.5% inflation while debt compounds at 30%+'
      ],
      gains: [
        'See true euro + kebab + 10-year investment cost before clicking "Buy on Lizingas"',
        'Know the exact move-in cash buffer needed before touring apartments',
        'Keep housing ≤ 35% of Neto so monthly investing stays intact'
      ],
      painRelievers: [
        'Real-time effective APR solver reveals hidden financing markups',
        'First-flat affordability gauge factors in winter šildymas & deposits',
        'Dad intervenes at checkout before an impulse buy locks 24 months'
      ],
      gainCreators: [
        'Converts BNPL extra cost into tangible "kebabs lost" & 7% 10-yr compound gain',
        '50/30/20 take-home budget guide derived straight from your Payslip Neto',
        'Builds repeatable weekly money-check habit (Rogers Compatibility)'
      ],
      features: [
        'Live E-Shop BNPL APR Unmasker',
        'First-Flat Rent & Deposit Stress Test',
        'Compound Opportunity Cost Visualizer'
      ]
    }
  };

  var CUSTOMER_SEGMENTS = {
    student: {
      id: 'student',
      label: 'Student Free',
      payer: 'Free to Students & First-Jobbers (B2C Entry)',
      priceModel: '€0/mo — Zero paywall on core VMI guide, payslip decoder, and BNPL check',
      unitValueLabel: 'Avg. tax refund or BNPL interest saved per student/yr',
      unitValueEur: 185,
      sponsorCostPerUser: 0,
      defaultVolume: 1,
      volumeLabel: 'Individual Student',
      dadGreeting: "Hey kiddo! Student edition is 100% free—let's protect your first paycheck and get every euro back from VMI.",
      pitch: 'Zero friction gets students hooked right at first paycheck and VMI season, powering organic peer sharing and B2B2C pull.'
    },
    university: {
      id: 'university',
      label: 'University Career Center',
      payer: 'Universities & Student Unions (VU, KTU, VILNIUS TECH, ISM)',
      priceModel: '€2.50 / student / year campus license (free to every student via .lt uni email)',
      unitValueLabel: 'Estimated student financial errors prevented + career-prep value',
      unitValueEur: 210,
      sponsorCostPerUser: 2.5,
      defaultVolume: 2000,
      volumeLabel: 'Enrolled Students Sponsored',
      dadGreeting: "Campus Career Edition active! Helping 2,000+ students turn tuition receipts into real VMI refunds and dodge debt traps.",
      pitch: 'Universities already fund career centers & wellbeing tools; €2.50/student buys white-labeled tax/payslip onboarding with anonymized cohort readiness metrics.'
    },
    employer: {
      id: 'employer',
      label: 'Employer HR Onboarding',
      payer: 'Youth-Hiring Employers (Tech, Fintech, Retail, Shared Services)',
      priceModel: '€6.00 / junior hire / year HR Day-1 onboarding perk',
      unitValueLabel: 'HR payroll-ticket hours saved + retention boost value per junior hire',
      unitValueEur: 260,
      sponsorCostPerUser: 6.0,
      defaultVolume: 250,
      volumeLabel: 'Junior Hires / Year',
      dadGreeting: "HR First-Paycheck Edition active! Explaining Bruto, NPD & Sodra so your junior hires feel looked after from Day 1.",
      pitch: 'Junior hires flood HR every month asking why Neto dropped or why VMI charged them. Employers pay €6/hire to turn payroll confusion into an appreciated perk.'
    }
  };

  var ROGERS_FACTORS = [
    {
      id: 'relativeAdvantage',
      name: '1. Relative Advantage',
      theory: 'Clearly beats boring PDF courses or raw VMI forms by showing real euros saved right away.',
      inAppProof: 'Live € saved/protected counter + effective BNPL APR & VMI refund readout.',
      triggerLabel: 'Trigger: Calculate a tax refund, payslip, or BNPL trap'
    },
    {
      id: 'compatibility',
      name: '2. Compatibility',
      theory: 'Fits inside the exact Chrome tabs young people already open (VMI, job offers, e-shops) rather than a new LMS.',
      inAppProof: 'Runs as a Chrome MV3 extension overlay + instant mobile-friendly web sandbox.',
      triggerLabel: 'Trigger: Switch between scenarios or highlight a form field'
    },
    {
      id: 'lowComplexity',
      name: '3. Low Complexity',
      theory: 'Replaces 40-page tax code with a witty 1-step-at-a-time Dad voice and instant AI Q&A.',
      inAppProof: 'Ask Dad AI explains your live numbers in plain English with zero jargon.',
      triggerLabel: 'Trigger: Ask Dad a question or click Spotlight Field'
    },
    {
      id: 'trialability',
      name: '4. Trialability',
      theory: 'Users can test-drive VMI GPM311 with zero Smart-ID risk before touching real tax filings.',
      inAppProof: 'Safe No-Login Practice Sandbox with 3 one-click Lithuanian student personas.',
      triggerLabel: 'Trigger: Load a persona or submit a practice declaration'
    },
    {
      id: 'observability',
      name: '5. Observability',
      theory: 'Visible, shareable win makes habit adoption social among classmates ("I got €320 back!").',
      inAppProof: 'Crack-a-Joke reaction + copyable "Dad Approved Adulting" summary badge.',
      triggerLabel: 'Trigger: Crack a Dad joke or copy your Dad Approved badge'
    }
  ];

  var api = {
    DAD_JOKES: DAD_JOKES,
    SCENARIOS: SCENARIOS,
    VALUE_PROP_BY_SCENARIO: VALUE_PROP_BY_SCENARIO,
    CUSTOMER_SEGMENTS: CUSTOMER_SEGMENTS,
    ROGERS_FACTORS: ROGERS_FACTORS
  };

  root.MoneyDad = root.MoneyDad || {};
  root.MoneyDad.Data = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
