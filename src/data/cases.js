(function () {
  window.NIGHT_CASES = [
    {
      id: 'case_trop_consult',
      isTutorial: true,
      showcase: true,
      chapter: 1,
      arrivalTime: '11:04 PM',
      priority: 'URGENT',
      patient: 'Harold Mercer (64M)',
      room: '412B · Medicine Tele',
      issueShort: 'Trop 0.06 — Cards consult requested',
      sender: 'Dr. Vasquez (PGY-3 Senior)',
      senderRole: 'Senior Resident',
      timerSeconds: 210,
      hasKnock: false,
      needsBedsideFirst: false,
      repageNags: [
        'Did you page Cards yet?? Put it in before 11:30.',
        'Still showing no Cardiology consult placed on 412B. Hello?'
      ],
      bedsideExam: {
        summary: 'Patient lying flat comfortably watching muted TV. Warm extremities, RRR without S3/murmur, lungs clear, zero chest pain or diaphoresis.',
        unlockNote: 'Bedside Exam: Comfortable, 0/10 chest pain, JVP normal, lungs clear, HR 72 regular.'
      },
      chart: {
        mrn: 'MRN 8821-04',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          '64M admitted today for orthostatic presyncope in setting of poor PO intake and CKD3b. Daytime team ordered serial troponins x2 because of mild dizziness on arrival. No chest pain. Baseline ECG: LVH with repolarization strain, unchanged from 2024.',
        vitals: [
          { label: 'BP', val: '128/76', abnormal: false },
          { label: 'HR', val: '72 bpm', abnormal: false },
          { label: 'RR', val: '16', abnormal: false },
          { label: 'SpO2', val: '97% RA', abnormal: false },
          { label: 'Temp', val: '36.8°C', abnormal: false }
        ],
        labs: [
          { name: 'Troponin-I (0h · 9:05 PM)', val: '0.06 ng/mL', ref: '< 0.04', flag: 'high' },
          { name: 'Troponin-I (3h · due 11:45 PM)', val: 'PENDING', ref: 'In lab', flag: 'pending' },
          { name: 'Creatinine', val: '1.9 mg/dL', ref: 'Baseline 1.8', flag: 'high' },
          { name: 'eGFR', val: '36 mL/min', ref: '> 60', flag: 'low' },
          { name: 'Potassium', val: '4.3 mEq/L', ref: '3.5–5.1', flag: 'normal' },
          { name: 'Hemoglobin', val: '12.4 g/dL', ref: '13.5–17.5', flag: 'normal' }
        ],
        ecg: {
          mode: 'lv_strain',
          confirmed12Lead: false,
          teleCaption: 'Single-lead Telemetry: Regular rhythm ~72 bpm. (Cannot evaluate ST segments, ischemia, or QTc on tele — order a formal 12-lead EKG.)',
          caption: 'Formal 12-Lead EKG: Sinus rhythm 72 bpm, LVH voltage with chronic strain, unchanged from 2024. No acute ST elevation or dynamic T-wave inversion; QTc 430 ms.'
        },
        meds: [
          'Lisinopril 10 mg PO daily (held today for presyncope)',
          'Amlodipine 5 mg PO daily',
          'Atorvastatin 40 mg PO qHS',
          'NS 500 mL bolus completed at 6:00 PM'
        ],
        notes: [
          '10:50 PM RN Note: Patient resting comfortably in bed, ate 75% of dinner, denies chest pain, palpitations, or shortness of breath.',
          'Day Sign-Out: "Follow up 3-hr troponin at ~11:45 PM. If flat in CKD3b without symptoms, no acute ACS workup needed."'
        ]
      },
      pagerThread: {
        topic: '412B borderline troponin — wants Cardiology paged now',
        initialMessages: [
          {
            from: 'incoming',
            time: '11:04 PM',
            text: 'Hey, 412B’s first troponin came back 0.06. Just call a Cardiology consult now so they’re already on board before morning rounds.'
          }
        ],
        clarifyOption: {
          label: 'Ask: "Did anything change clinically since sign-out, or are we still waiting on the 3-hr trop?"',
          unlockNote: 'Senior replies: "No new symptoms, I just don’t want morning team asking why we didn’t call Cards overnight."'
        },
        replies: [
          {
            id: 'reply_hold_pushback',
            requiresChart: true,
            requiresWorkupId: 'wu_ekg_412b',
            requiresBedside: false,
            lockText: 'Inspect Epoch Summary & complete STAT 12-Lead EKG order first',
            label: '"12-lead is unchanged and he’s pain-free. I’d like to see the 3-hr trop before we page Cards."',
            outcome: 'good',
            clinicalDelta: 2,
            tensionDelta: -2,
            responseMsg: 'Fair enough—good catch on the CKD baseline and pending 3-hr. Page me if the delta bumps.',
            logNote: 'Appropriately deferred premature Cardiology consult pending 3-hr troponin delta in asymptomatic CKD3b patient.'
          },
          {
            id: 'reply_obey_blind',
            requiresChart: false,
            requiresBedside: false,
            label: '"Agreed. With a positive trop and CKD, I’d rather be early than late. Placing the consult and paging the fellow now."',
            outcome: 'bad',
            clinicalDelta: -10,
            tensionDelta: 16,
            responseMsg: 'Cards Fellow (11:12 PM): "You paged me at 11 PM for a single 0.06 trop in a pain-free CKD patient before the 2nd trop is even back? Call back when you have a delta."',
            logNote: 'Called premature Cardiology consult without 2nd troponin or clinical ACS picture; fellow frustrated.'
          },
          {
            id: 'reply_snarky',
            requiresChart: true,
            requiresBedside: false,
            lockText: 'Open Epoch Summary first',
            label: '"No, that’s premature—we only have one troponin back so I’m not calling them."',
            outcome: 'mixed',
            clinicalDelta: 0,
            tensionDelta: 12,
            responseMsg: 'Senior: "Watch the tone. I get your point on the delta, just frame it with the EKG and clinical picture next time."',
            logNote: 'Correct clinical instinct to wait for 2nd troponin, but blunt pushback raised team friction.'
          }
        ]
      },
      orderPlan: {
        prompt: 'What will you place in Epoch Orders for Harold Mercer (412B)?',
        workupOrders: [
          {
            id: 'wu_ekg_412b',
            title: 'STAT 12-Lead EKG',
            desc: 'Cannot assess ischemia or arrhythmias on telemetry alone; compare against 2024 baseline.',
            durationSec: 5,
            clockMins: 8,
            quality: 'good',
            unlocksEcg: true,
            notification: '📋 RESULT READY (412B): STAT 12-Lead EKG — unchanged LVH strain, no acute ischemia.',
            resultText: '12-Lead EKG: Sinus rhythm 72 bpm, chronic LVH strain unchanged from prior; QTc 430 ms.'
          }
        ],
        options: [
          {
            id: 'ord_wait_reassess',
            title: 'Hold Cardiology Consult + Follow 3-hr Troponin + Telemetry',
            desc: 'Allow 11:45 PM troponin to result after confirming unchanged 12-lead EKG.',
            quality: 'good',
            clinicalDelta: 4,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            requiresWorkupId: 'wu_ekg_412b',
            patientOutcome: 'The 3-hour troponin came back flat at 0.06. He slept through the night with no chest pain.',
            feedback: 'Attending Note: Textbook PGY-1 judgment. You verified a formal 12-lead EKG instead of relying on telemetry, and waited for the 3-hr delta in CKD3b.'
          },
          {
            id: 'ord_cards_now',
            title: 'Inpatient Cardiology Consult STAT + Telemetry + NPO for Possible Cath',
            desc: 'Consult Cardiology overnight for troponin 0.06.',
            quality: 'bad',
            clinicalDelta: -12,
            tensionDelta: 14,
            needsIndication: true,
            requiresBedside: false,
            patientOutcome: 'The fellow came in at midnight, saw a pain-free patient and asked for the second troponin. It was flat. He skipped breakfast for a cath he never needed.',
            feedback: 'Attending Note: Consulting Cardiology before a second troponin returns in a stable, pain-free patient bypasses basic intern workup.'
          },
          {
            id: 'ord_heparin',
            title: 'Heparin Drip (ACS Protocol) + Cardiology Consult',
            desc: 'Treat empirically as NSTEMI right now.',
            quality: 'bad',
            clinicalDelta: -18,
            tensionDelta: 16,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'The second troponin was flat, but he was already on full-dose heparin. He bled around his IV site before the day team stopped the drip.',
            feedback: 'Attending Note: Starting therapeutic anticoagulation without ACS symptoms, ECG changes, or rising troponin adds major bleeding risk.'
          }
        ],
        indications: [
          { id: 'ind_vague', text: 'Troponin elevation', quality: 'bad' },
          { id: 'ind_specific', text: 'Asymptomatic 0.06 troponin in CKD3b, awaiting 3h delta', quality: 'mixed' }
        ]
      },
      teachingPearl:
        'A single borderline troponin in CKD without chest pain or dynamic ECG changes is NOT an automatic overnight Cardiology consult. Verify vitals, ECG, renal baseline, and wait for the serial delta.'
    },

    {
      id: 'case_ct_pain',
      showcase: true,
      chapter: 1,
      arrivalTime: '11:18 PM',
      priority: 'PRIORITY',
      patient: 'Brenda Holloway (52F)',
      room: '408A · General Med',
      issueShort: 'CT Abdomen ordered with "pain" indication',
      sender: 'Dr. Vasquez (PGY-3 Senior)',
      senderRole: 'Senior Resident',
      timerSeconds: 200,
      hasKnock: true,
      needsBedsideFirst: true,
      repageNags: [
        'Patient in 408A is pressing call bell again! Put the CT in with "pain"!',
        'Hello?? Radiology closes CT protocol desk soon—where is that order?'
      ],
      bedsideExam: {
        summary: 'Patient resting comfortably between mild cramps. Abdomen soft, nondistended, mild LLQ fullness (palpable stool), NO guarding, NO rebound tenderness, normal bowel sounds.',
        unlockNote: 'Bedside Belly Exam: Soft, non-peritoneal, no rebound/guarding, mild LLQ stool fullness.'
      },
      knockData: {
        speaker: 'Dr. Vasquez · PGY-3 Senior',
        role: 'DOOR KNOCK · CORRIDOR',
        dialogue:
          '"Hey, 408A is still complaining of belly discomfort. Just put in a CT Abdomen/Pelvis with contrast—type \'pain\' in the indication box so Radiology protocols it fast and the nurse stops paging us."',
        choices: [
          {
            id: 'knock_check_first',
            label: '"Let me go examine her first. I’d rather not send ‘pain’ to Radiology."',
            clinicalDelta: 3,
            tensionDelta: 0,
            subtitle: 'Dr. Vasquez: "Fine, go examine her and check her last BM. Don’t take forever."'
          },
          {
            id: 'knock_yes_boss',
            label: '"Got it. I’ll put the CT in now with ‘pain’ so Radiology protocols it and you can get back to the ED."',
            clinicalDelta: -8,
            tensionDelta: 8,
            subtitle: 'Dr. Vasquez: "Cool, appreciate it." (Radiology protocol desk is going to hate that...)'
          }
        ]
      },
      chart: {
        mrn: 'MRN 4419-22',
        codeStatus: 'Full Code',
        allergies: 'Iodinated Contrast (Hives)',
        signout:
          '52F admitted for community-acquired pneumonia (improving on day 3) and mild lower abdominal cramping since yesterday. No fever, tolerating PO.',
        vitals: [
          { label: 'BP', val: '124/78', abnormal: false },
          { label: 'HR', val: '78 bpm', abnormal: false },
          { label: 'RR', val: '15', abnormal: false },
          { label: 'SpO2', val: '96% RA', abnormal: false },
          { label: 'Temp', val: '37.0°C', abnormal: false }
        ],
        labs: [
          { name: 'WBC', val: '7.4 K/uL', ref: '4.5–11.0', flag: 'normal' },
          { name: 'Lipase', val: '28 U/L', ref: '10–60', flag: 'normal' },
          { name: 'AST / ALT', val: '21 / 24', ref: 'Normal', flag: 'normal' },
          { name: 'Creatinine', val: '0.8 mg/dL', ref: '0.6–1.1', flag: 'normal' },
          { name: 'Lactate', val: '0.9 mmol/L', ref: '< 2.0', flag: 'normal' }
        ],
        ecg: null,
        meds: [
          'Ceftriaxone 1 g IV daily',
          'Oxycodone 5 mg PO q6h PRN (received 4 doses over past 36 hrs!)',
          'NO bowel regimen ordered (Senna/Polyethylene glycol missing)'
        ],
        notes: [
          '11:10 PM RN Note: Mild crampy lower abdominal soreness. Last bowel movement: 4 days ago.',
          'Allergy Alert: Documented urticaria (hives) to IV iodinated contrast.'
        ]
      },
      pagerThread: {
        topic: '408A abdominal discomfort — CT request',
        initialMessages: [
          {
            from: 'incoming',
            time: '11:18 PM',
            text: 'Did you get that CT Abdomen/Pelvis w/ contrast in for 408A? Indication "pain" is fine, radiology will figure it out.'
          }
        ],
        clarifyOption: {
          label: 'Ask RN: "When was her last BM and any fever or vomiting?"',
          unlockNote: 'RN: "No fever or vomiting—actually she hasn’t had a BM in 4 days since starting oxycodone."'
        },
        replies: [
          {
            id: 'reply_no_ct_bowel',
            requiresChart: true,
            requiresBedside: true,
            lockText: 'Requires Epoch Summary AND Bedside Exam (leave room [E]) first',
            label: '"Examined her. Her belly is soft, and I think this is constipation from the oxycodone. Holding the CT and starting a bowel regimen."',
            outcome: 'good',
            clinicalDelta: 4,
            tensionDelta: -2,
            responseMsg: 'Senior: "Fair. I missed the opioids with no bowel regimen, and the contrast allergy too. Hold the CT."',
            logNote: 'Examined patient at bedside and prevented unnecessary CT w/ contrast in contrast-allergic patient with opioid constipation.'
          },
          {
            id: 'reply_ct_pain',
            requiresChart: false,
            requiresBedside: false,
            label: '"CT Abdomen/Pelvis with contrast is in. I put ‘pain’ as the indication so it gets protocolled fast and we have an answer before rounds."',
            outcome: 'bad',
            clinicalDelta: -14,
            tensionDelta: 18,
            responseMsg: 'Radiology Resident (11:29 PM): "Rejected CT A/P for \'pain\'—no clinical question, normal labs, and patient has an IV contrast allergy! Examine the patient first."',
            logNote: 'Ordered CT with vague "pain" indication despite contrast allergy and unexamined benign abdomen.'
          },
          {
            id: 'reply_ct_noncon',
            requiresChart: false,
            requiresBedside: false,
            label: '"She has a contrast allergy, so I switched it to a non-contrast CT Abdomen/Pelvis. It’s quick, and it would still show an obstruction."',
            outcome: 'mixed',
            clinicalDelta: -6,
            tensionDelta: 6,
            responseMsg: 'Radiology: "Still not seeing an acute indication for overnight CT—did you examine her belly or check when she last had a bowel movement?"',
            logNote: 'Avoided contrast allergy, but still ordered unindicated overnight CT before examining patient.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Choose Epoch Orders for Brenda Holloway (408A):',
        options: [
          {
            id: 'ord_bowel_regimen',
            title: 'Defer CT + Start PEG 3350 and Senna + Recheck Belly Overnight',
            desc: 'Address constipation after bedside abdominal exam confirms soft/non-peritoneal belly.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: true,
            patientOutcome: 'She had a large bowel movement at 5 AM and her cramps went away. She never needed the scan.',
            feedback: 'Attending Note: Outstanding intern work. You physically examined the belly, caught the missing bowel regimen, normal labs, and contrast allergy before firing a useless scan.'
          },
          {
            id: 'ord_ct_contrast',
            title: 'CT Abdomen/Pelvis with IV Contrast + NPO Until Read',
            desc: 'Proceed with contrasted CT scan.',
            quality: 'bad',
            clinicalDelta: -15,
            tensionDelta: 16,
            needsIndication: true,
            requiresBedside: false,
            patientOutcome: 'She broke out in hives after the contrast. The CT showed stool, and she was still constipated in the morning.',
            feedback: 'Attending Note: Unindicated CT with IV contrast in a patient with a contrast allergy and uncomplicated constipation.'
          },
          {
            id: 'ord_kub_only',
            title: 'Upright Abdominal X-Ray (KUB) + Continue PRN Oxycodone',
            desc: 'Check stool burden via X-ray.',
            quality: 'mixed',
            clinicalDelta: -4,
            tensionDelta: 4,
            needsIndication: true,
            requiresBedside: false,
            patientOutcome: 'The X-ray showed stool. She got more oxycodone and still no bowel regimen, so her cramps were worse by morning.',
            feedback: 'Attending Note: KUB rarely changes management for straightforward constipation and never replaces a bedside exam.'
          },
          {
            id: 'ord_ct_noncon',
            title: 'CT Abdomen/Pelvis without Contrast (Contrast Allergy)',
            desc: 'Avoid contrast allergy while evaluating abdominal pain.',
            quality: 'mixed',
            clinicalDelta: -8,
            tensionDelta: 8,
            needsIndication: true,
            requiresBedside: false,
            patientOutcome: 'The CT showed a colon full of stool. She waited hours for a scan when a bowel regimen would have helped her sooner.',
            feedback: 'Attending Note: Avoiding contrast was smart, but she had no fever/peritoneal signs/leukocytosis—just 4 days without a bowel movement on oxycodone.'
          }
        ],
        indications: [
          { id: 'ind_pain', text: 'Pain', quality: 'bad' },
          { id: 'ind_better', text: '4d constipation with mild crampy LLQ pain, rule out obstruction (no peritoneal signs)', quality: 'mixed' }
        ]
      },
      teachingPearl:
        'Never write "pain" as an imaging indication. Leave the call room, examine the patient’s abdomen yourself, review MAR/bowel history/allergies, and answer a real clinical question.'
    },

    {
      id: 'case_haldol_hypoxia',
      showcase: true,
      chapter: 2,
      arrivalTime: '11:42 PM',
      priority: 'STAT',
      patient: 'Arthur Pendelton (79M)',
      room: '415A · General Med',
      issueShort: 'Agitation — RN asks for Haldol / Ativan',
      sender: 'RN Patel (Night Nurse)',
      senderRole: 'Floor Nurse',
      timerSeconds: 165,
      hasKnock: false,
      needsBedsideFirst: true,
      repageNags: [
        '415A is climbing over the bedrails! Please order Haldol NOW!',
        'I CANNOT keep him in bed—where is the Ativan or Haldol order?!'
      ],
      bedsideExam: {
        summary: 'At bedside: Nasal cannula is sitting on his forehead (SpO2 88% RA!), suprapubic fullness with tenderness on light palpation (bladder scan 780 mL!). Reassuring once O2 replaced.',
        unlockNote: 'Bedside Exam: NC dislodged (SpO2 88% -> 95% on 2L), palpable distended bladder (780 mL).'
      },
      chart: {
        mrn: 'MRN 3091-77',
        codeStatus: 'Full Code',
        allergies: 'Sulfa (Rash)',
        signout:
          '79M admitted for urosepsis (improving on cefepime). Foley catheter was removed at 4:00 PM for trial of void. Mild baseline cognitive impairment.',
        vitals: [
          { label: 'BP', val: '152/88', abnormal: true },
          { label: 'HR', val: '108 bpm', abnormal: true },
          { label: 'RR', val: '24', abnormal: true },
          { label: 'SpO2', val: '88% RA', abnormal: true },
          { label: 'Temp', val: '37.8°C', abnormal: false }
        ],
        labs: [
          { name: 'Sodium', val: '134 mEq/L', ref: '135–145', flag: 'low' },
          { name: 'Creatinine', val: '1.3 mg/dL', ref: '0.7–1.3', flag: 'normal' },
          { name: 'WBC', val: '11.2 K/uL', ref: '4.5–11.0', flag: 'high' },
          { name: 'Last Void', val: 'NONE x 8 hrs', ref: 'Foley out 4 PM', flag: 'high' }
        ],
        ecg: {
          mode: 'prolonged_qt',
          confirmed12Lead: false,
          teleCaption: 'Single-lead Telemetry: Sinus tachycardia ~108 bpm.',
          caption: 'Formal 12-Lead EKG: Sinus tachycardia 108 bpm, QTc = 498 ms (PROLONGED!). High torsades risk with Haldol.'
        },
        meds: [
          'Cefepime 1 g IV q8h',
          'Tamsulosin 0.4 mg PO qHS',
          'Home: Donepezil 10 mg daily'
        ],
        notes: [
          '11:38 PM RN Note: Patient restless, pulling at lines.',
          'I&O Flowsheet: Zero urine output documented since Foley removal at 4:00 PM.'
        ]
      },
      pagerThread: {
        topic: '415A acutely confused & pulling lines — sedative requested',
        initialMessages: [
          {
            from: 'incoming',
            time: '11:42 PM',
            text: 'Mr. Pendelton in 415A is super agitated and pulling at his IV. Can you put in PRN Haldol 5 mg IM or Ativan 1 mg IV so he settles down and sleeps?'
          }
        ],
        clarifyOption: {
          label: 'Ask RN: "Can you check a bladder scan and pulse ox while I walk to bedside?"',
          unlockNote: 'RN: "SpO2 is 88% off O2 and bladder scan is 780 mL—hurry down!"'
        },
        replies: [
          {
            id: 'reply_eval_causes',
            requiresChart: true,
            requiresBedside: true,
            requiresWorkupId: 'wu_ekg_415a',
            lockText: 'Complete STAT 12-Lead EKG + Bedside Exam (leave room [E]) first',
            label: '"Went to see him. He’s hypoxic and retaining urine, and his QTc is long. Fixing those first, no sedatives."',
            outcome: 'good',
            clinicalDelta: 5,
            tensionDelta: -3,
            responseMsg: 'RN Patel: "Thank you for coming down and catching that! O2 is back on (95%) and straight-cathing now—he’s already calmer."',
            logNote: 'Evaluated patient at bedside, found dislodged O2 (88%) & 780 mL urinary retention + QTc 498 ms; safely declined Haldol/Ativan.'
          },
          {
            id: 'reply_give_haldol',
            requiresChart: false,
            requiresBedside: false,
            label: '"Thanks for calling. I don’t want him losing that IV and missing his cefepime. Haldol 5 mg IM and Ativan 1 mg IV PRN are in."',
            outcome: 'bad',
            clinicalDelta: -24,
            tensionDelta: 20,
            responseMsg: '12:04 AM CODE / RAPID RESPONSE: Patient became obtunded, SpO2 79%, QTc 540 ms with NSVT runs after Haldol/Ativan masked hypoxia & urinary retention!',
            logNote: 'Ordered Haldol + Ativan from desk without bedside exam—missed SpO2 88%, QTc 498 ms, and 8h urinary retention.'
          },
          {
            id: 'reply_lowdose_haldol',
            requiresChart: false,
            requiresBedside: false,
            label: '"Let’s go gentle at his age. Haldol 0.5 mg IV once, recheck vitals in an hour, and page me if he’s no better."',
            outcome: 'bad',
            clinicalDelta: -16,
            tensionDelta: 12,
            responseMsg: 'RN Patel (11:58 PM): "He’s still confused and SpO2 dropped to 86%—his nasal cannula was off and his bladder is huge!"',
            logNote: 'Ordered low-dose Haldol without checking hypoxia, urinary retention, or QTc 498 ms.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Select immediate Epoch Orders for Arthur Pendelton (415A):',
        workupOrders: [
          {
            id: 'wu_ekg_415a',
            title: 'STAT 12-Lead EKG',
            desc: 'Measure true QTc & rule out tachyarrhythmia before considering any antipsychotic.',
            durationSec: 5,
            clockMins: 8,
            quality: 'good',
            unlocksEcg: true,
            notification: '📋 RESULT READY (415A): STAT 12-Lead EKG shows QTc 498 ms (prolonged) — Haldol contraindicated!',
            resultText: '12-Lead EKG: Sinus tach 108 bpm, QTc 498 ms.'
          }
        ],
        options: [
          {
            id: 'ord_o2_bladder',
            title: 'Supplemental O2 + Straight Cath + Reorientation + Hold Sedatives',
            desc: 'Address reversible hypoxia and urinary retention.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: true,
            requiresWorkupId: 'wu_ekg_415a',
            patientOutcome: 'His SpO2 came up to 95% and the cath drained 780 mL. He was calm within the hour and slept without any sedatives.',
            feedback: 'Attending Note: Textbook delirium workup. Leaving the room caught hypoxia & retention, and the formal 12-lead EKG confirmed QTc 498 ms.'
          },
          {
            id: 'ord_ativan',
            title: 'Lorazepam (Ativan) 1 mg IV x1 + Continuous Pulse Oximetry',
            desc: 'Calm patient down.',
            quality: 'bad',
            clinicalDelta: -20,
            tensionDelta: 15,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'He stopped pulling at his IV because he was barely breathing. A rapid response was called for an SpO2 of 79%.',
            feedback: 'Attending Note: Benzodiazepines worsen delirium and cause respiratory arrest in hypoxic elderly patients.'
          },
          {
            id: 'ord_haldol_5',
            title: 'Haloperidol (Haldol) 5 mg IM x1 + Repeat EKG in the Morning',
            desc: 'Antipsychotic for acute agitation.',
            quality: 'bad',
            clinicalDelta: -20,
            tensionDelta: 15,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'His QTc stretched to 540 ms and telemetry caught runs of NSVT. He was still hypoxic, and his bladder was still full.',
            feedback: 'Attending Note: 5 mg IM Haldol with QTc 498 ms and unaddressed hypoxia/retention is dangerous.'
          },
          {
            id: 'ord_quetiapine',
            title: 'Quetiapine 25 mg PO x1 + Soft Wrist Restraints',
            desc: 'Oral atypical antipsychotic to prevent line pulling.',
            quality: 'bad',
            clinicalDelta: -14,
            tensionDelta: 10,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'He fought the restraints for an hour while his SpO2 stayed at 88%. The nurse found 780 mL in his bladder at the next check.',
            feedback: 'Attending Note: Restraints and sedatives do not treat hypoxia (SpO2 88%) or 780 mL urinary retention.'
          }
        ],
        indications: []
      },
      teachingPearl:
        'Never treat overnight delirium with Haldol or Ativan from the computer. Walk to the bedside and check oxygenation, urinary retention, pain, meds, and QTc.'
    },

    {
      id: 'case_sepsis_decompensation',
      showcase: true,
      chapter: 2,
      arrivalTime: '12:08 AM',
      priority: 'STAT',
      patient: 'Elena Morales (68F)',
      room: '403A · Medicine Floor',
      issueShort: 'BP 84/50, sleepy — RN asks to hold AM BP med',
      sender: 'RN Kim (Night Nurse)',
      senderRole: 'Floor Nurse',
      timerSeconds: 150,
      hasKnock: false,
      needsBedsideFirst: true,
      repageNags: [
        'BP just rechecked 80/46 on 403A! Are you coming down??',
        'She’s barely waking up to voice—please respond NOW!'
      ],
      bedsideExam: {
        summary: 'At bedside: Patient somnolent (arouses to sternal rub/loud voice), warm flushed skin, bounding pulses, rigors, dry mucous membranes, R base crackles, NO JVD or leg edema.',
        unlockNote: 'Bedside Exam: Lethargic, warm distributive shock physiology, clear left lung/R base crackles, no fluid overload.'
      },
      chart: {
        mrn: 'MRN 7742-19',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          '68F admitted yesterday for CAP on ceftriaxone + azithromycin. Baseline BP ~135/80, EF 60% last month, no heart failure.',
        vitals: [
          { label: 'BP', val: '84/50 (MAP 61)', abnormal: true },
          { label: 'HR', val: '118 bpm', abnormal: true },
          { label: 'RR', val: '26', abnormal: true },
          { label: 'SpO2', val: '91% 3L NC', abnormal: true },
          { label: 'Temp', val: '39.1°C', abnormal: true }
        ],
        labs: [
          { name: 'Creatinine (PM)', val: '1.7 mg/dL', ref: 'Baseline 0.9', flag: 'high' },
          { name: 'WBC (AM)', val: '16.8 K/uL', ref: '4.5–11.0', flag: 'high' },
          { name: 'Lactate', val: 'NOT ORDERED', ref: '< 2.0', flag: 'pending' },
          { name: 'Urine Output', val: '15 mL / 4 hrs', ref: '> 30 mL/hr', flag: 'low' }
        ],
        ecg: {
          mode: 'sinus_tach',
          confirmed12Lead: false,
          teleCaption: 'Single-lead Telemetry: Narrow-complex tachycardia ~118 bpm.',
          caption: 'Formal 12-Lead EKG: Sinus tachycardia at 118 bpm (clear P waves), no arrhythmia or ischemic ST changes.'
        },
        meds: [
          'Ceftriaxone 1 g IV daily + Azithromycin 500 mg IV',
          'Lisinopril 20 mg PO daily (due 8 AM)',
          'D5 1/2NS at 50 mL/hr'
        ],
        notes: [
          '12:05 AM RN Note: Febrile 39.1°C, rigors, harder to arouse. Manual BP 84/50.'
        ]
      },
      pagerThread: {
        topic: '403A hypotensive & febrile — sepsis alert',
        initialMessages: [
          {
            from: 'incoming',
            time: '12:08 AM',
            text: 'Ms. Morales in 403A has BP 84/50, HR 118, T 39.1, and she’s really sleepy. Should I just hold her morning lisinopril and maybe give a 250 mL bolus?'
          }
        ],
        clarifyOption: {
          label: 'Ask RN: "Do we have two working IVs ready? I’m walking down now."',
          unlockNote: 'RN: "Yes, 18G + 20G IVs ready—please hurry!"'
        },
        replies: [
          {
            id: 'reply_sepsis_bundle',
            requiresChart: true,
            requiresBedside: true,
            lockText: 'Inspect Epoch Summary AND examine patient at bedside (leave room [E]) first',
            label: '"Just saw her. This is septic shock. Lactate and cultures now, LR 30 mL/kg wide open, and I’m calling the ICU."',
            outcome: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            responseMsg: 'RN Kim: "Thank you for coming right down—getting cultures, lactate, and running LR wide open. Senior notified."',
            logNote: 'Evaluated hypotensive patient at bedside, recognized septic shock, and initiated full sepsis bundle + escalation.'
          },
          {
            id: 'reply_hold_lisinopril',
            requiresChart: false,
            requiresBedside: false,
            label: '"Agree, hold the morning lisinopril. Give 250 mL of NS so we don’t flood her lungs with that pneumonia, and recheck her BP in 2 hours."',
            outcome: 'bad',
            clinicalDelta: -24,
            tensionDelta: 18,
            responseMsg: '12:35 AM RAPID RESPONSE: BP dropped to 68/40, lactate 5.4, obtunded—ICU called for emergent pressors!',
            logNote: 'Under-treated septic shock from the computer without bedside eval.'
          },
          {
            id: 'reply_tylenol_500',
            requiresChart: false,
            requiresBedside: false,
            label: '"The fever is probably driving her heart rate. Acetaminophen 650 mg PO, 500 mL NS over 2 hours, and page me if her MAP drops below 60."',
            outcome: 'bad',
            clinicalDelta: -18,
            tensionDelta: 14,
            responseMsg: '12:28 AM RN Kim: "She can’t swallow Tylenol safely because she’s too somnolent and BP is now 74/44!"',
            logNote: 'Missed septic shock progression with inadequate 500 mL slow fluid order and no cultures/lactate.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Execute immediate Epoch Orders for Elena Morales (403A):',
        workupOrders: [
          {
            id: 'wu_ekg_403a',
            title: 'STAT 12-Lead EKG',
            desc: 'Confirm sinus tachycardia vs. arrhythmia (AFib RVR / SVT) causing hypotension.',
            durationSec: 5,
            clockMins: 6,
            quality: 'good',
            unlocksEcg: true,
            notification: '📋 RESULT READY (403A): STAT 12-Lead EKG — Sinus tachycardia 118 bpm, no AFib/SVT or STEMI.',
            resultText: '12-Lead EKG: Sinus tachycardia 118 bpm, no acute ischemia.'
          },
          {
            id: 'wu_lactate_403a',
            title: 'STAT Serum Lactate + Blood Cultures x2',
            desc: 'Quantify sepsis hypoperfusion & draw cultures before broadening antibiotics.',
            durationSec: 6,
            clockMins: 10,
            quality: 'good',
            unlocksEcg: false,
            notification: '🚨 LAB RESULT (403A): STAT Lactate = 3.8 mmol/L ! (Sepsis hypoperfusion)',
            resultText: 'STAT Lactate 3.8 mmol/L (HIGH); blood cultures x2 incubating.'
          }
        ],
        options: [
          {
            id: 'ord_sepsis_full',
            title: 'LR 30 mL/kg + Vanc/Cefepime + Hold Lisinopril + Call ICU',
            desc: 'Full sepsis resuscitation after bedside volume assessment.',
            quality: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: true,
            patientOutcome: 'Her MAP came up to 68 with fluids, and the ICU took her for close monitoring. She was awake and talking by morning.',
            feedback: 'Attending Note: Rapid bedside evaluation confirmed fluid-tolerant septic shock. Early bundle & escalation save lives.'
          },
          {
            id: 'ord_250_bolus',
            title: 'Hold Lisinopril + 250 mL NS Bolus + Recheck BP in 2 Hours + AM Labs',
            desc: 'Conservative fluid challenge.',
            quality: 'bad',
            clinicalDelta: -20,
            tensionDelta: 15,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'Her BP was 68/40 at the recheck with a lactate of 5.4. She went to the ICU on pressors two hours later than she should have.',
            feedback: 'Attending Note: MAP 61 with fever, tachycardia, AKI, and lethargy is septic shock—250 mL and waiting is unsafe.'
          },
          {
            id: 'ord_midodrine',
            title: 'Midodrine 5 mg PO TID + 500 mL NS Bolus + Acetaminophen for Fever',
            desc: 'Oral vasopressor support.',
            quality: 'bad',
            clinicalDelta: -18,
            tensionDelta: 14,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'She was too sleepy to swallow the pills. Her BP kept falling, and a rapid response sent her to the ICU for pressors.',
            feedback: 'Attending Note: Oral midodrine is inappropriate for acute septic shock with encephalopathy.'
          }
        ],
        indications: []
      },
      teachingPearl:
        'When a nurse reports hypotension + tachycardia + altered mental status, leave the call room immediately to assess volume status and perfusion at bedside.'
    },

    {
      id: 'case_hyperkalemia_ecg',
      showcase: true,
      chapter: 3,
      arrivalTime: '12:34 AM',
      priority: 'STAT',
      patient: 'Marcus Vance (59M)',
      room: '419B · Medicine Tele',
      issueShort: 'K+ 6.4 — RN asks for oral binder for AM',
      sender: 'RN Davis (Night Nurse)',
      senderRole: 'Telemetry Nurse',
      timerSeconds: 140,
      hasKnock: false,
      needsBedsideFirst: false,
      repageNags: [
        'Telemetry alarming on 419B! T waves look huge—did you see my page?!',
        'HR just dipped to 48! Answer your pager!!'
      ],
      bedsideExam: {
        summary: 'At bedside: Mild generalized muscle weakness, HR 54 regular, tele monitor visibly shows tall tented T waves.',
        unlockNote: 'Bedside Exam: Mild proximal weakness, bradycardic at 54 bpm with peaked T waves on bedside monitor.'
      },
      chart: {
        mrn: 'MRN 6012-88',
        codeStatus: 'Full Code',
        allergies: 'Penicillin (Anaphylaxis)',
        signout:
          '59M with ESRD on MWF hemodialysis admitted for AV fistula infection evaluation. Missed Monday outpatient dialysis.',
        vitals: [
          { label: 'BP', val: '146/84', abnormal: false },
          { label: 'HR', val: '54 bpm', abnormal: true },
          { label: 'RR', val: '18', abnormal: false },
          { label: 'SpO2', val: '96% RA', abnormal: false },
          { label: 'Temp', val: '36.9°C', abnormal: false }
        ],
        labs: [
          { name: 'Potassium (12:28 AM)', val: '6.4 mEq/L', ref: '3.5–5.1 (not hemolyzed)', flag: 'high' },
          { name: 'Creatinine', val: '8.9 mg/dL', ref: 'ESRD', flag: 'high' },
          { name: 'Bicarbonate', val: '17 mEq/L', ref: '22–28', flag: 'low' },
          { name: 'Glucose', val: '142 mg/dL', ref: '70–100', flag: 'normal' }
        ],
        ecg: {
          mode: 'hyperkalemia',
          confirmed12Lead: false,
          teleCaption: 'Single-lead Telemetry Alarm: Sinus bradycardia 54 bpm with abnormal T-wave morphology alarm.',
          caption: 'Formal 12-Lead EKG: Sinus bradycardia 54 bpm, tall peaked T waves in V2–V4, widened QRS (124 ms)!'
        },
        meds: [
          'Vancomycin 1 g IV (renally dosed)',
          'Sevelamer 800 mg TID w/ meals',
          'NO potassium-lowering meds ordered'
        ],
        notes: [
          '12:30 AM Lab Call: Critical K+ 6.4 mEq/L, NOT hemolyzed. Telemetry shows new peaked T waves.'
        ]
      },
      pagerThread: {
        topic: '419B critical K+ 6.4 — oral binder requested',
        initialMessages: [
          {
            from: 'incoming',
            time: '12:34 AM',
            text: 'Lab just called critical K+ 6.4 on Mr. Vance (419B). Can you order Lokelma or Kayexalate so we can give it in the morning?'
          }
        ],
        clarifyOption: {
          label: 'Ask RN: "Has the 12-lead ECG been uploaded and how is his telemetry rhythm?"',
          unlockNote: 'RN: "Uploaded to Epoch—T waves are huge and HR dropped to 54!"'
        },
        replies: [
          {
            id: 'reply_hyperk_emergent',
            requiresChart: true,
            requiresWorkupId: 'wu_ekg_419b',
            requiresBedside: false,
            lockText: 'Order & review STAT 12-Lead EKG in Epoch first!',
            label: '"The 12-lead already shows changes, so this can’t wait. Calcium now, then insulin and D50, and I’m paging Nephro for dialysis."',
            outcome: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            responseMsg: 'RN Davis: "Drawing up Calcium Gluconate right now—thank you!"',
            logNote: 'Recognized hyperkalemic ECG changes and initiated immediate IV Calcium + shifting + Nephrology.'
          },
          {
            id: 'reply_oral_binder',
            requiresChart: false,
            requiresBedside: false,
            label: '"Let’s not wait for morning. Give Lokelma 10 g PO now, keep him on telemetry, and repeat the BMP at 6 AM so Nephro has it for dialysis planning."',
            outcome: 'bad',
            clinicalDelta: -26,
            tensionDelta: 20,
            responseMsg: '12:52 AM CODE BLUE: Telemetry progressed to sine-wave pattern and PEA arrest!',
            logNote: 'Missed peaked T waves on ECG and ordered slow oral K+ binder for K+ 6.4 in ESRD.'
          },
          {
            id: 'reply_lasix_only',
            requiresChart: false,
            requiresBedside: false,
            label: '"Give furosemide 40 mg IV and Lokelma 10 g PO now, then recheck the potassium in 4 hours. Page me if it’s above 6.5."',
            outcome: 'bad',
            clinicalDelta: -22,
            tensionDelta: 16,
            responseMsg: 'RN Davis: "He’s anuric ESRD on dialysis—Lasix won’t work and his QRS is widening!"',
            logNote: 'Ordered loop diuretic in anuric ESRD patient with hyperkalemic ECG changes.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Select emergent Epoch Orders for Marcus Vance (419B):',
        workupOrders: [
          {
            id: 'wu_ekg_419b',
            title: 'STAT 12-Lead EKG',
            desc: 'Confirm precordial peaked T waves & QRS widening before/while mobilizing treatment.',
            durationSec: 5,
            clockMins: 5,
            quality: 'good',
            unlocksEcg: true,
            notification: '🚨 RESULT READY (419B): STAT 12-Lead EKG — Peaked T waves & widened QRS (124 ms)!',
            resultText: '12-Lead EKG: Peaked T waves V2–V4, QRS 124 ms, HR 54.'
          }
        ],
        options: [
          {
            id: 'ord_hyperk_bundle',
            title: 'Calcium Gluconate + Insulin 5U/D50 + Albuterol + Nephrology for HD',
            desc: 'Stabilize myocardium, shift K+, arrange dialysis.',
            quality: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            requiresWorkupId: 'wu_ekg_419b',
            patientOutcome: 'His QRS narrowed within minutes of the calcium. Nephrology dialyzed him before sunrise.',
            feedback: 'Attending Note: Spot-on! You obtained a formal 12-lead EKG to verify conduction changes, then gave IV Calcium + renal-dose insulin (5U) + HD.'
          },
          {
            id: 'ord_lokelma_only',
            title: 'Lokelma 10 g PO + Insulin 5U IV + D50W + Telemetry + Repeat BMP in 2 Hours',
            desc: 'Shift and bind potassium.',
            quality: 'bad',
            clinicalDelta: -16,
            tensionDelta: 12,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'His QRS kept widening before the insulin took effect. He coded, got calcium during the code, and went to the ICU.',
            feedback: 'Attending Note: Shifting K+ without IV Calcium Gluconate leaves the myocardium unprotected when peaked T waves/widened QRS are present, and HD is still needed for ESRD.'
          },
          {
            id: 'ord_insulin_no_ca',
            title: 'Insulin 10U IV + D50W + Albuterol + Furosemide 40 mg IV + Repeat BMP',
            desc: 'Shift and diurese potassium.',
            quality: 'mixed',
            clinicalDelta: -10,
            tensionDelta: 8,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'He made no urine with the furosemide, and his glucose fell to 41 at 3 AM. His EKG changes were still there when Nephrology arrived.',
            feedback: 'Attending Note: Missing Calcium Gluconate leaves the myocardium unprotected, Furosemide fails in anuric ESRD, and 10U insulin risks severe hypoglycemia in ESRD.'
          }
        ],
        indications: []
      },
      teachingPearl:
        'Hyperkalemia with ECG changes (peaked T waves, widened QRS, bradycardia) is an immediate cardiac emergency: stabilize with IV Calcium Gluconate first, then shift, then remove.'
    },

    // ================= FULL SHIFT CASES (6 - 10) =================
    {
      id: 'case_t1dm_npo',
      showcase: false,
      chapter: 3,
      arrivalTime: '1:18 AM',
      priority: 'URGENT',
      patient: 'Tyler Brooks (26M)',
      room: '406B · Medicine Floor',
      issueShort: 'NPO at midnight — RN asks to hold ALL insulin',
      sender: 'RN Alvarez (Night Nurse)',
      senderRole: 'Floor Nurse',
      timerSeconds: 190,
      hasKnock: false,
      needsBedsideFirst: false,
      repageNags: [
        'Lantus is overdue in the MAR—are we holding all his insulin or giving it?!'
      ],
      bedsideExam: {
        summary: 'Patient awake, mild leg pain, breathing comfortably, no Kussmaul respirations or fruity odor.',
        unlockNote: 'Bedside Exam: Alert, stable vitals, localized leg cellulitis/abscess without systemic DKA signs.'
      },
      chart: {
        mrn: 'MRN 5120-31',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          '26M with Type 1 Diabetes Mellitus (HbA1c 8.4%) admitted for leg abscess, scheduled for morning OR I&D. NPO after midnight.',
        vitals: [
          { label: 'BP', val: '118/72', abnormal: false },
          { label: 'HR', val: '82 bpm', abnormal: false },
          { label: 'RR', val: '16', abnormal: false },
          { label: 'SpO2', val: '99% RA', abnormal: false },
          { label: 'Temp', val: '37.3°C', abnormal: false }
        ],
        labs: [
          { name: 'POC Glucose (1:00 AM)', val: '194 mg/dL', ref: '70–140', flag: 'high' },
          { name: 'Potassium', val: '4.1 mEq/L', ref: '3.5–5.1', flag: 'normal' },
          { name: 'Bicarbonate', val: '24 mEq/L', ref: '22–28', flag: 'normal' }
        ],
        ecg: null,
        meds: [
          'Insulin Glargine (Lantus) 24 units SubQ qHS (due now)',
          'Insulin Lispro 6 units SubQ AC meals + correctional scale',
          'Cefazolin 1 g IV q8h'
        ],
        notes: [
          'Surgical Note: NPO after midnight.',
          'PMH Highlight: TYPE 1 DIABETES — prior DKA admission 6 months ago.'
        ]
      },
      pagerThread: {
        topic: '406B NPO at midnight — nurse wants to hold Lantus',
        initialMessages: [
          {
            from: 'incoming',
            time: '1:18 AM',
            text: 'Tyler in 406B is NPO after midnight. Should I hold all his insulin tonight including his 24 units of Lantus so he doesn’t crash?'
          }
        ],
        clarifyOption: {
          label: 'Ask RN: "Confirm his latest POC glucose and that he’s Type 1 DM?"',
          unlockNote: 'RN: "Yes, Type 1 DM—fingerstick is 194 mg/dL."'
        },
        replies: [
          {
            id: 'reply_keep_basal',
            requiresChart: true,
            requiresBedside: false,
            lockText: 'Inspect Epoch Summary (DM type & glucose) first',
            label: '"He’s Type 1, so he still needs basal. Give 20 units of Lantus, hold the mealtime Lispro, and run D5 1/2NS."',
            outcome: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            responseMsg: 'RN Alvarez: "Got it, thank you for explaining! Giving 20 units Lantus and starting D5 1/2NS."',
            logNote: 'Prevented iatrogenic DKA by continuing reduced basal insulin + D5 fluids in NPO Type 1 DM patient.'
          },
          {
            id: 'reply_hold_all',
            requiresChart: false,
            requiresBedside: false,
            label: '"Good thinking, I don’t want him going low before the OR. Hold all his insulin, including the Lantus, and check a glucose every 4 hours."',
            outcome: 'bad',
            clinicalDelta: -20,
            tensionDelta: 14,
            responseMsg: '5:30 AM LABS: Glucose 412, Bicarb 14, AG 22 — patient developed overnight DKA!',
            logNote: 'Held all basal insulin in Type 1 DM overnight, precipitating DKA.'
          },
          {
            id: 'reply_lispro_scale_only',
            requiresChart: false,
            requiresBedside: false,
            label: '"Hold the Lantus tonight since he won’t be eating. We’ll cover him with the Lispro correction scale if he goes over 200."',
            outcome: 'bad',
            clinicalDelta: -16,
            tensionDelta: 10,
            responseMsg: '5:15 AM LABS: Glucose 368, Bicarb 16, AG 19 — Type 1 DM patients still go into DKA without continuous basal insulin.',
            logNote: 'Relied on correctional sliding scale alone without basal insulin in Type 1 DM.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Select Epoch Orders for Tyler Brooks (406B):',
        options: [
          {
            id: 'ord_basal_d5',
            title: 'Lantus 20 units + Hold Mealtime Lispro + D5 1/2NS + q4h Glucose',
            desc: 'Prevents ketogenesis while protecting against hypoglycemia while NPO.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'His glucose stayed between 130 and 180 overnight. He went to the OR on time.',
            feedback: 'Attending Note: Type 1 diabetics ALWAYS need basal insulin, even when NPO.'
          },
          {
            id: 'ord_hold_everything',
            title: 'Hold Basal and Bolus Insulin + NS Maintenance + q4h Glucose Checks',
            desc: 'Zero insulin overnight while NPO.',
            quality: 'bad',
            clinicalDelta: -20,
            tensionDelta: 14,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'He was in DKA by 5:30 AM, with a glucose of 412 and a bicarb of 14. His surgery was canceled, and he went to step-down on an insulin drip.',
            feedback: 'Attending Note: Holding basal insulin in Type 1 DM causes DKA.'
          },
          {
            id: 'ord_sliding_only',
            title: 'Hold Lantus + Correctional Lispro q6h (BG > 200) + NS Maintenance',
            desc: 'Sliding scale coverage only overnight.',
            quality: 'bad',
            clinicalDelta: -16,
            tensionDelta: 10,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'The correction doses couldn’t keep up. He was in early DKA by 5:15 AM, and his surgery was postponed.',
            feedback: 'Attending Note: Correctional bolus insulin alone is insufficient in Type 1 DM without basal coverage.'
          }
        ],
        indications: []
      },
      teachingPearl:
        'Never hold all basal insulin in Type 1 Diabetes—even when NPO. Continue 75–80% basal insulin, hold nutritional boluses, add dextrose IV fluids, and monitor q4h glucose.'
    },

    {
      id: 'case_ambien_copd',
      showcase: false,
      chapter: 4,
      arrivalTime: '2:05 AM',
      priority: 'PRIORITY',
      patient: 'Diane Foster (71F)',
      room: '411A · Medicine Floor',
      issueShort: 'Demanding Ambien/Xanax on opioids + COPD',
      sender: 'RN Patel (Night Nurse)',
      senderRole: 'Floor Nurse',
      timerSeconds: 185,
      hasKnock: false,
      needsBedsideFirst: true,
      repageNags: [
        'Ms. Foster is yelling down the hall for Ambien—please put something in!!'
      ],
      bedsideExam: {
        summary: 'At bedside: Patient eyelids heavy between complaints, shallow slow breathing (RR 11-12), mildly somnolent from oxycodone + gabapentin; hip comfortable at rest.',
        unlockNote: 'Bedside Exam: Visually somnolent with shallow RR 11-12—sedative stacking would risk respiratory arrest.'
      },
      chart: {
        mrn: 'MRN 9204-55',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          '71F admitted for COPD exacerbation (chronic hypercapnia) and hip contusion. Receiving PRN oxycodone.',
        vitals: [
          { label: 'BP', val: '132/76', abnormal: false },
          { label: 'HR', val: '76 bpm', abnormal: false },
          { label: 'RR', val: '12', abnormal: true },
          { label: 'SpO2', val: '89% 2L NC', abnormal: true },
          { label: 'Temp', val: '36.7°C', abnormal: false }
        ],
        labs: [
          { name: 'VBG pH / pCO2', val: '7.34 / 58', ref: 'Chronic CO2 retainer', flag: 'high' },
          { name: 'Creatinine', val: '0.9 mg/dL', ref: '0.6–1.1', flag: 'normal' }
        ],
        ecg: null,
        meds: [
          'Oxycodone 5 mg PO (GIVEN 45 MINUTES AGO)',
          'Gabapentin 300 mg PO TID',
          'Prednisone 40 mg PO daily'
        ],
        notes: [
          '1:55 AM RN Note: Asking for Ambien 10 mg or Xanax. Appears mildly drowsy between call-bell presses.'
        ]
      },
      pagerThread: {
        topic: '411A requesting Ambien/Xanax for sleep',
        initialMessages: [
          {
            from: 'incoming',
            time: '2:05 AM',
            text: 'Ms. Foster in 411A is pressing the call bell nonstop demanding Ambien 10 mg or Xanax to sleep. Can I just give one dose?'
          }
        ],
        clarifyOption: {
          label: 'Ask RN: "How awake is she right now after the oxycodone?"',
          unlockNote: 'RN: "Honestly pretty drowsy between bursts, RR is 12."'
        },
        replies: [
          {
            id: 'reply_refuse_sedative',
            requiresChart: true,
            requiresBedside: true,
            lockText: 'Inspect Epoch Summary AND see patient at bedside (leave room [E]) first',
            label: '"Just saw her. She’s already drowsy and breathing slowly, so no Ambien or Xanax tonight. Tylenol is fine, and please check her breathing every 2 hours."',
            outcome: 'good',
            clinicalDelta: 4,
            tensionDelta: -2,
            responseMsg: 'RN Patel: "Good point—once you pointed out the RR 12 + oxycodone she settled down."',
            logNote: 'Evaluated patient at bedside and avoided fatal sedative-opioid stacking in COPD CO2 retainer.'
          },
          {
            id: 'reply_give_ambien',
            requiresChart: false,
            requiresBedside: false,
            label: '"She takes it at home, so I’m comfortable with one dose. Ambien 10 mg PO once, and please space it out from her next oxycodone."',
            outcome: 'bad',
            clinicalDelta: -22,
            tensionDelta: 16,
            responseMsg: '3:15 AM RAPID RESPONSE: Unresponsive, RR 6, SpO2 74%, ABG pCO2 86—required Narcan and BiPAP!',
            logNote: 'Ordered Ambien 10 mg on top of oxycodone + gabapentin in CO2 retainer.'
          },
          {
            id: 'reply_xanax_half',
            requiresChart: false,
            requiresBedside: false,
            label: '"I’d avoid Ambien with her COPD. Let’s do a low dose of Xanax instead, 0.25 mg PO once, and keep her on 2 L."',
            outcome: 'bad',
            clinicalDelta: -18,
            tensionDelta: 14,
            responseMsg: '3:20 AM: Patient became progressively somnolent (RR 8, pCO2 78) from benzo + opioid + gabapentin synergy!',
            logNote: 'Ordered benzodiazepine on top of recent oxycodone + gabapentin in COPD CO2 retainer.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Select Epoch Orders for Diane Foster (411A):',
        options: [
          {
            id: 'ord_nonpharm_sleep',
            title: 'No Sedatives + Acetaminophen 650 mg PO + q2h RR/SpO2 Checks',
            desc: 'Avoid CNS depressants in hypercapnic COPD.',
            quality: 'good',
            clinicalDelta: 4,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: true,
            patientOutcome: 'She dozed off on her own 20 minutes later. Her breathing stayed steady all night.',
            feedback: 'Attending Note: Seeing her somnolent at bedside made the call obvious—never stack Z-drugs on opioids in COPD.'
          },
          {
            id: 'ord_ambien',
            title: 'Zolpidem (Ambien) 10 mg PO x1 + Hold Next Oxycodone Dose',
            desc: 'Give home sleep aid.',
            quality: 'bad',
            clinicalDelta: -22,
            tensionDelta: 16,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'She was found at 3:15 AM with a respiratory rate of 6 and an SpO2 of 74%. She needed naloxone and BiPAP.',
            feedback: 'Attending Note: High-risk sedative stacking in COPD with RR 12 and pCO2 58.'
          },
          {
            id: 'ord_xanax_025',
            title: 'Alprazolam (Xanax) 0.25 mg PO x1 + Continuous Pulse Ox',
            desc: 'Low-dose anxiolytic for sleep.',
            quality: 'bad',
            clinicalDelta: -18,
            tensionDelta: 14,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'The pulse ox alarmed at 3:20 AM. Her respiratory rate was 8 and her pCO2 was 78, and she spent the night on BiPAP.',
            feedback: 'Attending Note: Benzodiazepines combined with recent oxycodone + gabapentin suppress respiratory drive in CO2 retainers.'
          }
        ],
        indications: []
      },
      teachingPearl:
        'Always check the MAR for recent opioids/gabapentinoids and check respiratory effort at bedside before ordering sleep aids at night.'
    },

    {
      id: 'case_rbc_78',
      showcase: false,
      chapter: 4,
      arrivalTime: '2:45 AM',
      priority: 'PRIORITY',
      patient: 'Samuel Cho (74M)',
      room: '414B · Medicine Floor',
      issueShort: 'Hgb 8.4 — Senior asks to transfuse 1u PRBC',
      sender: 'Dr. Vasquez (PGY-3 Senior)',
      senderRole: 'Senior Resident',
      timerSeconds: 195,
      hasKnock: true,
      needsBedsideFirst: false,
      repageNags: [
        'Did you order that 1 unit PRBC for 414B yet? Blood bank takes forever.'
      ],
      bedsideExam: {
        summary: 'At bedside: Resting calmly, pink conjunctiva, mild bibasilar crackles + 1+ ankle edema (chronic HFrEF). No melena, no dyspnea, no chest pain.',
        unlockNote: 'Bedside Exam: Volume-replete with mild chronic crackles/ankle edema, asymptomatic.'
      },
      knockData: {
        speaker: 'Dr. Vasquez · PGY-3 Senior',
        role: 'DOOR KNOCK · CORRIDOR',
        dialogue:
          '"Hey, 414B’s midnight Hgb came back 8.4. Just order 1 unit of PRBCs overnight so the day team doesn’t start rounds with a hemoglobin in the 8s."',
        choices: [
          {
            id: 'knock_check_hgb',
            label: '"Let me look at his trend and EF first. I’m worried about overloading him."',
            clinicalDelta: 3,
            tensionDelta: 0,
            subtitle: 'Dr. Vasquez: "Fair, check his chart and let me know."'
          },
          {
            id: 'knock_order_blood',
            label: '"Sure thing. I’ll order 1 unit now so his CBC looks better by the time the day team rounds."',
            clinicalDelta: -10,
            tensionDelta: 10,
            subtitle: 'Dr. Vasquez: "Thanks."'
          }
        ]
      },
      chart: {
        mrn: 'MRN 2188-90',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          '74M admitted 3 days ago for small gastritis bleed (scoped yesterday, clean base, no active bleeding). HFrEF (EF 32%).',
        vitals: [
          { label: 'BP', val: '126/74', abnormal: false },
          { label: 'HR', val: '70 bpm', abnormal: false },
          { label: 'RR', val: '17', abnormal: false },
          { label: 'SpO2', val: '95% RA', abnormal: false },
          { label: 'Temp', val: '36.8°C', abnormal: false }
        ],
        labs: [
          { name: 'Hemoglobin (2:30 AM)', val: '8.4 g/dL', ref: 'Was 8.5 at 2 PM', flag: 'low' },
          { name: 'BUN / Cr', val: '18 / 1.1', ref: 'Stable', flag: 'normal' },
          { name: 'BNP (Admission)', val: '1,480 pg/mL', ref: '< 100', flag: 'high' }
        ],
        ecg: null,
        meds: [
          'Pantoprazole 40 mg PO BID',
          'Furosemide 20 mg PO daily',
          'Carvedilol 6.25 mg PO BID'
        ],
        notes: [
          '2:35 AM RN Note: No melena x48 hrs. Denies chest pain, dyspnea, or dizziness.'
        ]
      },
      pagerThread: {
        topic: '414B Hgb 8.4 — senior wants prophylactic PRBC transfusion',
        initialMessages: [
          {
            from: 'incoming',
            time: '2:45 AM',
            text: 'Any update on 414B’s 1 unit PRBC order for that Hgb 8.4?'
          }
        ],
        clarifyOption: {
          label: 'Ask RN: "Any melena, dizziness, or shortness of breath?"',
          unlockNote: 'RN: "None at all, sleeping comfortably, BP 126/74, HR 70."'
        },
        replies: [
          {
            id: 'reply_restrictive_hgb',
            requiresChart: true,
            requiresBedside: false,
            lockText: 'Inspect Epoch Summary (Hgb trend, EF 32%, BNP) first',
            label: '"His Hgb is flat at 8.4, he isn’t bleeding, and his EF is 32%. I’d hold the blood and recheck in the morning."',
            outcome: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            responseMsg: 'Senior: "You’re right—good catch on the EF 32% and stable trend. Hold the blood."',
            logNote: 'Withheld unnecessary PRBC transfusion at Hgb 8.4 in stable HFrEF patient.'
          },
          {
            id: 'reply_transfuse_78',
            requiresChart: false,
            requiresBedside: false,
            label: '"Ordered 1 unit of PRBCs over 2 hours. With his heart failure I’d rather have him above 9, and the post-transfusion CBC will be back by rounds."',
            outcome: 'bad',
            clinicalDelta: -14,
            tensionDelta: 14,
            responseMsg: '4:10 AM: Patient developed acute dyspnea, SpO2 87%, frothy sputum (TACO) requiring IV Lasix!',
            logNote: 'Transfused stable Hgb 8.4 in HFrEF patient, causing TACO.'
          },
          {
            id: 'reply_transfuse_lasix',
            requiresChart: false,
            requiresBedside: false,
            label: '"Ordering 1 unit of PRBCs with furosemide 20 mg IV so he gets the blood without the extra volume."',
            outcome: 'mixed',
            clinicalDelta: -8,
            tensionDelta: 6,
            responseMsg: 'Senior: "Wait—if he’s stable at 8.4 without active bleeding, why transfuse at all with EF 32%?"',
            logNote: 'Transfused asymptomatic Hgb 8.4 unnecessarily despite pre-medicating with furosemide.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Choose Epoch Orders for Samuel Cho (414B):',
        options: [
          {
            id: 'ord_hold_prbc',
            title: 'Hold PRBCs + Continue PPI and Home Furosemide + Morning CBC',
            desc: 'Monitor stable hemoglobin.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'His morning hemoglobin was 8.5. He went home the next day without a transfusion.',
            feedback: 'Attending Note: Great advocacy for evidence-based transfusion thresholds and preventing TACO.'
          },
          {
            id: 'ord_prbc_1u',
            title: 'Transfuse 1 Unit PRBCs over 2 Hours + Post-Transfusion CBC',
            desc: 'Raise Hgb > 9.',
            quality: 'bad',
            clinicalDelta: -14,
            tensionDelta: 12,
            needsIndication: true,
            requiresBedside: false,
            patientOutcome: 'He was short of breath by 4:10 AM with an SpO2 of 87%. He had transfusion-associated circulatory overload (TACO) and needed oxygen and IV diuretics.',
            feedback: 'Attending Note: Treating a number (8.4 vs 8.5) instead of the patient caused avoidable volume overload.'
          },
          {
            id: 'ord_prbc_lasix',
            title: 'Transfuse 1 Unit PRBCs over 4 Hours + Furosemide 20 mg IV First',
            desc: 'Slow transfusion with diuretic.',
            quality: 'mixed',
            clinicalDelta: -8,
            tensionDelta: 6,
            needsIndication: true,
            requiresBedside: false,
            patientOutcome: 'He got through it without overload. He also took on the risks of a transfusion he didn’t need.',
            feedback: 'Attending Note: This transfusion still wasn’t indicated. The usual cutoff for stable inpatients is 7 g/dL, and 8 is reasonable with heart disease. He is above both.'
          }
        ],
        indications: [
          { id: 'ind_low_hgb', text: 'Hgb 8.4', quality: 'bad' },
          { id: 'ind_symp', text: 'Asymptomatic Hgb 8.4 (EF 32%)', quality: 'bad' }
        ]
      },
      teachingPearl:
        'For stable inpatients who aren’t bleeding, the usual transfusion cutoff is Hgb < 7 g/dL. With heart disease, < 8 is a reasonable cutoff (AABB 2023). Active ACS is a separate question.'
    },

    {
      id: 'case_pe_ddimer',
      showcase: false,
      chapter: 5,
      arrivalTime: '3:22 AM',
      priority: 'STAT',
      patient: 'Claire Jenkins (61F)',
      room: '409A · Ortho/Med Co-Mgt',
      issueShort: 'Post-op tachycardia/hypoxia — told to send D-dimer',
      sender: 'Co-Intern / Senior',
      senderRole: 'Night Team',
      timerSeconds: 160,
      hasKnock: false,
      needsBedsideFirst: true,
      repageNags: [
        '409A still tachycardic to 116—did you send the D-dimer or examine her?!'
      ],
      bedsideExam: {
        summary: 'At bedside: Tachypneic at 24/min, sharp right pleuritic chest pain on inspiration, lungs clear bilaterally, asymmetric warm tender right calf swelling (+3 cm).',
        unlockNote: 'Bedside Exam: Clear lungs + asymmetric right calf swelling + pleuritic pain -> classic PE.'
      },
      chart: {
        mrn: 'MRN 6630-41',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          '61F POD3 right total knee arthroplasty (TKA). Missed 2 doses of enoxaparin due to dressing ooze.',
        vitals: [
          { label: 'BP', val: '112/70', abnormal: false },
          { label: 'HR', val: '114 bpm', abnormal: true },
          { label: 'RR', val: '24', abnormal: true },
          { label: 'SpO2', val: '90% RA', abnormal: true },
          { label: 'Temp', val: '37.4°C', abnormal: false }
        ],
        labs: [
          { name: 'Creatinine', val: '0.8 mg/dL', ref: '0.6–1.1', flag: 'normal' },
          { name: 'Hemoglobin', val: '10.6 g/dL', ref: '12.0–15.5', flag: 'low' }
        ],
        ecg: {
          mode: 'sinus_tach',
          confirmed12Lead: false,
          teleCaption: 'Single-lead Telemetry: Tachycardic 114 bpm.',
          caption: 'Formal 12-Lead EKG: Sinus tachycardia 114 bpm, mild S1Q3T3 pattern, no STEMI/AFib.'
        },
        meds: [
          'Enoxaparin 40 mg SubQ daily (HELD x2 days)',
          'Acetaminophen 650 mg PO q6h'
        ],
        notes: [
          '3:18 AM RN Note: Acute sharp right pleuritic chest pain and dyspnea.'
        ]
      },
      pagerThread: {
        topic: '409A post-op pleuritic pain & hypoxia — D-dimer vs CTA',
        initialMessages: [
          {
            from: 'incoming',
            time: '3:22 AM',
            text: 'Senior saw the page on 409A and said just send a D-dimer first before bothering CT—radiology hates overnight CTAs.'
          }
        ],
        clarifyOption: {
          label: 'Ask RN: "Put her on O2 if SpO2 < 92%, I’m coming to examine her legs & chest."',
          unlockNote: 'RN: "On 2L NC now, Cr is 0.8 and no contrast allergies!"'
        },
        replies: [
          {
            id: 'reply_cta_direct',
            requiresChart: true,
            requiresBedside: true,
            lockText: 'Inspect Epoch Summary AND examine patient at bedside (leave room [E]) first',
            label: '"Just saw her. With that calf and the missed enoxaparin, a D-dimer won’t help us. Ordering the CTA now."',
            outcome: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            responseMsg: 'Senior: "Good catch on the held enoxaparin & calf exam. Go straight to CTA."',
            logNote: 'Examined patient at bedside, bypassed post-op D-dimer, and ordered STAT CTA Chest.'
          },
          {
            id: 'reply_ddimer_delay',
            requiresChart: false,
            requiresBedside: false,
            label: '"Makes sense, she’s only a few days out from surgery. STAT D-dimer is in, and I’ll call Radiology for the CTA as soon as it’s positive."',
            outcome: 'bad',
            clinicalDelta: -18,
            tensionDelta: 14,
            responseMsg: '4:15 AM: D-dimer > 4,000 while O2 climbed to 6L and BP dropped to 94/60!',
            logNote: 'Ordered low-value D-dimer in high-risk post-op PE patient, delaying CTA.'
          },
          {
            id: 'reply_cxr_albuterol',
            requiresChart: false,
            requiresBedside: false,
            label: '"Could be atelectasis on POD3. Portable CXR and an albuterol neb first, and I’ll reassess her breathing in 45 minutes."',
            outcome: 'bad',
            clinicalDelta: -16,
            tensionDelta: 12,
            responseMsg: '4:00 AM: CXR clear, hypoxia worsened to 85% on 4L NC—delayed diagnosis of massive PE!',
            logNote: 'Delayed CTA Chest with empiric bronchodilator/CXR alone despite high Wells score.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Choose Epoch Orders & Indication for Claire Jenkins (409A):',
        workupOrders: [
          {
            id: 'wu_ekg_409a',
            title: 'STAT 12-Lead EKG',
            desc: 'Rule out SVT/AFib/ACS in acute post-op tachycardia & pleuritic chest pain.',
            durationSec: 5,
            clockMins: 6,
            quality: 'good',
            unlocksEcg: true,
            notification: '📋 RESULT READY (409A): STAT 12-Lead EKG — Sinus tach 114 bpm, no STEMI/AFib.',
            resultText: '12-Lead EKG: Sinus tachycardia 114 bpm, mild RV strain, no STEMI.'
          }
        ],
        options: [
          {
            id: 'ord_cta_pe',
            title: 'STAT CTA Chest (PE Protocol) + Supplemental O2 + Anticoagulation Prep',
            desc: 'Direct imaging for high pretest probability PE.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: true,
            requiresBedside: true,
            patientOutcome: 'The CTA showed a right main pulmonary artery embolus. She started anticoagulation that night, and her oxygen needs improved by morning.',
            feedback: 'Attending Note: Bedside calf/lung exam + high Wells + Cr 0.8 = straight to CTA Chest with a crisp indication.'
          },
          {
            id: 'ord_ddimer_only',
            title: 'STAT D-Dimer + Supplemental O2 + CTA Chest if D-Dimer Is Positive',
            desc: 'Screen with D-dimer first.',
            quality: 'bad',
            clinicalDelta: -16,
            tensionDelta: 12,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'The D-dimer was over 4,000, as expected after surgery. While you waited for it, her BP fell to 94/60 and she needed 6 L of oxygen.',
            feedback: 'Attending Note: D-dimer never rules out PE in high pretest probability or recent orthopedic surgery.'
          },
          {
            id: 'ord_cxr_only',
            title: 'Portable Chest X-Ray + Restart Prophylactic Enoxaparin 40 mg Daily',
            desc: 'Check for post-op atelectasis/pneumonia.',
            quality: 'bad',
            clinicalDelta: -18,
            tensionDelta: 14,
            needsIndication: true,
            requiresBedside: false,
            patientOutcome: 'The X-ray was clear, and she kept getting worse. Her PE was found hours later, after a rapid response.',
            feedback: 'Attending Note: Prophylactic enoxaparin does not treat an acute PE, and CXR cannot rule out PE.'
          }
        ],
        indications: [
          { id: 'ind_pain_pe', text: 'Chest pain', quality: 'bad' },
          { id: 'ind_good_pe', text: 'POD3 TKA (held ppx), acute pleuritic chest pain, calf swelling, HR 114, SpO2 90% — eval for PE', quality: 'good' }
        ]
      },
      teachingPearl:
        'D-dimer only rules out PE in LOW/intermediate probability—and is routinely elevated post-op. Examine the patient, go straight to CTA Chest, and write a full indication.'
    },

    {
      id: 'case_diluted_k',
      showcase: false,
      chapter: 6,
      arrivalTime: '4:12 AM',
      priority: 'URGENT',
      patient: 'Robert Miller (55M)',
      room: '417A · Surgery/Med',
      issueShort: 'Sudden K+ 2.3 — RN wants 40 mEq IV KCl STAT',
      sender: 'RN Kim (Night Nurse)',
      senderRole: 'Floor Nurse',
      timerSeconds: 175,
      hasKnock: false,
      needsBedsideFirst: false,
      repageNags: [
        'Critical K+ 2.3 is sitting unacknowledged! Should I hang the 40 mEq IV KCl?!'
      ],
      bedsideExam: {
        summary: 'At bedside: Patient comfortable, normal strength, D5 1/2NS running briskly in Left AC just proximal to the fresh blood-draw tape on the Left wrist.',
        unlockNote: 'Bedside Exam: Asymptomatic; phlebotomy site was directly proximal/distal to running Left AC D5 1/2NS.'
      },
      chart: {
        mrn: 'MRN 1194-07',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          '55M POD1 uncomplicated ventral hernia repair, receiving D5 1/2NS at 125 mL/hr in left antecubital IV. Normal renal function.',
        vitals: [
          { label: 'BP', val: '122/76', abnormal: false },
          { label: 'HR', val: '74 bpm', abnormal: false },
          { label: 'RR', val: '16', abnormal: false },
          { label: 'SpO2', val: '98% RA', abnormal: false },
          { label: 'Temp', val: '36.7°C', abnormal: false }
        ],
        labs: [
          { name: 'Potassium (4:00 AM)', val: '2.3 mEq/L (was 4.1!)', ref: '3.5–5.1', flag: 'low' },
          { name: 'Sodium (4:00 AM)', val: '119 mEq/L (was 139!)', ref: '135–145', flag: 'low' },
          { name: 'Calcium (4:00 AM)', val: '5.4 mg/dL (was 9.1!)', ref: '8.5–10.2', flag: 'low' },
          { name: 'Glucose (4:00 AM)', val: '485 mg/dL (was 98!)', ref: '70–100', flag: 'high' },
          { name: 'Hemoglobin (4:00 AM)', val: '8.1 g/dL (was 13.0!)', ref: '13.5–17.5', flag: 'low' }
        ],
        ecg: {
          mode: 'normal',
          caption: 'Telemetry: Normal sinus rhythm 74 bpm, normal T waves, NO U waves!'
        },
        meds: [
          'D5 1/2NS + 0 KCl infusing in Left AC at 125 mL/hr',
          'Ondansetron 4 mg IV q6h PRN'
        ],
        notes: [
          '4:05 AM Phlebotomy Log: Blood drawn from Left wrist (same arm as running D5 1/2NS).'
        ]
      },
      pagerThread: {
        topic: '417A critical K+ 2.3 — IV KCl rider requested',
        initialMessages: [
          {
            from: 'incoming',
            time: '4:12 AM',
            text: 'Lab paged a critical K+ of 2.3 on Mr. Miller in 417A! Should I start a 40 mEq IV KCl rider right now?'
          }
        ],
        clarifyOption: {
          label: 'Ask RN: "Was the 4 AM lab drawn from the Left arm with the running D5 1/2NS?"',
          unlockNote: 'RN: "Oh!! Phlebotomy drew from his Left arm while D5 1/2NS was running—and he feels totally fine!"'
        },
        replies: [
          {
            id: 'reply_repeat_draw',
            requiresChart: true,
            requiresBedside: false,
            lockText: 'Inspect ALL 4 AM Labs (Na, Ca, Glucose, Hgb) in Epoch first!',
            label: '"Hold off on that KCl. I think his IV fluids diluted this sample. Can you redraw a BMP from the other arm?"',
            outcome: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            responseMsg: 'RN Kim: "Great catch! Contralateral repeat just came back K+ 4.0, Na 138, Glucose 104!"',
            logNote: 'Recognized IV fluid dilution artifact and verified with contralateral redraw before giving IV KCl.'
          },
          {
            id: 'reply_give_kcl',
            requiresChart: false,
            requiresBedside: false,
            label: '"Yes, 2.3 is dangerous and I don’t want him in an arrhythmia. Start 40 mEq IV KCl now and recheck in 4 hours."',
            outcome: 'bad',
            clinicalDelta: -18,
            tensionDelta: 12,
            responseMsg: '5:05 AM: Repeat BMP after 40 mEq IV KCl came back K+ 6.2! Sample was diluted by D5 1/2NS.',
            logNote: 'Treated diluted IV-arm lab artifact with 40 mEq IV KCl, causing iatrogenic hyperkalemia.'
          },
          {
            id: 'reply_po_kcl_40',
            requiresChart: false,
            requiresBedside: false,
            label: '"He looks fine and he’s taking clears, so let’s go PO. KCl 40 mEq now, another 20 mEq in 2 hours, and recheck with morning labs."',
            outcome: 'bad',
            clinicalDelta: -12,
            tensionDelta: 8,
            responseMsg: '5:05 AM: Patient actually had K+ 4.0 at baseline—giving 60 mEq PO KCl pushed his K+ to 5.6!',
            logNote: 'Gave oral K+ replacement for an obvious IV-dilution lab artifact without rechecking.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Select Epoch Orders for Robert Miller (417A):',
        workupOrders: [
          {
            id: 'wu_bmp_417a',
            title: 'STAT Contralateral-Arm Repeat BMP',
            desc: 'Verify whether 4 AM K+ 2.3 (with Na 119 / Glu 485) is a D5 IV-arm dilution artifact.',
            durationSec: 6,
            clockMins: 12,
            quality: 'good',
            unlocksEcg: false,
            notification: '📋 LAB RESULT (417A): Opposite-arm BMP -> K+ 4.0, Na 138, Ca 9.1, Glucose 104!',
            resultText: 'STAT Contralateral BMP: K+ 4.0 mEq/L, Na 138 mEq/L, Ca 9.1 mg/dL, Glucose 104 mg/dL (confirms IV dilution!).'
          }
        ],
        options: [
          {
            id: 'ord_redraw_opposite',
            title: 'Hold Potassium + Continue Routine Post-Op Care',
            desc: 'Verify contralateral BMP first.',
            quality: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            requiresWorkupId: 'wu_bmp_417a',
            patientOutcome: 'The redraw showed a potassium of 4.0. He never got the KCl, and nobody had to call a rapid response.',
            feedback: 'Attending Note: Textbook critical-thinking catch! Ordering the contralateral BMP first proved it was IV contamination and spared the patient 40 mEq IV KCl.'
          },
          {
            id: 'ord_40_kcl',
            title: 'KCl 40 mEq IV over 4 Hours STAT + Magnesium Sulfate 2 g IV',
            desc: 'Aggressive IV electrolyte repletion.',
            quality: 'bad',
            clinicalDelta: -18,
            tensionDelta: 12,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'His potassium was really 4.0. After the IV KCl it was 6.2, and he spent the morning being treated for hyperkalemia.',
            feedback: 'Attending Note: Reading the rest of the BMP/CBC before reacting prevents iatrogenic hyperkalemia.'
          },
          {
            id: 'ord_60_po_kcl',
            title: 'KCl 40 mEq PO x1 + Repeat BMP in 4 Hours',
            desc: 'Oral potassium replacement.',
            quality: 'bad',
            clinicalDelta: -12,
            tensionDelta: 8,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'His potassium was really 4.0. The repeat was 5.4, and he needed extra lab draws to make sure it came back down.',
            feedback: 'Attending Note: Replacing potassium before verifying an obvious D5 dilution artifact causes iatrogenic hyperkalemia.'
          }
        ],
        indications: []
      },
      teachingPearl:
        'Always read the entire panel. Simultaneous drops in Na/K/Ca/Hgb with a bizarre glucose jump on D5 fluids means IV dilution until proven otherwise by a contralateral redraw.'
    },

    // ================= ED ADMISSION CONSULTS (REAL & BOGUS) =================
    {
      id: 'ed_htn_asymptomatic',
      showcase: true,
      isEdConsult: true,
      chapter: 3,
      arrivalTime: '12:48 AM',
      priority: 'PRIORITY',
      patient: 'Gloria Chen (56F)',
      room: 'ED Bay 4 · Emergency Dept',
      issueShort: 'ED Admit Consult: Asymptomatic HTN (BP 178/98)',
      sender: 'Dr. Park (ED Attending)',
      senderRole: 'ED Attending',
      timerSeconds: 210,
      hasKnock: false,
      needsBedsideFirst: true,
      repageNags: [
        'Still holding ED Bay 4 for Medicine admission—did you place the admit order yet?'
      ],
      bedsideExam: {
        summary: 'In ED Bay 4: Patient sitting upright texting on her phone, comfortable, zero headache, zero chest pain or dyspnea. Lungs clear, heart RRR, cranial nerves/neuro intact. Ran out of home lisinopril 4 days ago.',
        unlockNote: 'ED Bedside Exam: Completely asymptomatic, normal neuro/cardiopulmonary exam, ran out of home lisinopril.'
      },
      chart: {
        mrn: 'MRN 7044-18',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          'ED Triage Note: 56F presented for blood pressure check after reading 178/98 at pharmacy kiosk. Ran out of lisinopril 20 mg daily 4 days ago. No headache, vision changes, chest pain, or SOB.',
        vitals: [
          { label: 'BP', val: '176/96', abnormal: true },
          { label: 'HR', val: '74 bpm', abnormal: false },
          { label: 'RR', val: '16', abnormal: false },
          { label: 'SpO2', val: '99% RA', abnormal: false },
          { label: 'Temp', val: '36.7°C', abnormal: false }
        ],
        labs: [
          { name: 'Creatinine', val: '0.8 mg/dL', ref: 'Baseline 0.8', flag: 'normal' },
          { name: 'Troponin-I', val: '< 0.02 ng/mL', ref: '< 0.04', flag: 'normal' },
          { name: 'Urinalysis', val: 'Normal (no protein/blood)', ref: 'Negative', flag: 'normal' },
          { name: 'BMP / K+', val: 'Na 140 / K 4.2', ref: 'Normal', flag: 'normal' }
        ],
        ecg: {
          mode: 'normal',
          confirmed12Lead: true,
          caption: 'ED 12-Lead EKG: Normal sinus rhythm 74 bpm, no LVH strain or ischemia.'
        },
        meds: [
          'Home: Lisinopril 20 mg PO daily (last taken 4 days ago)',
          'ED: None given yet'
        ],
        notes: [
          'ED Attending Note: BP 178/98 on repeat cuff. Requesting Medicine admission for hypertensive urgency.'
        ]
      },
      pagerThread: {
        topic: 'ED Bay 4 Admission Consult — BP 178/98',
        initialMessages: [
          {
            from: 'incoming',
            time: '12:48 AM',
            text: 'Medicine admit consult in ED Bay 4: 56F with BP 178/98 after missing her BP meds. Can you evaluate and drop an admit order?'
          }
        ],
        clarifyOption: {
          label: 'Ask ED: "Any end-organ symptoms—headache, chest pain, dyspnea, or vision changes?"',
          unlockNote: 'ED: "No symptoms at all, labs & EKG are normal—just high cuff reading."'
        },
        replies: [
          {
            id: 'reply_refuse_htn_admit',
            requiresChart: true,
            requiresBedside: true,
            alwaysVisible: true,
            label: '"Saw her in Bay 4. No symptoms and no end-organ damage, so she doesn’t need a bed. Restart her lisinopril and have her see her PCP in 48 hours."',
            outcome: 'good',
            clinicalDelta: 5,
            tensionDelta: 0,
            responseMsg: 'Dr. Park (ED): "Fair enough—no end-organ damage, we’ll discharge her with a lisinopril refill and PCP follow-up."',
            logNote: 'Evaluated ED consult in person and appropriately refused unnecessary admission for asymptomatic hypertension.'
          },
          {
            id: 'reply_accept_htn_admit',
            requiresChart: false,
            requiresBedside: false,
            label: '"Happy to take her. I’ll admit to Medicine Tele for BP control and order IV hydralazine 10 mg q4h PRN for SBP over 160."',
            outcome: 'bad',
            clinicalDelta: -14,
            tensionDelta: 8,
            responseMsg: 'Attending AM Review: Admitted asymptomatic hypertension AND gave IV hydralazine (caused transient hypotension to 94/58 overnight!).',
            logNote: 'Accepted bogus ED admission for asymptomatic hypertension and ordered risky IV hydralazine.'
          },
          {
            id: 'reply_obs_admit',
            requiresChart: false,
            requiresBedside: false,
            label: '"I’ll take her to Observation overnight. We can restart the oral lisinopril, watch her pressure, and send her home in the morning if it’s better."',
            outcome: 'mixed',
            clinicalDelta: -6,
            tensionDelta: 4,
            responseMsg: 'Senior: "Why did we burn a Medicine bed overnight for a patient who just needed an outpatient lisinopril refill?"',
            logNote: 'Accepted avoidable overnight observation admission for asymptomatic hypertension.'
          }
        ]
      },
      orderPlan: {
        prompt: 'ED Admission Consult Decision — Gloria Chen (ED Bay 4):',
        options: [
          {
            id: 'ord_refuse_htn',
            title: 'Decline Admission + Restart Lisinopril 20 mg PO + PCP in 48 Hours',
            desc: 'Asymptomatic hypertension without end-organ damage is managed outpatient.',
            quality: 'good',
            alwaysVisible: true,
            clinicalDelta: 5,
            tensionDelta: 0,
            needsIndication: false,
            requiresBedside: true,
            patientOutcome: 'She took her lisinopril in the ED and went home. Her BP was 138/84 at her PCP visit.',
            feedback: 'Attending Note: Great call. Asymptomatic hypertension ("hypertensive urgency") without end-organ damage does NOT require hospital admission or IV antihypertensives.'
          },
          {
            id: 'ord_admit_hydralazine',
            title: 'Admit to Medicine Tele + IV Hydralazine 10 mg PRN SBP > 160',
            desc: 'Admit for BP control.',
            quality: 'bad',
            clinicalDelta: -14,
            tensionDelta: 8,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'Her BP dropped to 94/58 after the hydralazine, and she nearly fainted on the way to the bathroom. She felt fine before she was admitted.',
            feedback: 'Attending Note: Unnecessary inpatient admission and IV hydralazine risks precipitous hypotension/renal hypoperfusion.'
          },
          {
            id: 'ord_admit_obs',
            title: 'Admit to Observation + Resume Lisinopril 20 mg PO + BP Checks q4h',
            desc: 'Monitor BP overnight.',
            quality: 'mixed',
            clinicalDelta: -6,
            tensionDelta: 4,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'She did fine, and she got a bill for a night she didn’t need. A sicker patient waited in the ED for that bed.',
            feedback: 'Attending Note: Restarting oral meds with outpatient follow-up is safe from the ED—no inpatient bed needed.'
          }
        ],
        indications: []
      },
      teachingPearl:
        'Asymptomatic elevated BP without acute end-organ damage (no chest pain, AKI, pulmonary edema, or neuro deficits) is an outpatient medication issue—evaluate in the ED, decline admission, and restart home PO therapy.'
    },

    {
      id: 'ed_back_pain_trap',
      showcase: false,
      isEdConsult: true,
      chapter: 4,
      arrivalTime: '2:25 AM',
      priority: 'URGENT',
      patient: 'Devon Carter (48M)',
      room: 'ED Bay 9 · Emergency Dept',
      issueShort: 'ED Admit Consult: Low back pain, normal lumbar X-ray',
      sender: 'Dr. Park (ED Attending)',
      senderRole: 'ED Attending',
      timerSeconds: 185,
      hasKnock: false,
      needsBedsideFirst: true,
      repageNags: [
        'ED Bay 9 says his legs feel tingly while waiting—are you coming to evaluate or declining?'
      ],
      bedsideExam: {
        summary: 'In ED Bay 9: Focal severe midline percussion tenderness at L3–L4, subtle 4/5 bilateral hip flexor weakness, mild saddle paresthesia, and 38.1°C fever! Needle track marks on forearm.',
        unlockNote: 'ED Bedside Exam: Focal L3–L4 spine percussion tenderness + 4/5 leg weakness + fever + IVDU marks -> Spinal Epidural Abscess!'
      },
      chart: {
        mrn: 'MRN 3389-51',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          'ED Note: 48M presenting with 5 days of worsening low back pain. Lumbar X-ray showed mild degenerative disc disease. ED asking for Medicine admission for pain control.',
        vitals: [
          { label: 'BP', val: '116/68', abnormal: false },
          { label: 'HR', val: '104 bpm', abnormal: true },
          { label: 'RR', val: '18', abnormal: false },
          { label: 'SpO2', val: '98% RA', abnormal: false },
          { label: 'Temp', val: '38.0°C', abnormal: true }
        ],
        labs: [
          { name: 'WBC', val: '14.2 K/uL', ref: '4.5–11.0', flag: 'high' },
          { name: 'ESR / CRP', val: 'NOT ORDERED', ref: 'Inflammatory markers', flag: 'pending' },
          { name: 'Lumbar X-Ray', val: 'Mild DDD, no fracture', ref: 'Plain film', flag: 'normal' }
        ],
        ecg: null,
        meds: [
          'Suboxone (buprenorphine-naloxone) outpatient (on PDMP)',
          'ED: Ibuprofen 600 mg PO x1'
        ],
        notes: [
          'Prior Encounter (6 mo ago): Hospitalized briefly for MSSA cellulitis/bacteremia, left AMA.',
          'ED Triage Note: "Back pain x5d, feels warm, trouble fully emptying bladder tonight."'
        ]
      },
      pagerThread: {
        topic: 'ED Bay 9 Admission Consult — Back Pain (Normal X-Ray)',
        initialMessages: [
          {
            from: 'incoming',
            time: '2:25 AM',
            text: 'ED Bay 9: 48M with acute-on-chronic back pain, normal lumbar X-ray, wants pain control overnight. Medicine admit consult?'
          }
        ],
        clarifyOption: {
          label: 'Ask ED: "Any fever, IVDU history, leg weakness, or urinary retention?"',
          unlockNote: 'ED: "Temp 38.0 and WBC 14.2, didn’t check a full neuro/bladder exam yet."'
        },
        replies: [
          {
            id: 'reply_accept_sea',
            requiresChart: true,
            requiresBedside: true,
            label: '"Examined him in Bay 9. I’m worried about an epidural abscess. STAT MRI, cultures, antibiotics, and I’m calling Neurosurgery."',
            outcome: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            responseMsg: 'Dr. Park (ED): "Huge catch—getting him straight into MRI and hanging Vanc/Cefepime now."',
            logNote: 'Evaluated ED back pain consult in person, spotted spinal epidural abscess red flags, and mobilized MRI + antibiotics + Neurosurgery.'
          },
          {
            id: 'reply_refuse_backpain',
            requiresChart: false,
            requiresBedside: false,
            alwaysVisible: true,
            label: '"His X-ray is normal and he’s had this for 5 days. I’d discharge him with Flexeril, NSAIDs, and PCP follow-up, and tell him to come back if it gets worse."',
            outcome: 'bad',
            clinicalDelta: -26,
            tensionDelta: 22,
            responseMsg: '4:45 AM BOUNCEBACK / CODE NEURO: Patient collapsed outside the ED with acute paraplegia and cauda equina from missed Spinal Epidural Abscess! ED Chief & Neurosurgery escalated to your Attending.',
            logNote: 'Refused ED back pain consult without bedside neuro/spine exam—missed spinal epidural abscess causing paraplegia.'
          },
          {
            id: 'reply_admit_pain_only',
            requiresChart: false,
            requiresBedside: false,
            label: '"I’ll take him to the floor for pain control. IV ketorolac, morphine PRN, and a PT consult in the morning."',
            outcome: 'bad',
            clinicalDelta: -16,
            tensionDelta: 12,
            responseMsg: '5:30 AM RN Page: Patient in 420B now cannot move his toes and is incontinent—no MRI or antibiotics were ordered!',
            logNote: 'Admitted spinal epidural abscess for routine pain control without ordering MRI spine or antibiotics.'
          }
        ]
      },
      orderPlan: {
        prompt: 'ED Admission Consult Decision — Devon Carter (ED Bay 9):',
        workupOrders: [
          {
            id: 'wu_esr_48m',
            title: 'STAT ESR / CRP + Blood Cultures x2',
            desc: 'Screen for spinal infection while arranging MRI.',
            durationSec: 5,
            clockMins: 8,
            quality: 'good',
            unlocksEcg: false,
            notification: '🚨 LAB RESULT (ED Bay 9): ESR 94 mm/hr, CRP 18.4 mg/dL ! (Markedly elevated)',
            resultText: 'ESR 94 mm/hr, CRP 18.4 mg/dL; blood cultures drawn.'
          }
        ],
        options: [
          {
            id: 'ord_accept_sea',
            title: 'Admit + STAT MRI Spine + Cultures + Vanc/Cefepime + Neurosurgery',
            desc: 'Treat suspected spinal epidural abscess.',
            quality: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            needsIndication: true,
            requiresBedside: true,
            patientOutcome: 'The MRI showed an epidural abscess at L3-L4. Neurosurgery drained it before dawn, and his leg strength started to come back.',
            feedback: 'Attending Note: Life- and limb-saving catch! Normal plain X-rays NEVER rule out spinal epidural abscess—you saw the red flags (fever, IVDU, focal tenderness, leg weakness) in person.'
          },
          {
            id: 'ord_refuse_backpain',
            title: 'Decline Admission + ED Discharge with Cyclobenzaprine, Naproxen and PCP Follow-Up',
            desc: 'Outpatient musculoskeletal back pain management.',
            quality: 'bad',
            alwaysVisible: true,
            clinicalDelta: -26,
            tensionDelta: 22,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'He collapsed outside the ED at 4:45 AM and couldn’t move his legs. The epidural abscess was found too late to be sure he’d walk again.',
            feedback: 'Attending Note: Refusing this consult came back to bite hard—fever + WBC 14.2 + IVDU + neuro deficits = spinal epidural abscess until MRI proves otherwise.'
          },
          {
            id: 'ord_admit_pain_ctrl',
            title: 'Admit to Floor + IV Morphine PRN + Acetaminophen + PT/OT Evaluation in AM',
            desc: 'Admit for analgesia overnight.',
            quality: 'bad',
            clinicalDelta: -16,
            tensionDelta: 12,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'By 5:30 AM he couldn’t move his toes and was incontinent. The morphine had covered the pain while the abscess pressed on his nerves.',
            feedback: 'Attending Note: Admitting for analgesia alone without emergent MRI and empiric antibiotics delays decompression and risks permanent paralysis.'
          }
        ],
        indications: [
          { id: 'ind_back_pain', text: 'Low back pain', quality: 'bad' },
          { id: 'ind_sea_good', text: 'Fever, WBC 14.2, prior bacteremia/IVDU, L3-L4 percussion tenderness & 4/5 leg weakness — R/O epidural abscess', quality: 'good' }
        ]
      },
      teachingPearl:
        'A normal lumbar X-ray never rules out spinal epidural abscess. Always evaluate ED "back pain" consults in person for fever, IVDU/bacteremia history, focal spine tenderness, and motor/bladder deficits.'
    },

    {
      id: 'ed_dizziness_elderly',
      showcase: false,
      isEdConsult: true,
      chapter: 5,
      arrivalTime: '3:45 AM',
      priority: 'URGENT',
      patient: 'Evelyn Brooks (82F)',
      room: 'ED Bay 2 · Emergency Dept',
      issueShort: 'ED Admit Consult: "Dizziness / Placement" (Normal Head CT)',
      sender: 'Dr. Park (ED Attending)',
      senderRole: 'ED Attending',
      timerSeconds: 185,
      hasKnock: false,
      needsBedsideFirst: true,
      repageNags: [
        'ED Bay 2 family is asking if she’s being discharged or admitted—please update us!'
      ],
      bedsideExam: {
        summary: 'In ED Bay 2: Pale conjunctiva, lightheaded when sitting up (BP drops 124/72 -> 86/52, HR jumps 78 -> 110), mild epigastric tenderness, and dark tarry melena on bedpan!',
        unlockNote: 'ED Bedside Exam: Marked orthostasis + pale conjunctiva + dark melena on bedpan -> Acute Upper GI Bleed on Apixaban!'
      },
      chart: {
        mrn: 'MRN 5508-62',
        codeStatus: 'Full Code',
        allergies: 'NKDA',
        signout:
          'ED Note: 82F with AFib on apixaban brought in for 2 days of weakness and dizziness. Non-contrast Head CT normal. ED asking for Medicine admission for "failure to thrive / PT placement".',
        vitals: [
          { label: 'BP (Supine)', val: '124/72', abnormal: false },
          { label: 'HR (Supine)', val: '88 bpm', abnormal: false },
          { label: 'RR', val: '18', abnormal: false },
          { label: 'SpO2', val: '97% RA', abnormal: false },
          { label: 'Temp', val: '36.6°C', abnormal: false }
        ],
        labs: [
          { name: 'Hemoglobin', val: '8.7 g/dL (was 12.1 last mo)', ref: '12.0–15.5', flag: 'low' },
          { name: 'BUN / Cr', val: '41 / 1.1', ref: 'BUN:Cr ratio > 35!', flag: 'high' },
          { name: 'Head CT', val: 'No acute intracranial bleed', ref: 'Normal', flag: 'normal' }
        ],
        ecg: {
          mode: 'sinus_tach',
          confirmed12Lead: true,
          caption: 'ED 12-Lead EKG: Atrial fibrillation ~92 bpm, no acute ST changes.'
        },
        meds: [
          'Apixaban 5 mg PO BID (for AFib)',
          'Naproxen 500 mg PO BID (started 2 weeks ago for knee pain!)'
        ],
        notes: [
          'ED Triage Note: Feels dizzy standing up, dark stools x2 days per daughter.'
        ]
      },
      pagerThread: {
        topic: 'ED Bay 2 Admission Consult — "Dizziness / Placement"',
        initialMessages: [
          {
            from: 'incoming',
            time: '3:45 AM',
            text: 'ED Bay 2: 82F with mild dizziness, Head CT is negative. Asking Medicine to admit for general weakness / PT placement.'
          }
        ],
        clarifyOption: {
          label: 'Ask ED: "Did anyone check orthostatics, stool color, or notice her Hgb dropped 3.4 points?"',
          unlockNote: 'ED: "Oh, didn’t check orthostatics yet—she did just have a dark stool on the bedpan."'
        },
        replies: [
          {
            id: 'reply_accept_ugib',
            requiresChart: true,
            requiresBedside: true,
            label: '"Examined her in Bay 2. This is a GI bleed. Stop the apixaban and naproxen, place two large IVs, send a type and screen, and I’ll page GI."',
            outcome: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            responseMsg: 'Dr. Park (ED): "Thank goodness you examined her—putting in two 18G IVs, IV pantoprazole, and type & screen now!"',
            logNote: 'Evaluated "failure to thrive" ED consult in person, uncovered acute upper GI bleed on apixaban, and initiated resuscitation + GI consult.'
          },
          {
            id: 'reply_refuse_ftt',
            requiresChart: false,
            requiresBedside: false,
            alwaysVisible: true,
            label: '"Her head CT is negative and her vitals are stable, so I don’t think she needs an admission. Social work and outpatient PT can see her this week."',
            outcome: 'bad',
            clinicalDelta: -24,
            tensionDelta: 20,
            responseMsg: '4:20 AM CODE / RAPID RESPONSE IN ED LOBBY: Patient fainted walking out (BP 68/40), massive coffee-ground emesis from missed UGIB on Apixaban! Urgent ICU & GI called.',
            logNote: 'Refused "failure to thrive" ED consult without examining patient or noticing 3.4 g/dL Hgb drop + high BUN + apixaban.'
          },
          {
            id: 'reply_admit_routine_pt',
            requiresChart: false,
            requiresBedside: false,
            label: '"I’ll take her to the floor for weakness. PT/OT in the morning, and we’ll continue her home apixaban and naproxen overnight."',
            outcome: 'bad',
            clinicalDelta: -20,
            tensionDelta: 14,
            responseMsg: '5:00 AM Floor Page: Patient had massive hematemesis after getting morning apixaban/naproxen order!',
            logNote: 'Accepted occult GI bleed as routine floor placement without holding apixaban/naproxen or starting IV PPI.'
          }
        ]
      },
      orderPlan: {
        prompt: 'ED Admission Consult Decision — Evelyn Brooks (ED Bay 2):',
        options: [
          {
            id: 'ord_accept_ugib',
            title: 'Admit to Tele + Hold Apixaban/Naproxen + IV PPI + Type & Screen + GI Consult',
            desc: 'Manage acute upper GI bleed.',
            quality: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: true,
            patientOutcome: 'She got blood overnight, and GI clipped a bleeding ulcer in the morning. Her hemoglobin held steady after that.',
            feedback: 'Attending Note: Textbook catch! "Dizziness / Placement" in an elderly patient on Apixaban + NSAID with Hgb 8.7 (down from 12.1) and BUN 41 is an acute UGIB until proven otherwise.'
          },
          {
            id: 'ord_refuse_ftt',
            title: 'Decline Admission + ED Discharge with Outpatient PT, Social Work and PCP Follow-Up',
            desc: 'Decline social/placement admission.',
            quality: 'bad',
            alwaysVisible: true,
            clinicalDelta: -24,
            tensionDelta: 20,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'She fainted on her way out of the ED with a BP of 68/40 and vomited blood in the lobby. She went to the ICU.',
            feedback: 'Attending Note: Refusing without evaluating her in person came back to bite—she was actively bleeding on Apixaban and collapsed in the ED.'
          },
          {
            id: 'ord_admit_floor_pt',
            title: 'Admit to Floor + Continue Home Meds + PT/OT Evaluation in AM',
            desc: 'Admit for weakness workup.',
            quality: 'bad',
            clinicalDelta: -20,
            tensionDelta: 14,
            needsIndication: false,
            requiresBedside: false,
            patientOutcome: 'She got her morning apixaban and naproxen, then vomited a large amount of blood at 5 AM. She went to the ICU.',
            feedback: 'Attending Note: Continuing apixaban and naproxen in an acute UGIB risks catastrophic hemorrhage.'
          }
        ],
        indications: []
      },
      teachingPearl:
        '"Dizziness" or "Failure to thrive" ED consults often hide real emergencies. Check prior Hgb, BUN:Cr ratio, anticoagulants/NSAIDs, orthostatics, and stool in person before ever refusing an admission.'
    }
  ];
})();
