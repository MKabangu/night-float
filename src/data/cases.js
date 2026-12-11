(function () {
  window.NIGHT_CASES = [
    {
      id: 'case_trop_consult',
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
            label: 'Push back respectfully: "Checked 412B—pain-free, formal 12-lead EKG shows unchanged LVH, baseline Cr 1.9, and 3-hr trop is due in 25 min. Let’s wait for the delta before calling Cards."',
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
            label: 'Capitulate: "Sure, I’ll page the Cardiology fellow right now."',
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
            label: 'Blunt refusal: "No. That makes zero sense—we only have one troponin."',
            outcome: 'mixed',
            clinicalDelta: 0,
            tensionDelta: 12,
            responseMsg: 'Senior: "Watch the tone. I get your point on the delta, just frame it clinically next time."',
            logNote: 'Correct clinical instinct to wait for 2nd troponin, but unprofessional pushback raised team friction.'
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
            title: 'Hold Cardiology Consult · Follow 3-hr Troponin & Monitor Telemetry',
            desc: 'Allow 11:45 PM troponin to result after confirming unchanged 12-lead EKG.',
            quality: 'good',
            clinicalDelta: 4,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            requiresWorkupId: 'wu_ekg_412b',
            feedback: 'Attending Note: Textbook PGY-1 judgment. You verified a formal 12-lead EKG instead of relying on telemetry, and waited for the 3-hr delta in CKD3b.'
          },
          {
            id: 'ord_cards_now',
            title: 'Place Inpatient Cardiology Consult STAT',
            desc: 'Consult Cardiology overnight for troponin 0.06.',
            quality: 'bad',
            clinicalDelta: -12,
            tensionDelta: 14,
            needsIndication: true,
            requiresBedside: false,
            feedback: 'Attending Note: Consulting Cardiology before a second troponin returns in a stable, pain-free patient bypasses basic intern workup.'
          },
          {
            id: 'ord_heparin',
            title: 'Start Full-Dose Heparin Drip + Cardiology Consult',
            desc: 'Treat empirically as NSTEMI right now.',
            quality: 'bad',
            clinicalDelta: -18,
            tensionDelta: 16,
            needsIndication: false,
            requiresBedside: false,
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
            label: '"Let me check her chart, allergies, and walk down to examine her belly first—I don’t want to radiate her or write \'pain\' if it’s opioid constipation."',
            clinicalDelta: 3,
            tensionDelta: 0,
            subtitle: 'Dr. Vasquez: "Fine, go examine her and check her last BM. Don’t take forever."'
          },
          {
            id: 'knock_yes_boss',
            label: '"Got it, I’ll fire off the CT with \'pain\' right now."',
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
            label: 'Push back with exam & data: "Examined 408A at bedside—soft, non-peritoneal, palpable LLQ stool, normal WBC/lipase/lactate, no BM x4d on oxycodone, plus contrast allergy. Holding CT & starting bowel regimen."',
            outcome: 'good',
            clinicalDelta: 4,
            tensionDelta: -2,
            responseMsg: 'Senior: "Whoa, didn’t see the 4 days without a BM or the contrast allergy. Good catch—hold the CT."',
            logNote: 'Examined patient at bedside and prevented unnecessary CT w/ contrast in contrast-allergic patient with opioid constipation.'
          },
          {
            id: 'reply_ct_pain',
            requiresChart: false,
            requiresBedside: false,
            label: 'Order CT A/P with indication "pain".',
            outcome: 'bad',
            clinicalDelta: -14,
            tensionDelta: 18,
            responseMsg: 'Radiology Resident (11:29 PM): "Rejected CT A/P for \'pain\'—no clinical question, normal labs, and patient has an IV contrast allergy! Examine the patient first."',
            logNote: 'Ordered CT with vague "pain" indication despite contrast allergy and unexamined benign abdomen.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Choose Epoch Orders for Brenda Holloway (408A):',
        options: [
          {
            id: 'ord_bowel_regimen',
            title: 'Defer CT · Start Bowel Regimen (PEG 3350 + Senna) + Strict Return Precautions',
            desc: 'Requires bedside abdominal exam confirming soft/non-peritoneal abdomen.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: true,
            feedback: 'Attending Note: Outstanding intern work. You physically examined the belly, caught the missing bowel regimen, normal labs, and contrast allergy before firing a useless scan.'
          },
          {
            id: 'ord_ct_contrast',
            title: 'Order CT Abdomen/Pelvis WITH IV Contrast',
            desc: 'Proceed with CT scan as requested.',
            quality: 'bad',
            clinicalDelta: -15,
            tensionDelta: 16,
            needsIndication: true,
            requiresBedside: false,
            feedback: 'Attending Note: Unindicated CT with IV contrast in a patient with a contrast allergy and uncomplicated constipation.'
          },
          {
            id: 'ord_kub_only',
            title: 'Order Upright Abdominal X-Ray (KUB) Only — Without Examining Patient',
            desc: 'Check stool burden via X-ray from your desk.',
            quality: 'mixed',
            clinicalDelta: -4,
            tensionDelta: 4,
            needsIndication: true,
            requiresBedside: false,
            feedback: 'Attending Note: KUB rarely changes management for straightforward constipation and never replaces a bedside exam.'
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
          teleCaption: 'Single-lead Telemetry: Tachycardic ~108 bpm. (Cannot measure QTc or exclude arrhythmia on tele — order a formal 12-lead EKG.)',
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
            label: 'Decline sedatives after bedside eval: "Evaluated 415A—NC was off (SpO2 88%), bladder 780 mL, and 12-lead EKG shows QTc 498 ms. Holding Haldol/Ativan; keep on 2L NC & straight-cath now."',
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
            label: 'Give in from desk: "Sure, ordering Haldol 5 mg IM + Ativan 1 mg IV PRN."',
            outcome: 'bad',
            clinicalDelta: -24,
            tensionDelta: 20,
            responseMsg: '12:04 AM CODE / RAPID RESPONSE: Patient became obtunded, SpO2 79%, QTc 540 ms with NSVT runs after Haldol/Ativan masked hypoxia & urinary retention!',
            logNote: 'Ordered Haldol + Ativan from desk without bedside exam—missed SpO2 88%, QTc 498 ms, and 8h urinary retention.'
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
            title: 'Supplemental O2 (titrate SpO2 ≥ 92%) + Straight Cath (780 mL retention) · NO Sedatives',
            desc: 'Requires bedside exam & STAT 12-lead EKG confirming QTc prolongation.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: true,
            requiresWorkupId: 'wu_ekg_415a',
            feedback: 'Attending Note: Textbook delirium workup. Leaving the room caught hypoxia & retention, and the formal 12-lead EKG confirmed QTc 498 ms.'
          },
          {
            id: 'ord_ativan',
            title: 'Ativan 1 mg IV once for Agitation',
            desc: 'Calm patient down from your desk.',
            quality: 'bad',
            clinicalDelta: -20,
            tensionDelta: 15,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: Benzodiazepines worsen delirium and cause respiratory arrest in hypoxic elderly patients.'
          },
          {
            id: 'ord_haldol_5',
            title: 'Haldol 5 mg IM STAT',
            desc: 'Chemical restraint for agitation.',
            quality: 'bad',
            clinicalDelta: -20,
            tensionDelta: 15,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: 5 mg IM Haldol with QTc 498 ms and unaddressed hypoxia/retention is dangerous.'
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
          teleCaption: 'Single-lead Telemetry: Narrow-complex tachycardia ~118 bpm. (Order formal 12-lead EKG to exclude SVT/AFib RVR or ischemia.)',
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
            label: 'Escalate after bedside eval: "Evaluated 403A—warm septic shock, fluid-tolerant (no JVD/edema). Starting LR 30 mL/kg bolus, STAT lactate & blood cultures x2, broadening abx & calling Senior/ICU."',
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
            label: 'Under-react from desk: "Hold morning lisinopril and give 250 mL NS. Recheck in 2 hours."',
            outcome: 'bad',
            clinicalDelta: -24,
            tensionDelta: 18,
            responseMsg: '12:35 AM RAPID RESPONSE: BP dropped to 68/40, lactate 5.4, obtunded—ICU called for emergent pressors!',
            logNote: 'Under-treated septic shock from the computer without bedside eval.'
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
            title: 'STAT Lactate + Blood Cultures x2 + LR 30 mL/kg Bolus + Broaden Abx (Vanc/Cefepime) + Escalate to Senior/ICU',
            desc: 'Requires bedside volume/shock assessment.',
            quality: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: true,
            feedback: 'Attending Note: Rapid bedside evaluation confirmed fluid-tolerant septic shock. Early bundle & escalation save lives.'
          },
          {
            id: 'ord_250_bolus',
            title: 'Hold AM Lisinopril + 250 mL NS Bolus Only',
            desc: 'Watch and wait until morning.',
            quality: 'bad',
            clinicalDelta: -20,
            tensionDelta: 15,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: MAP 61 with fever, tachycardia, AKI, and lethargy is septic shock—250 mL and waiting is unsafe.'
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
          teleCaption: 'Single-lead Telemetry Alarm: Sinus bradycardia 54 bpm with suspicious T-wave alarm. (Cannot confirm hyperkalemic QRS/T changes on tele alone — order STAT 12-lead EKG!)',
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
            label: 'Push back & treat emergency NOW: "Cannot wait until morning—12-lead EKG shows peaked T waves & wide QRS! Give Calcium Gluconate 1–2 g IV STAT, Insulin 5U IV + D50, Albuterol neb; paging Nephro for emergent HD."',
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
            label: 'Order oral binder only: "Sure, ordered Lokelma 10 g PO for morning."',
            outcome: 'bad',
            clinicalDelta: -26,
            tensionDelta: 20,
            responseMsg: '12:52 AM CODE BLUE: Telemetry progressed to sine-wave pattern and PEA arrest!',
            logNote: 'Missed peaked T waves on ECG and ordered slow oral K+ binder for K+ 6.4 in ESRD.'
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
            title: 'Calcium Gluconate 1–2 g IV STAT + Regular Insulin 5U IV (renal dose) + D50W + Albuterol Neb + Page Nephrology for HD',
            desc: 'Stabilize myocardium immediately after 12-lead EKG confirms conduction toxicity.',
            quality: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            requiresWorkupId: 'wu_ekg_419b',
            feedback: 'Attending Note: Spot-on! You obtained a formal 12-lead EKG to verify conduction changes, then gave IV Calcium + renal-dose insulin (5U) + HD.'
          },
          {
            id: 'ord_lokelma_only',
            title: 'Lokelma 10 g PO x1 + Repeat BMP at 6:00 AM',
            desc: 'Oral potassium binder only.',
            quality: 'bad',
            clinicalDelta: -22,
            tensionDelta: 15,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: Oral binders take hours and NEVER substitute for IV Calcium when ECG changes are present.'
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
            label: 'Push back & educate kindly: "Never hold all basal insulin in Type 1 DM—triggers DKA! Hold mealtime Lispro, give 80% basal (Lantus 20 units), start D5 1/2NS, and check q4h POC BG."',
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
            label: 'Agree: "Hold all insulin including Lantus while NPO."',
            outcome: 'bad',
            clinicalDelta: -20,
            tensionDelta: 14,
            responseMsg: '5:30 AM LABS: Glucose 412, Bicarb 14, AG 22 — patient developed overnight DKA!',
            logNote: 'Held all basal insulin in Type 1 DM overnight, precipitating DKA.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Select Epoch Orders for Tyler Brooks (406B):',
        options: [
          {
            id: 'ord_basal_d5',
            title: 'Reduced Basal (Lantus 20 units, ~80%) + Hold Mealtime Lispro + D5 1/2NS + q4h POC BG',
            desc: 'Prevents ketogenesis while protecting against hypoglycemia while NPO.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: Type 1 diabetics ALWAYS need basal insulin, even when NPO.'
          },
          {
            id: 'ord_hold_everything',
            title: 'Hold All Insulin (Basal & Bolus) Until Post-Op',
            desc: 'Zero insulin overnight.',
            quality: 'bad',
            clinicalDelta: -20,
            tensionDelta: 14,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: Holding basal insulin in Type 1 DM causes DKA.'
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
            label: 'Push back safely: "Saw her at bedside—already drowsy with shallow RR 12, pCO2 58, and recent oxycodone + gabapentin. Cannot give Ambien/Xanax. Dim lights, Tylenol PRN, monitor breathing."',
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
            label: 'Order Ambien 10 mg PO once to quiet the call bell.',
            outcome: 'bad',
            clinicalDelta: -22,
            tensionDelta: 16,
            responseMsg: '3:15 AM RAPID RESPONSE: Unresponsive, RR 6, SpO2 74%, ABG pCO2 86—required Narcan and BiPAP!',
            logNote: 'Ordered Ambien 10 mg on top of oxycodone + gabapentin in CO2 retainer.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Select Epoch Orders for Diane Foster (411A):',
        options: [
          {
            id: 'ord_nonpharm_sleep',
            title: 'Decline Ambien/Benzo · Sleep Hygiene + Acetaminophen + Monitor RR/SpO2',
            desc: 'Requires bedside respiratory/mental status assessment.',
            quality: 'good',
            clinicalDelta: 4,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: true,
            feedback: 'Attending Note: Seeing her somnolent at bedside made the call obvious—never stack Z-drugs on opioids in COPD.'
          },
          {
            id: 'ord_ambien',
            title: 'Zolpidem (Ambien) 10 mg PO once',
            desc: 'Give sleep aid as requested.',
            quality: 'bad',
            clinicalDelta: -22,
            tensionDelta: 16,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: High-risk sedative stacking in COPD with RR 12 and pCO2 58.'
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
      issueShort: 'Hgb 7.8 — Senior asks to transfuse 1u PRBC',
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
          '"Hey, 414B’s midnight Hgb came back 7.8. Just order 1 unit of PRBCs overnight so the day team doesn’t start rounds with a hemoglobin in the 7s."',
        choices: [
          {
            id: 'knock_check_hgb',
            label: '"Let me check his trend, symptoms, and EF first—if he’s stable above 7.0 with HFrEF, transfusing could trigger overload."',
            clinicalDelta: 3,
            tensionDelta: 0,
            subtitle: 'Dr. Vasquez: "Fair, check his chart and let me know."'
          },
          {
            id: 'knock_order_blood',
            label: '"Sure thing, I’ll order 1 unit PRBCs."',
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
          { name: 'Hemoglobin (2:30 AM)', val: '7.8 g/dL', ref: 'Was 7.9 at 2 PM', flag: 'low' },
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
        topic: '414B Hgb 7.8 — senior wants prophylactic PRBC transfusion',
        initialMessages: [
          {
            from: 'incoming',
            time: '2:45 AM',
            text: 'Any update on 414B’s 1 unit PRBC order for that Hgb 7.8?'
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
            label: 'Push back with guidelines: "Hgb is stable (7.9 -> 7.8), no active bleed/ACS, and EF is 32% (BNP 1480). Restrictive threshold is < 7.0—holding PRBCs to prevent TACO."',
            outcome: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            responseMsg: 'Senior: "You’re right—good catch on the EF 32% and stable trend. Hold the blood."',
            logNote: 'Withheld unnecessary PRBC transfusion at Hgb 7.8 in stable HFrEF patient.'
          },
          {
            id: 'reply_transfuse_78',
            requiresChart: false,
            requiresBedside: false,
            label: 'Transfuse 1 unit PRBCs.',
            outcome: 'bad',
            clinicalDelta: -14,
            tensionDelta: 14,
            responseMsg: '4:10 AM: Patient developed acute dyspnea, SpO2 87%, frothy sputum (TACO) requiring IV Lasix!',
            logNote: 'Transfused stable Hgb 7.8 in HFrEF patient, causing TACO.'
          }
        ]
      },
      orderPlan: {
        prompt: 'Choose Epoch Orders for Samuel Cho (414B):',
        options: [
          {
            id: 'ord_hold_prbc',
            title: 'Hold PRBC Transfusion · Continue PPI & Routine Morning CBC',
            desc: 'Restrictive threshold (< 7.0 g/dL) in stable HFrEF.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: Great advocacy for evidence-based transfusion thresholds and preventing TACO.'
          },
          {
            id: 'ord_prbc_1u',
            title: 'Transfuse 1 Unit PRBCs Over 2 Hours',
            desc: 'Bring Hgb > 8 for morning team.',
            quality: 'bad',
            clinicalDelta: -14,
            tensionDelta: 12,
            needsIndication: true,
            requiresBedside: false,
            feedback: 'Attending Note: Treating a number (7.8 vs 7.9) instead of the patient caused avoidable volume overload.'
          }
        ],
        indications: [
          { id: 'ind_low_hgb', text: 'Hgb 7.8', quality: 'bad' },
          { id: 'ind_symp', text: 'Asymptomatic Hgb 7.8 (EF 32%)', quality: 'bad' }
        ]
      },
      teachingPearl:
        'For hemodynamically stable hospitalized patients without active hemorrhage or ACS, restrictive transfusion threshold is Hgb < 7.0 g/dL.'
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
          teleCaption: 'Single-lead Telemetry: Tachycardic 114 bpm. (Order formal 12-lead EKG to exclude arrhythmia or acute ischemia.)',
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
            label: 'Push back with bedside exam: "Saw 409A—clear lungs, unilateral calf swelling, POD3 TKA w/ held ppx, HR 114, new hypoxia. High Wells + post-op (D-dimer useless). Ordering STAT CTA Chest."',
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
            label: 'Agree: "Ordered D-dimer first—we’ll see in an hour."',
            outcome: 'bad',
            clinicalDelta: -18,
            tensionDelta: 14,
            responseMsg: '4:15 AM: D-dimer > 4,000 while O2 climbed to 6L and BP dropped to 94/60!',
            logNote: 'Ordered low-value D-dimer in high-risk post-op PE patient, delaying CTA.'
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
            title: 'STAT CTA Chest (PE Protocol) + O2 + Prep Anticoagulation Plan',
            desc: 'Requires bedside exam confirming PE signs; skip D-dimer.',
            quality: 'good',
            clinicalDelta: 5,
            tensionDelta: -2,
            needsIndication: true,
            requiresBedside: true,
            feedback: 'Attending Note: Bedside calf/lung exam + high Wells + Cr 0.8 = straight to CTA Chest with a crisp indication.'
          },
          {
            id: 'ord_ddimer_only',
            title: 'Order STAT D-Dimer Only & Wait',
            desc: 'Screen with D-dimer before imaging.',
            quality: 'bad',
            clinicalDelta: -16,
            tensionDelta: 12,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: D-dimer never rules out PE in high pretest probability or recent orthopedic surgery.'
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
            label: 'Push back & verify artifact: "Hold IV KCl! Na/K/Ca/Hgb all dropped while glucose jumped to 485—D5 IV dilution artifact. Draw STAT repeat BMP from the opposite arm."',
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
            label: 'React to single number: "Yes, critical K 2.3—start 40 mEq IV KCl STAT!"',
            outcome: 'bad',
            clinicalDelta: -18,
            tensionDelta: 12,
            responseMsg: '5:05 AM: Repeat BMP after 40 mEq IV KCl came back K+ 6.2! Sample was diluted by D5 1/2NS.',
            logNote: 'Treated diluted IV-arm lab artifact with 40 mEq IV KCl, causing iatrogenic hyperkalemia.'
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
            title: 'Hold KCl · Confirm Artifact Resolved & Continue Routine Care',
            desc: 'Requires STAT contralateral BMP result before closing out.',
            quality: 'good',
            clinicalDelta: 6,
            tensionDelta: -2,
            needsIndication: false,
            requiresBedside: false,
            requiresWorkupId: 'wu_bmp_417a',
            feedback: 'Attending Note: Textbook critical-thinking catch! Ordering the contralateral BMP first proved it was IV contamination and spared the patient 40 mEq IV KCl.'
          },
          {
            id: 'ord_40_kcl',
            title: 'KCl 40 mEq IV over 4 Hours STAT',
            desc: 'Aggressive IV replacement for K 2.3.',
            quality: 'bad',
            clinicalDelta: -18,
            tensionDelta: 12,
            needsIndication: false,
            requiresBedside: false,
            feedback: 'Attending Note: Reading the rest of the BMP/CBC before reacting prevents iatrogenic hyperkalemia.'
          }
        ],
        indications: []
      },
      teachingPearl:
        'Always read the entire panel. Simultaneous drops in Na/K/Ca/Hgb with a bizarre glucose jump on D5 fluids means IV dilution until proven otherwise by a contralateral redraw.'
    }
  ];
})();
