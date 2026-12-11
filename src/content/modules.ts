import type { Tone } from '@/components/ui';

export type VisualKey =
  | 'ecg'
  | 'reperfusion'
  | 'strokeTriage'
  | 'brainMap'
  | 'shockSim'
  | 'shockQuadrant'
  | 'anaCriteria'
  | 'epiDose'
  | 'seizureClock'
  | 'abdomenMap'
  | 'hemorrhage'
  | 'primarySurvey'
  | 'gcs'
  | 'acls';

export interface Step {
  t: string; // time window, e.g. "0–10 min"
  label: string;
  actions: string[];
}
export interface Drug {
  name: string;
  adult: string;
  peds?: string;
  note?: string;
}
export interface Module {
  id: string;
  title: string;
  short: string;
  tone: Tone;
  icon: 'heart' | 'brain' | 'flame' | 'shield' | 'zap' | 'scan' | 'ambulance' | 'activity';
  bigIdea: string;
  recognize: { cue: string; why: string }[];
  timeline: Step[];
  numbers: { k: string; v: string }[];
  drugs: Drug[];
  escalate: { when: string; to: string }[];
  traps: { trap: string; fix: string }[];
  kids: string[];
  visuals: VisualKey[];
  sources: string[];
}

export const modules: Module[] = [
  // ───────────────────────────── ACS
  {
    id: 'acs',
    title: 'Acute coronary syndrome',
    short: 'ACS',
    tone: 'red',
    icon: 'heart',
    bigIdea:
      'The ECG sorts everyone in the first 10 minutes: an occluded artery goes to the cath lab, everyone else gets serial ECGs and high-sensitivity troponin.',
    recognize: [
      { cue: 'Pressure, tightness or heaviness, often radiating to arm, jaw or back', why: 'Classic ischemic pain; sharp or positional pain lowers but does not remove the risk.' },
      { cue: 'Dyspnea, epigastric pain, fatigue or syncope without chest pain', why: 'Anginal equivalents are common in women, older adults and people with diabetes.' },
      { cue: 'Diaphoresis, vomiting, new hypotension or new murmur', why: 'Markers of a large infarct, shock or a mechanical complication.' },
    ],
    timeline: [
      { t: '0–10 min', label: 'ECG and monitor', actions: ['12-lead ECG read within 10 min of arrival', 'Monitor, IV, defibrillator pads nearby', 'Aspirin 162–325 mg chewed', 'Oxygen only if SpO₂ < 90%'] },
      { t: '10–20 min', label: 'Classify', actions: ['STEMI or STEMI-equivalent: activate the cath lab', 'ST depression V1–V3: record V7–V9 (posterior MI)', 'Inferior STEMI: record V4R and avoid nitrates if RV involved', 'No STE: hs-troponin now and at 1–2 h; repeat ECG every 15–30 min while pain persists'] },
      { t: '≤ 90 min', label: 'Reperfuse', actions: ['First medical contact to device ≤ 90 min at a PCI center', '≤ 120 min if transfer is needed', 'If PCI cannot happen within 120 min: fibrinolysis within 30 min, then transfer'] },
    ],
    numbers: [
      { k: 'ECG', v: '≤ 10 min from arrival' },
      { k: 'STE threshold', v: '≥ 1 mm in 2 contiguous leads; V2–V3: ≥ 2 mm men ≥ 40 y, ≥ 2.5 mm men < 40 y, ≥ 1.5 mm women' },
      { k: 'FMC-to-device', v: '≤ 90 min (≤ 120 min with transfer)' },
      { k: 'Fibrinolysis', v: 'Within 30 min of arrival when PCI is > 120 min away' },
      { k: 'Oxygen', v: 'Only if SpO₂ < 90%' },
      { k: 'hs-troponin', v: '0 h and 1–2 h validated algorithm' },
    ],
    drugs: [
      { name: 'Aspirin', adult: '162–325 mg chewed, then 81 mg daily' },
      { name: 'P2Y12 inhibitor', adult: 'Ticagrelor 180 mg or prasugrel 60 mg preferred over clopidogrel 600 mg when PCI planned', note: 'Prasugrel: avoid with prior stroke/TIA. With fibrinolysis use clopidogrel (300 mg; 75 mg if > 75 y).' },
      { name: 'Unfractionated heparin', adult: 'NSTE-ACS: 60 U/kg (max 4,000) then 12 U/kg/h (max 1,000); PCI dosing per cath lab' },
      { name: 'Nitroglycerin', adult: '0.4 mg SL every 5 min × 3 for ongoing pain', note: 'Not if SBP < 90, RV infarct, or PDE-5 inhibitor within 24 h (48 h for tadalafil).' },
      { name: 'Opioid', adult: 'Only for pain refractory to nitrates', note: 'Opioids slow absorption of oral P2Y12 inhibitors.' },
    ],
    escalate: [
      { when: 'STEMI or STEMI-equivalent (posterior MI, de Winter T waves, Sgarbossa-positive LBBB/paced rhythm)', to: 'Cath lab now' },
      { when: 'NSTE-ACS with refractory pain, shock, acute heart failure, VT/VF or recurrent dynamic ST change', to: 'Immediate invasive strategy (< 2 h)' },
      { when: 'Cardiogenic shock', to: 'Emergency culprit revascularization, shock team; consider mechanical support' },
      { when: 'Resuscitated cardiac arrest with STEMI', to: 'Emergency angiography' },
    ],
    traps: [
      { trap: 'One normal ECG means no MI', fix: 'Repeat every 15–30 min while symptomatic; occlusion can evolve or be electrically silent (circumflex).' },
      { trap: 'Missing posterior MI', fix: 'ST depression maximal in V1–V3 with upright T waves = posterior STEMI until V7–V9 prove otherwise.' },
      { trap: 'Antiplatelets and heparin for an aortic dissection', fix: 'Check pulses and BP in both arms, mediastinum and neuro deficits before anticoagulating.' },
      { trap: 'Nitrates in inferior STEMI with RV infarct', fix: 'Preload-dependent: give fluid, not nitrates; check V4R.' },
    ],
    kids: [
      'True ACS is rare. Chest pain with ECG or troponin changes in a child suggests myocarditis, anomalous coronary origin, Kawasaki aneurysm, cocaine or MIS-C.',
      'Exertional syncope or chest pain needs an ECG and echocardiogram before sport resumes.',
    ],
    visuals: ['ecg', 'reperfusion'],
    sources: ['acs2025', 'udmi4'],
  },

  // ───────────────────────────── Stroke
  {
    id: 'stroke',
    title: 'Acute ischemic stroke',
    short: 'Stroke',
    tone: 'violet',
    icon: 'brain',
    bigIdea:
      'Last known well, glucose, then one trip to the scanner for CT and CTA. Every minute saved matters, and treatment now reaches 9 h for lysis and 24 h for thrombectomy in selected patients.',
    recognize: [
      { cue: 'Sudden face droop, arm or leg weakness, speech change (BE-FAST)', why: 'Sudden onset of a focal deficit is stroke until proven otherwise.' },
      { cue: 'Gaze deviation, aphasia or neglect with dense hemiparesis', why: 'Cortical signs suggest a large vessel occlusion that needs thrombectomy.' },
      { cue: 'Vertigo with ataxia, diplopia, dysarthria, crossed signs, drowsiness', why: 'Posterior circulation; early CT is often normal and basilar occlusion is lethal if missed.' },
    ],
    timeline: [
      { t: '0–10 min', label: 'Door', actions: ['Establish last known well (not when found)', 'Fingerstick glucose: treat < 60 mg/dL', 'ABCs, NIHSS, weight', 'Stroke team activation'] },
      { t: '10–20 min', label: 'Image', actions: ['Non-contrast CT plus CT angiography head and neck in one trip', 'Do not wait for creatinine before CTA', 'Perfusion or MRI if 4.5–24 h or unknown onset'] },
      { t: '≤ 60 min', label: 'Treat', actions: ['Thrombolysis if eligible: aim door-to-needle ≤ 60 min, best ≤ 30–45', 'BP < 185/110 before lysis, < 180/105 for 24 h after', 'LVO: thrombectomy team in parallel, do not wait to see if lysis works'] },
    ],
    numbers: [
      { k: 'Lysis window', v: '≤ 4.5 h; 4.5–9 h or unknown onset if imaging shows salvageable tissue' },
      { k: 'Tenecteplase', v: '0.25 mg/kg single bolus, max 25 mg (equal choice to alteplase)' },
      { k: 'Alteplase', v: '0.9 mg/kg, max 90 mg: 10% bolus, rest over 60 min' },
      { k: 'BP for lysis', v: '< 185/110 before, < 180/105 for 24 h' },
      { k: 'After reperfusion', v: 'Do not push SBP below 140 (no benefit, harm after EVT)' },
      { k: 'EVT anterior LVO', v: '0–6 h: NIHSS ≥ 6, ASPECTS 3–10, mRS 0–1; 6–24 h: imaging-selected, incl. large core' },
      { k: 'EVT basilar', v: '≤ 24 h, NIHSS ≥ 10, PC-ASPECTS ≥ 6' },
      { k: 'Minor non-disabling', v: 'DAPT (aspirin + clopidogrel), NIHSS ≤ 5, start within 72 h' },
    ],
    drugs: [
      { name: 'Tenecteplase', adult: '0.25 mg/kg IV bolus, max 25 mg', note: '0.4 mg/kg is not recommended.' },
      { name: 'Alteplase', adult: '0.9 mg/kg (max 90 mg): 10% bolus over 1 min, rest over 60 min' },
      { name: 'Labetalol', adult: '10–20 mg IV over 1–2 min, may repeat once', note: 'Or nicardipine 5 mg/h, +2.5 mg/h every 5–15 min, max 15 mg/h.' },
      { name: 'DAPT for minor stroke', adult: 'Clopidogrel load + aspirin, then both for ~21 days', note: 'For non-disabling deficits instead of lysis.' },
    ],
    escalate: [
      { when: 'Suspected LVO (cortical signs, NIHSS ≥ 6) or basilar occlusion', to: 'Thrombectomy-capable center; transfer while lysis runs' },
      { when: 'Intracerebral hemorrhage on CT', to: 'Reverse anticoagulation, SBP control, neurosurgery, ICU' },
      { when: 'Falling GCS, vomiting, large cerebellar or MCA infarct', to: 'Airway team and neurosurgery (decompression)' },
      { when: 'Neuro worsening or angioedema after lysis', to: 'Stop infusion, CT, check fibrinogen; airway readiness' },
    ],
    traps: [
      { trap: 'Using time found instead of last known well', fix: 'Wake-up stroke = unknown onset: MRI DWI-FLAIR or perfusion mismatch can still qualify for lysis.' },
      { trap: 'Skipping lysis for a "mild" but disabling deficit', fix: 'Isolated aphasia or hemianopia is disabling: treat regardless of NIHSS.' },
      { trap: 'Lysing an isolated non-disabling deficit', fix: 'No benefit; use DAPT instead.' },
      { trap: 'Normal CT ends the posterior circulation workup', fix: 'CTA is mandatory; HINTS exam belongs only in continuous vertigo with nystagmus.' },
      { trap: 'Hypoglycemia treated as stroke', fix: 'Glucose before anything else.' },
    ],
    kids: [
      'Children present late; arterial ischemic stroke is mistaken for migraine, seizure with Todd paresis or conversion.',
      'The 2026 guideline adds thrombectomy for selected children with LVO: involve a pediatric stroke team early.',
      'Sickle cell disease with stroke: urgent exchange transfusion.',
    ],
    visuals: ['strokeTriage', 'brainMap'],
    sources: ['ais2026'],
  },

  // ───────────────────────────── Sepsis
  {
    id: 'sepsis',
    title: 'Sepsis and septic shock',
    short: 'Sepsis',
    tone: 'amber',
    icon: 'flame',
    bigIdea:
      'Infection plus organ dysfunction. Find it with a screening score, then cultures, antibiotics, fluids and a MAP around 65 in the first hour. After that, stop giving fluid that no longer helps.',
    recognize: [
      { cue: 'Infection plus new confusion, hypotension, tachypnea, low urine output or mottling', why: 'Organ dysfunction defines sepsis (Sepsis-3).' },
      { cue: 'Lactate ≥ 2 mmol/L or capillary refill > 3 s', why: 'Hypoperfusion, even with a normal blood pressure (cryptic shock).' },
      { cue: 'Vasopressor needed for MAP ≥ 65 and lactate > 2 after fluids', why: 'Septic shock: mortality over 40%.' },
    ],
    timeline: [
      { t: '0–15 min', label: 'Recognize', actions: ['Screen with NEWS2, MEWS or SIRS, not qSOFA alone', 'Lactate, two blood culture sets, labs', 'Two IVs; start balanced crystalloid if hypotensive or lactate ≥ 4'] },
      { t: '≤ 60 min', label: 'Treat', actions: ['Septic shock or probable sepsis: antibiotics within 1 h', 'Possible sepsis, no shock: rapid workup, antibiotics within 3 h if infection still likely', '≥ 30 mL/kg crystalloid within 3 h for hypoperfusion (ideal/adjusted weight if BMI > 30)'] },
      { t: '1–6 h', label: 'Titrate', actions: ['Norepinephrine for MAP target, peripherally if needed', 'Reassess: capillary refill, lactate trend, passive leg raise', 'Source control (drain, remove line, surgery)', 'Add vasopressin and hydrocortisone if norepinephrine climbs'] },
    ],
    numbers: [
      { k: 'Antibiotics', v: 'Shock / probable sepsis: ≤ 1 h · Possible sepsis: ≤ 3 h' },
      { k: 'Fluid', v: '≥ 30 mL/kg balanced crystalloid in first 3 h if hypoperfused' },
      { k: 'MAP target', v: '~65 mmHg; 60–65 if ≥ 65 years old' },
      { k: 'Septic shock', v: 'Vasopressor for MAP ≥ 65 and lactate > 2 mmol/L' },
      { k: 'Vasopressin', v: 'Add when norepinephrine ≈ 0.25–0.5 µg/kg/min' },
      { k: 'Hydrocortisone', v: '200 mg/day when norepinephrine ≥ 0.25 µg/kg/min for ≥ 4 h' },
    ],
    drugs: [
      { name: 'Norepinephrine', adult: 'Start 0.05–0.1 µg/kg/min, titrate to MAP', peds: '0.05–0.1 µg/kg/min (epinephrine is an equal first choice in children)', note: 'May start through a good peripheral IV while central access is arranged.' },
      { name: 'Vasopressin', adult: '0.03 U/min fixed' },
      { name: 'Hydrocortisone', adult: '50 mg IV every 6 h' },
      { name: 'Balanced crystalloid', adult: '500 mL–1 L boluses, reassess after each', peds: '10–20 mL/kg boluses, reassess; stop for hepatomegaly or crackles' },
    ],
    escalate: [
      { when: 'MAP < 65 despite fluids, or norepinephrine requirement', to: 'ICU' },
      { when: 'Lactate rising or not clearing at 2–4 h', to: 'Reassess source, fluids, cardiac function (echo)' },
      { when: 'Abscess, obstruction, necrotizing infection, infected device', to: 'Source control: surgery or IR' },
      { when: 'Respiratory failure or GCS falling', to: 'Airway team' },
    ],
    traps: [
      { trap: 'qSOFA as the screening tool', fix: 'Low sensitivity. Screen with NEWS2, MEWS or SIRS; qSOFA predicts death, it does not exclude sepsis.' },
      { trap: 'Procalcitonin to decide whether to start antibiotics', fix: 'Start on clinical grounds; procalcitonin helps decide when to stop.' },
      { trap: 'Fluids forever', fix: 'Give fluid while it improves perfusion. Once not fluid-responsive, use vasopressors; after shock resolves, remove fluid.' },
      { trap: 'Waiting for a central line to start norepinephrine', fix: 'Start peripherally in a large proximal vein and watch the site.' },
      { trap: 'Normal lactate rules out shock', fix: 'Follow capillary refill, mental status and urine output too.' },
    ],
    kids: [
      'Phoenix criteria (2024): sepsis = suspected infection with Phoenix Sepsis Score ≥ 2 (respiratory, cardiovascular, coagulation, neurologic). Septic shock = at least 1 cardiovascular point.',
      'Hypotension is a late sign in children: tachycardia, cool extremities, capillary refill > 3 s and altered behavior come first.',
      'Fluids in 10–20 mL/kg boluses with reassessment after each, up to 40–60 mL/kg in the first hour where ICU care exists.',
      'Antibiotics within 1 h for septic shock, within 3 h for sepsis without shock.',
    ],
    visuals: ['shockSim', 'shockQuadrant'],
    sources: ['ssc2026', 'phoenix', 'sscpeds'],
  },

  // ───────────────────────────── Anaphylaxis
  {
    id: 'anaphylaxis',
    title: 'Anaphylaxis',
    short: 'Anaphylaxis',
    tone: 'red',
    icon: 'shield',
    bigIdea:
      'IM epinephrine in the thigh is the only first-line treatment. Give it at the first sign, repeat every 5–15 min, and keep the patient lying down.',
    recognize: [
      { cue: 'Hives or swelling plus breathing trouble, low BP or severe GI symptoms', why: 'WAO criterion 1: skin/mucosa plus one other system, minutes to hours after exposure.' },
      { cue: 'Low BP, bronchospasm or laryngeal swelling right after a known or likely allergen', why: 'WAO criterion 2: no skin signs needed. 10–20% have no rash.' },
      { cue: 'Infant: sudden vomiting, floppiness, irritability after a new food', why: 'Infants cannot report symptoms; behavior change is the cue.' },
    ],
    timeline: [
      { t: '0–2 min', label: 'Epinephrine', actions: ['Remove the trigger (stop infusion)', 'Epinephrine 0.01 mg/kg IM (1 mg/mL) anterolateral thigh, max 0.5 mg adult / 0.3 mg child', 'Call for help; lie flat, legs up (sit up only if breathing needs it)'] },
      { t: '5–15 min', label: 'Support', actions: ['Repeat IM epinephrine every 5–15 min if not improving', 'High-flow O₂, IV access, 20 mL/kg crystalloid for hypotension', 'Bronchospasm after epinephrine: add albuterol'] },
      { t: 'Refractory', label: 'Infusion', actions: ['No response to 2–3 IM doses: epinephrine IV infusion with monitoring', 'On β-blocker and refractory: glucagon IV', 'Stridor not improving: prepare for a difficult airway'] },
    ],
    numbers: [
      { k: 'IM epinephrine', v: '0.01 mg/kg of 1 mg/mL, max 0.5 mg (adult) / 0.3 mg (child)' },
      { k: 'Repeat', v: 'Every 5–15 min' },
      { k: 'Auto-injector', v: '0.1 mg 7.5–15 kg · 0.15 mg 15–25 kg · 0.3 mg ≥ 25 kg' },
      { k: 'Tryptase', v: 'Draw within 2 h of onset' },
      { k: 'Observe', v: 'Mild, one dose: ~2–3 h · Severe or > 1 dose: 4–6 h or admit' },
      { k: 'Discharge with', v: '2 epinephrine devices, action plan, allergy referral' },
    ],
    drugs: [
      { name: 'Epinephrine IM', adult: '0.5 mg (0.5 mL of 1 mg/mL) thigh', peds: '0.01 mg/kg, max 0.3 mg' },
      { name: 'Epinephrine infusion', adult: 'Start 0.05–0.1 µg/kg/min, titrate', peds: '0.05–0.1 µg/kg/min', note: 'Monitored setting only. Never give 1 mg/mL as an IV push.' },
      { name: 'Glucagon (β-blocked, refractory)', adult: '1–5 mg IV over 5 min, then 5–15 µg/min', peds: '20–30 µg/kg, max 1 mg' },
      { name: 'Antihistamine (skin only)', adult: 'Cetirizine 10 mg, or diphenhydramine 25–50 mg', note: 'Adjunct for itch and hives. Does not treat airway or BP.' },
    ],
    escalate: [
      { when: 'Stridor, voice change, drooling', to: 'Airway team: awake fiberoptic or surgical airway ready' },
      { when: 'Hypotension after 2–3 IM doses', to: 'Epinephrine infusion, ICU' },
      { when: 'Cardiac arrest', to: 'ACLS with IV epinephrine 1 mg every 3–5 min and large-volume fluid' },
    ],
    traps: [
      { trap: 'Antihistamine or steroid first, epinephrine "if it gets worse"', fix: 'Delay of epinephrine is the main factor in fatal anaphylaxis. Give it first.' },
      { trap: 'Steroids to prevent a biphasic reaction', fix: 'No good evidence they do; they are not part of acute treatment.' },
      { trap: 'Patient sits or stands up', fix: 'Sudden upright posture can empty the ventricle and cause arrest. Keep them lying down.' },
      { trap: 'IV bolus of 1 mg/mL epinephrine', fix: 'Causes arrhythmia and stroke. IM in arrest-free patients; IV only as a titrated infusion.' },
    ],
    kids: [
      'Weight-based IM dose: 0.01 mg/kg, max 0.3 mg. Switch auto-injector to 0.3 mg at about 25 kg.',
      'Intranasal epinephrine spray (neffy) is FDA-approved from age 4 and 15 kg: 1 mg for 15–< 30 kg, 2 mg for ≥ 30 kg; a second dose in the same nostril after 5 min if needed.',
      'Infants may show only vomiting, lethargy or pallor.',
    ],
    visuals: ['anaCriteria', 'epiDose'],
    sources: ['ana2023', 'wao2020', 'neffy', 'childrensmn'],
  },

  // ───────────────────────────── Status epilepticus
  {
    id: 'seizure',
    title: 'Status epilepticus',
    short: 'Status epilepticus',
    tone: 'blue',
    icon: 'zap',
    bigIdea:
      'At 5 minutes it is status. Give an adequate benzodiazepine dose, one repeat, then a second-line drug by about 20 minutes. Underdosing is the commonest error.',
    recognize: [
      { cue: 'Convulsion ≥ 5 min, or repeated seizures without return to baseline', why: 'ILAE: treat at 5 min (t1); neuronal injury from 30 min (t2).' },
      { cue: 'Not waking 20–30 min after convulsions stop', why: 'Nonconvulsive status is common; needs EEG.' },
      { cue: 'Pregnant or ≤ 6 weeks postpartum', why: 'Eclampsia: magnesium is the treatment.' },
    ],
    timeline: [
      { t: '0–5 min', label: 'Stabilize', actions: ['Time the seizure, recovery position, O₂, suction', 'Fingerstick glucose: < 60 mg/dL → thiamine 100 mg then dextrose (adult); D10 5 mL/kg (child)', 'IV/IO access; if none, do not wait'] },
      { t: '5–20 min', label: 'Benzodiazepine', actions: ['IM midazolam 10 mg (> 40 kg) or 5 mg (13–40 kg)', 'or IV lorazepam 0.1 mg/kg (max 4 mg)', 'or IV diazepam 0.15–0.2 mg/kg (max 10 mg)', 'Repeat once at 5 min if still seizing'] },
      { t: '20–40 min', label: 'Second line', actions: ['Levetiracetam 60 mg/kg (max 4,500 mg)', 'or fosphenytoin 20 mg PE/kg (max 1,500 mg PE)', 'or valproate 40 mg/kg (max 3,000 mg)', 'All three work equally (ESETT, ~50%)'] },
      { t: '40+ min', label: 'Refractory', actions: ['Intubate; continuous midazolam, propofol or ketamine', 'Continuous EEG', 'Find the cause: CT, Na, Ca, Mg, toxins, infection'] },
    ],
    numbers: [
      { k: 'Treat at', v: '5 min of continuous seizure' },
      { k: 'Benzo doses', v: 'Max 2, given properly dosed' },
      { k: 'Second line by', v: '~20 min (after 2 benzo doses)' },
      { k: 'Levetiracetam', v: '60 mg/kg, max 4,500 mg' },
      { k: 'Fosphenytoin', v: '20 mg PE/kg, max 1,500, ≤ 150 mg PE/min' },
      { k: 'Valproate', v: '40 mg/kg, max 3,000 mg' },
    ],
    drugs: [
      { name: 'Midazolam IM / IN', adult: '10 mg IM (> 40 kg)', peds: '0.2 mg/kg IM/IN, max 10 mg (5 mg for 13–40 kg)' },
      { name: 'Lorazepam IV', adult: '0.1 mg/kg, max 4 mg', peds: '0.1 mg/kg, max 4 mg' },
      { name: 'Levetiracetam IV', adult: '60 mg/kg, max 4,500 mg over 10 min', peds: 'same' },
      { name: 'Fosphenytoin IV', adult: '20 mg PE/kg, max 1,500 mg PE', peds: 'same, ≤ 2 mg PE/kg/min', note: 'Monitor for hypotension and arrhythmia.' },
      { name: 'Valproate IV', adult: '40 mg/kg, max 3,000 mg', note: 'Avoid in pregnancy, liver disease, and children < 2 y with suspected metabolic disease.' },
      { name: 'Magnesium (eclampsia)', adult: '4–6 g IV over 15–20 min, then 1–2 g/h' },
    ],
    escalate: [
      { when: 'Still seizing after second-line drug', to: 'Intubation, anesthetic infusion, ICU, continuous EEG' },
      { when: 'Not back to baseline', to: 'EEG for nonconvulsive status' },
      { when: 'New focal deficit, trauma or anticoagulation', to: 'CT head; neurosurgery if bleed' },
    ],
    traps: [
      { trap: 'Lorazepam 1–2 mg "to see"', fix: 'Small doses fail and still depress breathing. Give the full weight-based dose.' },
      { trap: 'Third and fourth benzodiazepine doses', fix: 'After two, move on to a second-line drug.' },
      { trap: 'Waiting for IV access', fix: 'IM midazolam is as fast and as effective (RAMPART).' },
      { trap: 'Missing the cause', fix: 'Hyponatremia (hypertonic saline), eclampsia (magnesium), isoniazid (pyridoxine), hypoglycemia.' },
    ],
    kids: [
      'Same drugs, weight-based: midazolam 0.2 mg/kg IM/IN/buccal (max 10 mg), lorazepam 0.1 mg/kg (max 4 mg).',
      'Second line: levetiracetam 60 mg/kg is commonly chosen first in children.',
      'Infant with refractory seizures: consider pyridoxine-dependent epilepsy (pyridoxine 100 mg IV).',
      'Febrile status epilepticus: same algorithm; look for meningitis.',
    ],
    visuals: ['seizureClock'],
    sources: ['ilae2015', 'aes2016', 'esett', 'pedsse'],
  },

  // ───────────────────────────── Acute abdomen
  {
    id: 'abdomen',
    title: 'Acute abdomen',
    short: 'Acute abdomen',
    tone: 'green',
    icon: 'scan',
    bigIdea:
      'First decide unstable or stable. Unstable abdominal pain is bleeding or sepsis: bedside ultrasound, blood and a surgeon now. Stable: location, age and pregnancy status pick the test.',
    recognize: [
      { cue: 'Pain with hypotension or syncope', why: 'Ruptured AAA, ruptured ectopic, perforation with sepsis.' },
      { cue: 'Pain out of proportion to a soft abdomen, age > 60, atrial fibrillation', why: 'Mesenteric ischemia; lactate can be normal early.' },
      { cue: 'Rigid abdomen, guarding, pain on movement or coughing', why: 'Peritonitis.' },
      { cue: 'Bilious vomiting in an infant', why: 'Malrotation with volvulus until proven otherwise.' },
    ],
    timeline: [
      { t: '0–10 min', label: 'Stable or not?', actions: ['ABCs, two IVs, type and crossmatch if unstable', 'Pregnancy test in anyone who could be pregnant', 'Bedside ultrasound: aorta, free fluid, intrauterine pregnancy'] },
      { t: '10–30 min', label: 'Analgesia and labs', actions: ['Treat pain early: it does not hide surgical signs', 'CBC, BMP, lipase, LFTs, lactate, urinalysis', 'Antibiotics now if peritonitis or sepsis'] },
      { t: '30–60 min', label: 'Image and call', actions: ['CT with IV contrast for most stable adults', 'Ultrasound first in children and pregnancy', 'Surgeon at the bedside for peritonitis or instability, before imaging if unstable'] },
    ],
    numbers: [
      { k: 'AAA classic triad', v: 'Pain + hypotension + pulsatile mass in < 50%' },
      { k: 'Ectopic', v: 'Positive pregnancy test + no intrauterine pregnancy + free fluid = OR' },
      { k: 'Mesenteric ischemia', v: 'CTA, not plain CT; normal lactate does not exclude' },
      { k: 'Analgesia', v: 'Opioids do not reduce diagnostic accuracy' },
    ],
    drugs: [
      { name: 'Morphine', adult: '0.1 mg/kg IV (titrate)', peds: '0.1 mg/kg IV, max 5 mg per dose' },
      { name: 'Intranasal fentanyl', adult: '—', peds: '1.5 µg/kg IN, max 100 µg' },
      { name: 'Piperacillin-tazobactam', adult: '4.5 g IV (complicated intra-abdominal infection)', peds: '100 mg/kg piperacillin component, max 4 g' },
    ],
    escalate: [
      { when: 'Unstable with aortic aneurysm on ultrasound', to: 'Vascular surgery / OR now; permissive hypotension, no CT' },
      { when: 'Positive pregnancy test, unstable, free fluid', to: 'Gynecology to OR' },
      { when: 'Peritonitis or free air', to: 'Surgery' },
      { when: 'Suspected mesenteric ischemia', to: 'CTA, vascular surgery, heparin' },
    ],
    traps: [
      { trap: 'Waiting for CT in an unstable patient', fix: 'Unstable goes to bedside ultrasound and surgery, not the scanner.' },
      { trap: 'No pregnancy test', fix: 'Test everyone who could be pregnant, whatever the history.' },
      { trap: 'Older adult with "gastroenteritis"', fix: 'Older patients have blunted exam and fever; image early.' },
      { trap: 'Withholding analgesia until the surgeon sees them', fix: 'Evidence shows analgesia does not mask the diagnosis.' },
    ],
    kids: [
      'Bilious vomiting = malrotation with volvulus until an upper GI contrast study says otherwise.',
      'Intermittent crying, drawing up legs, lethargy 6 months–3 years: intussusception (ultrasound target sign, air or contrast enema).',
      'Appendicitis: ultrasound first; scores such as the Pediatric Appendicitis Score guide imaging.',
      'Testicular or ovarian torsion: surgery without delay; Doppler must not delay a strong clinical suspicion.',
    ],
    visuals: ['abdomenMap'],
    sources: ['analgesia'],
  },

  // ───────────────────────────── Trauma
  {
    id: 'trauma',
    title: 'Major trauma',
    short: 'Trauma',
    tone: 'red',
    icon: 'ambulance',
    bigIdea:
      'xABCDE: stop catastrophic bleeding before the airway. Replace blood with blood, not saline, give TXA within 3 h, and get the bleeding patient to hemorrhage control fast.',
    recognize: [
      { cue: 'Shock index (HR ÷ SBP) ≥ 1', why: 'Predicts need for transfusion better than SBP alone.' },
      { cue: 'Pale, cool, anxious, tachycardic, narrow pulse pressure', why: 'Early hemorrhagic shock; SBP falls late (after ~30% loss).' },
      { cue: 'Unilateral absent breath sounds with hypotension', why: 'Tension pneumothorax: decompress without imaging.' },
    ],
    timeline: [
      { t: 'x', label: 'Exsanguination', actions: ['Tourniquet high and tight on limb bleeding', 'Wound packing + pressure for junctional bleeding', 'Pelvic binder centered on the greater trochanters'] },
      { t: 'A–B', label: 'Airway & breathing', actions: ['Airway with selective spinal motion restriction', 'Tension PTX: decompress 4th–5th ICS mid/anterior axillary line (adults)', 'Resuscitate before induction; video laryngoscope'] },
      { t: 'C', label: 'Circulation', actions: ['Activate massive transfusion early: 1:1:1 or low-titer O whole blood', 'TXA 1 g over 10 min, then 1 g over 8 h, within 3 h of injury', 'Permissive hypotension until bleeding controlled (not in TBI)', 'eFAST and pelvis X-ray to find the source'] },
      { t: 'D–E', label: 'Disability & exposure', actions: ['GCS, pupils, glucose', 'TBI: SBP ≥ 100–110, SpO₂ ≥ 90%, normocapnia', 'Fully expose, then warm: hypothermia worsens coagulopathy'] },
    ],
    numbers: [
      { k: 'TXA', v: '1 g IV over 10 min + 1 g over 8 h, only within 3 h' },
      { k: 'Blood', v: '1:1:1 plasma:platelets:RBC or whole blood' },
      { k: 'Shock index', v: '≥ 1.0 → think transfusion' },
      { k: 'TBI SBP', v: '≥ 100 (age 50–69), ≥ 110 (15–49 or ≥ 70)' },
      { k: 'Permissive hypotension', v: 'Palpable radial / SBP ~80–90 until hemorrhage control' },
    ],
    drugs: [
      { name: 'Tranexamic acid', adult: '1 g IV over 10 min, then 1 g over 8 h', peds: '15 mg/kg (max 1 g), then 2 mg/kg/h', note: 'After 3 h it increases bleeding death (CRASH-2).' },
      { name: 'Blood products', adult: 'Balanced 1:1:1 or whole blood', peds: '10–20 mL/kg aliquots, balanced' },
      { name: 'Calcium', adult: 'Calcium chloride 1 g with massive transfusion', peds: 'Calcium chloride 20 mg/kg', note: 'Citrate in blood lowers ionized calcium.' },
    ],
    escalate: [
      { when: 'Unstable with positive FAST', to: 'Operating room' },
      { when: 'Unstable pelvic fracture, FAST negative', to: 'Binder, then angioembolization or preperitoneal packing' },
      { when: 'Pericardial tamponade', to: 'Thoracotomy / pericardiotomy (surgeon)' },
      { when: 'GCS ≤ 8 or herniation signs', to: 'Intubate, neurosurgery' },
    ],
    traps: [
      { trap: 'Two liters of saline first', fix: 'Crystalloid dilutes clotting factors and worsens acidosis. Bridge only until blood arrives.' },
      { trap: 'Waiting for hypotension to call it shock', fix: 'Young adults and children keep SBP until late. Use HR, shock index, mental status, skin.' },
      { trap: 'TXA "just in case" at 5 h', fix: 'No benefit after 3 h and possible harm.' },
      { trap: 'Collar for everyone, including penetrating neck injury', fix: 'Selective spinal motion restriction; collars can hide injuries and raise ICP.' },
    ],
    kids: [
      'Children compensate until > 30% blood loss: tachycardia and delayed capillary refill come first.',
      'Blood 10–20 mL/kg; avoid more than 20 mL/kg crystalloid before blood.',
      'Needle decompression in small children: 2nd ICS midclavicular line.',
      'Patterns that suggest abuse: bruising to torso, ears or neck in a child < 4 y, or any bruise in a baby < 4 months (TEN-4-FACESp).',
    ],
    visuals: ['primarySurvey', 'hemorrhage', 'gcs'],
    sources: ['atls11', 'crash2', 'btf4', 'txapeds'],
  },

  // ───────────────────────────── Cardiac arrest
  {
    id: 'arrest',
    title: 'Cardiac arrest',
    short: 'Cardiac arrest',
    tone: 'violet',
    icon: 'activity',
    bigIdea:
      'Push hard, push fast, shock fast. Everything else (drugs, airway, lines) fits into 2-minute cycles around compressions without interrupting them for more than 10 seconds.',
    recognize: [
      { cue: 'Unresponsive with no normal breathing (gasping counts as not breathing)', why: 'Start compressions; do not spend > 10 s looking for a pulse.' },
      { cue: 'VF or pulseless VT on the monitor', why: 'Shockable: each minute without a shock lowers survival.' },
      { cue: 'PEA or asystole', why: 'Nonshockable: epinephrine as early as possible and hunt the cause (H\'s and T\'s).' },
    ],
    timeline: [
      { t: '0–1 min', label: 'Start', actions: ['Compressions 100–120/min, ≥ 5 cm deep (adult), full recoil', 'Pads on, analyze rhythm', 'Shock VF/pVT immediately (biphasic per device, 120–200 J)'] },
      { t: 'Every 2 min', label: 'Cycle', actions: ['Rhythm check < 10 s, swap compressor', 'Shockable: shock, then epinephrine after the 2nd shock, amiodarone or lidocaine after the 3rd', 'Nonshockable: epinephrine 1 mg ASAP, then every 3–5 min'] },
      { t: 'Throughout', label: 'Causes', actions: ['Hypoxia, hypovolemia, H+ (acidosis), hypo/hyperkalemia, hypothermia', 'Tension PTX, tamponade, toxins, thrombosis (PE, MI)', 'Waveform capnography: sudden rise suggests ROSC'] },
      { t: 'ROSC', label: 'Post-arrest', actions: ['MAP ≥ 65, SpO₂ 90–98%, PaCO₂ 35–45', '12-lead ECG: STEMI → cath lab', 'Temperature control 32–37.5 °C for ≥ 36 h if not following commands; prevent fever'] },
    ],
    numbers: [
      { k: 'Compression rate', v: '100–120 / min' },
      { k: 'Depth', v: 'Adult ≥ 5 cm (≤ 6 cm); child ≥ ⅓ chest (~5 cm); infant ~4 cm' },
      { k: 'Pauses', v: '< 10 s' },
      { k: 'Epinephrine', v: '1 mg every 3–5 min (child 0.01 mg/kg, max 1 mg)' },
      { k: 'Amiodarone', v: '300 mg, then 150 mg (child 5 mg/kg: max 300 mg, then 150 mg)' },
      { k: 'Post-ROSC', v: 'MAP ≥ 65 · SpO₂ 90–98% · temperature control ≥ 36 h' },
    ],
    drugs: [
      { name: 'Epinephrine', adult: '1 mg IV/IO every 3–5 min', peds: '0.01 mg/kg IV/IO (0.1 mL/kg of 0.1 mg/mL), max 1 mg' },
      { name: 'Amiodarone', adult: '300 mg, then 150 mg', peds: '5 mg/kg (max 300 mg), up to 3 doses; repeat doses max 150 mg' },
      { name: 'Lidocaine', adult: '1–1.5 mg/kg, then 0.5–0.75 mg/kg', peds: '1 mg/kg' },
      { name: 'Defibrillation', adult: 'Biphasic 120–200 J (device-specific), then same or higher', peds: '2 J/kg (2–4 J/kg is reasonable), then 4 J/kg, then ≥ 4 J/kg (max 10 J/kg or adult dose)' },
    ],
    escalate: [
      { when: 'ROSC with STEMI', to: 'Emergency angiography' },
      { when: 'Refractory VF in a selected patient', to: 'ECPR center if available' },
      { when: 'Not following commands after ROSC', to: 'ICU with temperature control' },
    ],
    traps: [
      { trap: 'Long pauses for pulse checks, intubation or drugs', fix: 'Every pause drops coronary perfusion to near zero; keep under 10 s.' },
      { trap: 'Epinephrine before the first shock in VF', fix: 'Shock first. Epinephrine after initial defibrillation fails.' },
      { trap: 'Hyperventilating once intubated', fix: 'One breath every 6 s; overventilation lowers venous return.' },
      { trap: 'Missing the cause in PEA', fix: 'Ultrasound during the pulse check for tamponade, PTX, RV strain; think potassium and toxins.' },
    ],
    kids: [
      'Most pediatric arrests start with respiratory failure: ventilation matters early.',
      'Nonshockable rhythm: first epinephrine within 3 minutes is linked with the best outcomes.',
      'With arterial monitoring, diastolic BP ≥ 25 mmHg (infant) or ≥ 30 mmHg (child) is a reasonable CPR quality target.',
      'After ROSC keep systolic and mean BP above the 10th percentile for age.',
    ],
    visuals: ['acls'],
    sources: ['aha2025', 'aclsalg2025', 'palsalg2025'],
  },
];

export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m]));
