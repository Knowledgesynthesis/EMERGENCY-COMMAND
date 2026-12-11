export interface Vitals {
  hr: number;
  sbp: number;
  dbp: number;
  rr: number;
  spo2: number;
  temp?: number;
  gcs?: number;
  etco2?: number;
  rhythm?: 'sinus' | 'stemi' | 'vf' | 'asystole' | 'seizure' | 'tachy' | 'pea';
}

export interface Choice {
  text: string;
  grade: 'best' | 'ok' | 'harm';
  feedback: string;
  delta?: Partial<Vitals>;
}

export interface CaseStep {
  clock: string;
  /** Vitals the scene describes; applied when the step opens. */
  set?: Partial<Vitals>;
  scene: string;
  ask: string;
  choices: Choice[];
}

export interface CaseDef {
  id: string;
  module: string;
  title: string;
  patient: string;
  level: 'core' | 'advanced';
  start: Vitals;
  steps: CaseStep[];
  debrief: string[];
}

export const cases: CaseDef[] = [
  {
    id: 'case-rv',
    module: 'acs',
    title: 'Crushing pain, falling pressure',
    patient: '64-year-old man, 40 min of chest pressure and sweating',
    level: 'core',
    start: { hr: 58, sbp: 108, dbp: 70, rr: 20, spo2: 96, rhythm: 'stemi' },
    steps: [
      {
        clock: '0:04',
        scene: 'ECG: 3 mm ST elevation in II, III, aVF; ST depression in I and aVL. ST elevation III > II.',
        ask: 'First set of actions?',
        choices: [
          { text: 'Activate cath lab, aspirin 325 mg chewed, right-sided leads', grade: 'best', feedback: 'Inferior STEMI with STE III > II points to the right coronary artery; V4R checks for RV infarction before you give nitrates.' },
          { text: 'Aspirin, nitroglycerin 0.4 mg SL, then troponin', grade: 'harm', feedback: 'Nitrates before excluding RV infarct can crash a preload-dependent RV. Troponin must not delay STEMI activation.', delta: { sbp: -26, dbp: -16, hr: 6 } },
          { text: 'Oxygen 15 L by mask and serial troponins', grade: 'harm', feedback: 'SpO₂ is 96%: oxygen adds nothing. STEMI needs reperfusion, not serial biomarkers.' },
        ],
      },
      {
        clock: '0:12',
        set: { sbp: 86, dbp: 54 },
        scene: 'V4R shows 1.5 mm ST elevation. BP now 86/54, lungs clear, JVP raised.',
        ask: 'Hypotension. What now?',
        choices: [
          { text: 'Crystalloid 500 mL bolus, reassess', grade: 'best', feedback: 'RV infarct with clear lungs is preload-dependent. Small boluses with reassessment; inotrope if no response.', delta: { sbp: 18, dbp: 10, hr: -4 } },
          { text: 'Furosemide 40 mg IV for raised JVP', grade: 'harm', feedback: 'The raised JVP is RV failure, not overload. Diuresis drops preload further.', delta: { sbp: -14, dbp: -8, hr: 8 } },
          { text: 'Morphine 4 mg IV for pain', grade: 'ok', feedback: 'Morphine lowers preload and BP and delays oral P2Y12 absorption. Treat the BP first.', delta: { sbp: -8 } },
        ],
      },
      {
        clock: '0:20',
        set: { sbp: 102, dbp: 66, hr: 64 },
        scene: 'BP 102/66. Cath lab ready in 25 min. Nurse asks which P2Y12 inhibitor.',
        ask: 'Choice?',
        choices: [
          { text: 'Ticagrelor 180 mg (or prasugrel 60 mg if anatomy known)', grade: 'best', feedback: 'Both are preferred over clopidogrel in patients going for PCI (ACC/AHA 2025).' },
          { text: 'Clopidogrel 300 mg', grade: 'ok', feedback: 'Acceptable if the potent agents are contraindicated; 600 mg is the PCI load. 300 mg is the fibrinolysis load.' },
          { text: 'Hold all antiplatelets until angiography', grade: 'harm', feedback: 'Aspirin is already given; most centers load the P2Y12 inhibitor early or in the lab. Withholding all is wrong.' },
        ],
      },
    ],
    debrief: ['STE III > II with reciprocal change in I/aVL = RCA.', 'Check V4R before nitrates in inferior STEMI.', 'RV infarct: fluid, not diuretics or nitrates.', 'FMC-to-device ≤ 90 min.'],
  },
  {
    id: 'case-wakeup',
    module: 'stroke',
    title: 'The wake-up stroke',
    patient: '67-year-old woman found at 07:00 with right weakness and no speech. Last seen normal at 22:30.',
    level: 'advanced',
    start: { hr: 92, sbp: 196, dbp: 104, rr: 18, spo2: 97, gcs: 12 },
    steps: [
      {
        clock: '0:03',
        scene: 'Glucose 142 mg/dL. NIHSS 17: global aphasia, left gaze deviation, right hemiplegia.',
        ask: 'Imaging order?',
        choices: [
          { text: 'Non-contrast CT + CTA head/neck + perfusion, one trip', grade: 'best', feedback: 'Unknown onset with cortical signs: you need to know about bleeding, LVO and salvageable tissue in one pass.' },
          { text: 'Non-contrast CT only; she is out of the window', grade: 'harm', feedback: 'She can still qualify for thrombectomy up to 24 h and for lysis with an imaging mismatch.' },
          { text: 'CT, then wait for creatinine before CTA', grade: 'ok', feedback: 'Do not delay CTA for creatinine in suspected LVO; contrast nephropathy risk is very low.' },
        ],
      },
      {
        clock: '0:22',
        scene: 'No hemorrhage. Left M1 occlusion. ASPECTS 7. Perfusion: small core, large penumbra. Prestroke mRS 0.',
        ask: 'Treatment?',
        choices: [
          { text: 'Thrombectomy now; consider IV lysis per imaging mismatch', grade: 'best', feedback: 'M1 occlusion, NIHSS ≥ 6, favorable imaging, 6–24 h: thrombectomy is indicated. Extended-window lysis may be added when mismatch criteria are met.' },
          { text: 'Aspirin and admit to the stroke unit', grade: 'harm', feedback: 'This misses a treatable LVO. Outcome without reperfusion is poor.' },
          { text: 'Tenecteplase and wait 30 min to see if she improves', grade: 'harm', feedback: 'Never wait for lysis to work before calling for thrombectomy.' },
        ],
      },
      {
        clock: '0:30',
        set: { sbp: 196, dbp: 104 },
        scene: 'BP 196/104. Team asks for a BP target.',
        ask: 'Target before reperfusion therapy?',
        choices: [
          { text: '< 185/110 (and < 180/105 after)', grade: 'best', feedback: 'Use labetalol or nicardipine. After reperfusion, do not drive SBP below 140.', delta: { sbp: -18, dbp: -10 } },
          { text: 'SBP < 120', grade: 'harm', feedback: 'Aggressive lowering reduces collateral flow to the penumbra and caused harm after EVT.', delta: { sbp: -70, dbp: -30 } },
          { text: 'No treatment, permissive hypertension', grade: 'ok', feedback: 'Permissive hypertension (up to 220/120) applies only when no reperfusion therapy is planned.' },
        ],
      },
    ],
    debrief: ['Last known well, not time found.', 'CT + CTA (± perfusion) in one trip.', 'EVT up to 24 h with imaging selection; lysis 4.5–9 h or unknown onset with mismatch.', 'BP < 185/110 before, < 180/105 after; not < 140 after reperfusion.'],
  },
  {
    id: 'case-shock',
    module: 'sepsis',
    title: 'Urosepsis turning to shock',
    patient: '71-year-old woman, 2 days of dysuria, now confused (70 kg)',
    level: 'core',
    start: { hr: 124, sbp: 82, dbp: 44, rr: 28, spo2: 93, temp: 39.4, gcs: 13 },
    steps: [
      {
        clock: '0:05',
        scene: 'Lactate 4.6 mmol/L. Capillary refill 5 s. Mottled knees.',
        ask: 'First hour bundle?',
        choices: [
          { text: 'Blood cultures, antibiotics, 30 mL/kg balanced crystalloid (≈ 2.1 L)', grade: 'best', feedback: 'Shock: antibiotics within 1 h and ≥ 30 mL/kg crystalloid within 3 h, reassessing as you go.', delta: { sbp: 10, dbp: 6, hr: -8 } },
          { text: 'Wait for urinalysis and procalcitonin before antibiotics', grade: 'harm', feedback: 'In septic shock each hour of delay raises mortality. Procalcitonin does not decide whether to start.', delta: { sbp: -8, hr: 8, gcs: -1 } },
          { text: '500 mL saline and recheck lactate in 6 h', grade: 'ok', feedback: 'Too little and too slow; balanced crystalloid preferred and lactate rechecked within 2–4 h.' },
        ],
      },
      {
        clock: '0:50',
        set: { sbp: 84, dbp: 46, hr: 116 },
        scene: 'After 2 L: MAP 59 (BP 84/46). Passive leg raise no longer increases stroke volume. No central line yet.',
        ask: 'Next?',
        choices: [
          { text: 'Start norepinephrine through a good peripheral IV', grade: 'best', feedback: 'Not fluid-responsive: vasopressor now. Peripheral norepinephrine is safe short-term with site checks.', delta: { sbp: 22, dbp: 14, hr: -10 } },
          { text: 'Another 2 L of fluid', grade: 'harm', feedback: 'She is no longer fluid-responsive. More fluid now causes edema, not perfusion.', delta: { spo2: -5, rr: 4 } },
          { text: 'Wait for central line, then start pressor', grade: 'harm', feedback: 'Delaying vasopressors prolongs hypoperfusion.', delta: { sbp: -6, gcs: -1 } },
        ],
      },
      {
        clock: '3:00',
        set: { sbp: 98, dbp: 46, hr: 102, gcs: 15 },
        scene: 'MAP 63 on norepinephrine 0.08 µg/kg/min. Lactate 2.4, refill 3 s. Age 71.',
        ask: 'How do you read the MAP?',
        choices: [
          { text: 'Acceptable: 60–65 is the suggested target for patients ≥ 65', grade: 'best', feedback: 'SSC 2026 suggests 60–65 mmHg for older adults. Perfusion markers are improving.' },
          { text: 'Escalate to MAP 80–85', grade: 'harm', feedback: 'Higher targets add vasopressor exposure without benefit (more arrhythmia).' },
          { text: 'Add hydrocortisone now', grade: 'ok', feedback: 'Steroids are for an ongoing or rising vasopressor requirement (norepinephrine ≥ 0.25 µg/kg/min for ≥ 4 h).' },
        ],
      },
    ],
    debrief: ['Antibiotics ≤ 1 h in shock.', '30 mL/kg while fluid-responsive, then vasopressors.', 'Peripheral norepinephrine is fine to start.', 'MAP ~65, 60–65 in older adults.'],
  },
  {
    id: 'case-ana',
    module: 'anaphylaxis',
    title: 'Peanut at the birthday party',
    patient: '6-year-old, 20 kg, hives and cough 10 min after a cookie',
    level: 'core',
    start: { hr: 142, sbp: 92, dbp: 54, rr: 34, spo2: 93 },
    steps: [
      {
        clock: '0:01',
        scene: 'Widespread urticaria, lip swelling, wheeze, hoarse voice.',
        ask: 'First drug?',
        choices: [
          { text: 'Epinephrine 0.2 mg IM, anterolateral thigh', grade: 'best', feedback: '0.01 mg/kg = 0.2 mg (0.2 mL of 1 mg/mL). Skin plus respiratory involvement = anaphylaxis.', delta: { hr: -6, spo2: 3, sbp: 6 } },
          { text: 'Cetirizine and observe', grade: 'harm', feedback: 'Antihistamines do not treat airway or circulation. Delayed epinephrine is the main risk factor for death.', delta: { spo2: -4, sbp: -14, rr: 6 } },
          { text: 'Epinephrine 0.5 mg IM', grade: 'ok', feedback: 'Right drug, but over the child maximum of 0.3 mg and above weight-based dose.' },
        ],
      },
      {
        clock: '0:08',
        set: { sbp: 76, dbp: 40 },
        scene: 'Still wheezing, BP 76/40, now sitting up asking to stand.',
        ask: 'Next?',
        choices: [
          { text: 'Second IM dose, lie flat legs raised, 20 mL/kg crystalloid', grade: 'best', feedback: 'Repeat every 5–15 min. Upright posture can cause sudden arrest in anaphylactic shock.', delta: { sbp: 18, dbp: 12, hr: -8, spo2: 3 } },
          { text: 'Methylprednisolone IV and wait', grade: 'harm', feedback: 'Steroids have no immediate effect.', delta: { sbp: -10 } },
          { text: 'Albuterol nebulizer alone', grade: 'ok', feedback: 'Helps bronchospasm but not hypotension; epinephrine first.' },
        ],
      },
      {
        clock: '2:30',
        set: { hr: 110, sbp: 100, dbp: 62, rr: 22, spo2: 98 },
        scene: 'Symptoms resolved after 2 doses. Parents ask about going home.',
        ask: 'Disposition?',
        choices: [
          { text: 'Observe ~4–6 h (needed 2 doses), discharge with 2 auto-injectors (0.15 mg), action plan, allergy referral', grade: 'best', feedback: 'More than one dose raises biphasic risk. At 20 kg the 0.15 mg device fits; switch to 0.3 mg around 25 kg.' },
          { text: 'Home now with a steroid course to prevent recurrence', grade: 'harm', feedback: 'Steroids do not prevent biphasic reactions, and 2 doses warrants longer observation.' },
          { text: 'Admit to ICU', grade: 'ok', feedback: 'Not required once stable; extended observation is enough unless symptoms return.' },
        ],
      },
    ],
    debrief: ['0.01 mg/kg IM thigh, max 0.3 mg child.', 'Repeat every 5–15 min; lie flat.', 'Steroids/antihistamines are not rescue drugs.', '2 auto-injectors and an action plan.'],
  },
  {
    id: 'case-se',
    module: 'seizure',
    title: 'Seizing toddler, no IV',
    patient: '3-year-old, 15 kg, generalized seizure for 8 min at home',
    level: 'core',
    start: { hr: 168, sbp: 104, dbp: 62, rr: 34, spo2: 89, temp: 39.8, rhythm: 'seizure' },
    steps: [
      {
        clock: '0:00',
        scene: 'Arrives still seizing. Glucose 96 mg/dL. Two failed IV attempts.',
        ask: 'Benzodiazepine?',
        choices: [
          { text: 'Midazolam 3 mg IM or IN (0.2 mg/kg)', grade: 'best', feedback: 'Do not wait for IV. 0.2 mg/kg IM/IN, max 10 mg.', delta: { spo2: 3 } },
          { text: 'Keep trying IV, then lorazepam', grade: 'harm', feedback: 'Every minute of delay makes the seizure harder to stop.' },
          { text: 'Midazolam 1 mg IN', grade: 'ok', feedback: 'Underdosed (0.07 mg/kg). Underdosing is the most common error.' },
        ],
      },
      {
        clock: '0:06',
        scene: 'Still seizing 5 min after the first dose. IO now placed.',
        ask: 'Next?',
        choices: [
          { text: 'Second benzodiazepine dose (lorazepam 1.5 mg IO), prepare second-line drug', grade: 'best', feedback: 'One repeat at 5 min; get the second-line drug drawn up now.' },
          { text: 'Levetiracetam without a second benzo dose', grade: 'ok', feedback: 'Reasonable if the first dose was adequate, but guidelines allow one repeat first.' },
          { text: 'Rectal diazepam', grade: 'harm', feedback: 'Slow and erratic with IO in place.' },
        ],
      },
      {
        clock: '0:12',
        set: { spo2: 92 },
        scene: 'Still seizing. SpO₂ 92% on mask.',
        ask: 'Second-line agent?',
        choices: [
          { text: 'Levetiracetam 900 mg IO (60 mg/kg) over 5–10 min', grade: 'best', feedback: 'Equal to fosphenytoin and valproate in ESETT; fewer side effects.', delta: { hr: -20, rhythm: 'sinus', spo2: 5 } },
          { text: 'Third benzodiazepine dose', grade: 'harm', feedback: 'More benzodiazepines add respiratory depression without much extra effect.', delta: { rr: -16, spo2: -6 } },
          { text: 'Valproate 600 mg', grade: 'ok', feedback: 'Correct dose (40 mg/kg), but avoid valproate under age 2–3 when a metabolic cause is possible. Fine in most 3-year-olds.' },
        ],
      },
    ],
    debrief: ['Treat at 5 min; do not wait for IV.', 'Benzodiazepine × 2 maximum, weight-based.', 'Second line by ~20 min: levetiracetam 60 mg/kg, fosphenytoin 20 PE/kg or valproate 40 mg/kg.', 'Febrile status: look for meningitis.'],
  },
  {
    id: 'case-trauma',
    module: 'trauma',
    title: 'Motorcycle vs guardrail',
    patient: '28-year-old man, 30 min after injury',
    level: 'advanced',
    start: { hr: 136, sbp: 94, dbp: 70, rr: 30, spo2: 92, gcs: 14 },
    steps: [
      {
        clock: '0:00',
        scene: 'Pulsatile bleeding from a deep left thigh wound. Snoring respirations. Pelvis tender.',
        ask: 'First action?',
        choices: [
          { text: 'Tourniquet high and tight on the thigh', grade: 'best', feedback: 'xABCDE: control exsanguinating hemorrhage first.', delta: { hr: -6, sbp: 6 } },
          { text: 'Jaw thrust and bag-mask', grade: 'ok', feedback: 'Needed, but a second person does it while the bleeding is controlled. Bleeding kills faster.', delta: { sbp: -10, hr: 8 } },
          { text: '2 L warmed saline', grade: 'harm', feedback: 'Crystalloid dilutes clotting factors; blood is the fluid.', delta: { sbp: -6, hr: 6 } },
        ],
      },
      {
        clock: '0:06',
        set: { hr: 132, sbp: 88, dbp: 66 },
        scene: 'Tourniquet on. HR 132, BP 88/66. eFAST negative. Pelvic X-ray: open-book fracture.',
        ask: 'Circulation plan?',
        choices: [
          { text: 'Pelvic binder at the trochanters, massive transfusion (1:1:1), TXA 1 g', grade: 'best', feedback: 'Binder closes the pelvic volume; balanced blood and TXA within 3 h.', delta: { hr: -18, sbp: 18, dbp: 8 } },
          { text: 'CT now to define the injury', grade: 'harm', feedback: 'Unstable patients do not go to CT.', delta: { sbp: -14, hr: 10 } },
          { text: 'Laparotomy', grade: 'harm', feedback: 'eFAST is negative: bleeding is pelvic, not intraperitoneal. Binder, then angioembolization or preperitoneal packing.' },
        ],
      },
      {
        clock: '0:20',
        set: { hr: 108, sbp: 104, dbp: 70 },
        scene: 'After 4 units each of RBC and plasma and 1 platelet unit, BP 104/70. Ionized calcium 0.92 mmol/L.',
        ask: 'Next?',
        choices: [
          { text: 'Calcium chloride 1 g; to IR for angioembolization', grade: 'best', feedback: 'Citrate lowers calcium, which worsens coagulopathy and contractility. Pelvic arterial bleeding: IR or packing.' },
          { text: 'Stop transfusion, BP normal', grade: 'ok', feedback: 'BP improved, but the source is not controlled. Keep the MTP running until hemorrhage control.' },
          { text: 'Second TXA bolus', grade: 'harm', feedback: 'The 1 g infusion over 8 h follows the bolus; a second bolus is not part of the regimen.' },
        ],
      },
    ],
    debrief: ['xABCDE: tourniquet before airway.', 'Binder centered on the greater trochanters.', 'Blood, not saline; TXA within 3 h.', 'Replace calcium during massive transfusion.'],
  },
  {
    id: 'case-vf',
    module: 'arrest',
    title: 'Collapse in the waiting room',
    patient: '55-year-old man collapses, no normal breathing',
    level: 'core',
    start: { hr: 0, sbp: 0, dbp: 0, rr: 0, spo2: 0, rhythm: 'vf', etco2: 12 },
    steps: [
      {
        clock: '0:00',
        scene: 'Pads on: ventricular fibrillation.',
        ask: 'Action?',
        choices: [
          { text: 'Shock, then resume compressions immediately for 2 min', grade: 'best', feedback: 'No pulse check after the shock; go straight back to compressions.' },
          { text: 'Epinephrine 1 mg, then shock', grade: 'harm', feedback: 'In VF the shock comes first; epinephrine follows failed initial shocks.' },
          { text: 'Intubate first', grade: 'harm', feedback: 'Airway can wait. Defibrillation and compressions save this patient.' },
        ],
      },
      {
        clock: '2:00',
        scene: 'Rhythm check: still VF. Second shock delivered.',
        ask: 'Drug now?',
        choices: [
          { text: 'Epinephrine 1 mg IV/IO', grade: 'best', feedback: 'After the second shock: epinephrine, then every 3–5 min.' },
          { text: 'Amiodarone 300 mg', grade: 'ok', feedback: 'Amiodarone comes after the third shock.' },
          { text: 'Sodium bicarbonate', grade: 'harm', feedback: 'Not routine; only for hyperkalemia or specific toxins.' },
        ],
      },
      {
        clock: '6:00',
        set: { rhythm: 'sinus', hr: 88, sbp: 84, dbp: 50, rr: 12, spo2: 100, etco2: 38 },
        scene: 'After the 3rd shock: organized rhythm. ETCO₂ jumped from 14 to 38 mmHg. Pulse present, BP 84/50, SpO₂ 100% on 100% O₂.',
        ask: 'Post-ROSC priorities?',
        choices: [
          { text: 'Titrate O₂ to SpO₂ 90–98%, norepinephrine for MAP ≥ 65, 12-lead ECG', grade: 'best', feedback: 'Avoid hyperoxia and hypotension; STEMI goes to the cath lab.', delta: { hr: 4, sbp: 28, dbp: 18, spo2: -4 } },
          { text: 'Keep SpO₂ 100% for brain protection', grade: 'harm', feedback: 'Hyperoxia is associated with worse outcomes. Target 90–98%.' },
          { text: 'Extubate once awake later; nothing else now', grade: 'harm', feedback: 'Misses hemodynamic support, ECG and temperature control.' },
        ],
      },
    ],
    debrief: ['Shock first in VF; epinephrine after the 2nd shock, amiodarone after the 3rd.', 'Sudden ETCO₂ rise suggests ROSC.', 'Post-ROSC: MAP ≥ 65, SpO₂ 90–98%, ECG, temperature control.'],
  },
];
