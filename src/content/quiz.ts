export interface Question {
  id: string;
  module: string;
  stem: string;
  options: string[];
  answer: number;
  why: string;
}

const q = (module: string, n: number, stem: string, options: string[], answer: number, why: string): Question => ({
  id: `${module}-${n}`,
  module,
  stem,
  options,
  answer,
  why,
});

export const questions: Question[] = [
  // ACS
  q('acs', 1, 'A 58-year-old has 30 min of chest pressure. ECG at 8 min shows 1.5 mm ST depression in V1–V3 with upright T waves. Next step?', ['Repeat troponin in 2 h', 'Record V7–V9', 'Give IV metoprolol', 'CT pulmonary angiogram'], 1, 'ST depression maximal in V1–V3 is the mirror image of a posterior STEMI. Posterior leads V7–V9 show the elevation (≥ 0.5 mm) and make it a cath-lab activation.'),
  q('acs', 2, 'Inferior STEMI, BP 84/50 after one nitroglycerin tablet, clear lungs. Best immediate treatment?', ['Second nitroglycerin', 'Furosemide 40 mg IV', 'Crystalloid bolus', 'Morphine 4 mg IV'], 2, 'RV infarction makes the patient preload-dependent. Nitrates and diuretics drop BP further; give fluid and check V4R.'),
  q('acs', 3, 'Rural hospital, STEMI, nearest PCI center is a 150-min transfer. Plan?', ['Transfer for primary PCI', 'Fibrinolysis within 30 min, then transfer', 'Wait for troponin', 'Heparin only and admit'], 1, 'When first medical contact to device will exceed 120 min, give fibrinolysis within 30 min of arrival and transfer for angiography.'),
  q('acs', 4, 'Which patient should NOT receive oxygen?', ['SpO₂ 86%', 'SpO₂ 95% with chest pain', 'Cardiogenic shock', 'Pulmonary edema with SpO₂ 88%'], 1, 'Routine oxygen does not help normoxic patients with ACS. Give it only for SpO₂ < 90%.'),
  q('acs', 5, 'Sudden tearing chest pain to the back, BP 170/90 right arm and 120/70 left. Which drug is most dangerous to give now?', ['Esmolol', 'Fentanyl', 'Ticagrelor and heparin', 'Ondansetron'], 2, 'This is aortic dissection until proven otherwise. Antiplatelets and anticoagulation can be fatal; image the aorta first.'),

  // Stroke
  q('stroke', 1, 'Woke at 06:00 with aphasia and right weakness; last seen normal at 23:00. NIHSS 14. What can still qualify her for thrombolysis?', ['Nothing, she is outside 4.5 h', 'MRI DWI-FLAIR mismatch or perfusion mismatch', 'A normal CT alone', 'BP under 220/120'], 1, 'Unknown-onset stroke can be treated within the extended window when advanced imaging shows salvageable tissue (DWI-FLAIR or perfusion mismatch).'),
  q('stroke', 2, 'Tenecteplase dose for a 90 kg adult with acute ischemic stroke?', ['22.5 mg', '25 mg', '36 mg', '81 mg'], 0, 'Tenecteplase 0.25 mg/kg, max 25 mg: 90 × 0.25 = 22.5 mg. The cardiac 0.4–0.5 mg/kg doses are not used for stroke.'),
  q('stroke', 3, 'BP 198/112 in a lysis candidate. What do you do?', ['Treat to < 185/110, then lyse', 'Lyse now', 'Lower to < 140 systolic first', 'Exclude from lysis'], 0, 'BP must be < 185/110 before and < 180/105 for 24 h after thrombolysis. Lower it with labetalol or nicardipine, then treat.'),
  q('stroke', 4, 'Isolated right-hand numbness, NIHSS 1, 2 h from onset, not disabling. Best treatment?', ['Tenecteplase', 'Aspirin + clopidogrel', 'Heparin infusion', 'Thrombectomy'], 1, 'Thrombolysis showed no benefit for non-disabling minor deficits. Dual antiplatelet therapy is preferred (NIHSS ≤ 5, start within 72 h).'),
  q('stroke', 5, 'Vertigo, diplopia, dysarthria and drowsiness. CT normal. Next step?', ['Discharge with meclizine', 'CT angiography now', 'MRI next week', 'Epley maneuver'], 1, 'Posterior signs with reduced consciousness suggest basilar occlusion. CT is often normal early; CTA finds it, and EVT is indicated up to 24 h.'),

  // Sepsis
  q('sepsis', 1, 'Which screening approach do current guidelines recommend over qSOFA alone?', ['Procalcitonin', 'NEWS2, MEWS or SIRS', 'Lactate alone', 'CRP'], 1, 'SSC recommends NEWS/NEWS2, MEWS or SIRS rather than qSOFA alone because qSOFA misses many patients.'),
  q('sepsis', 2, 'A 78-year-old in septic shock. Initial MAP target?', ['55', '60–65', '75–80', '85'], 1, 'SSC 2026: ~65 mmHg for most adults; 60–65 is suggested for people 65 and older.'),
  q('sepsis', 3, 'After 2 L of balanced crystalloid MAP is 58 and the passive leg raise no longer raises stroke volume. Next?', ['Another 2 L', 'Norepinephrine, peripherally if needed', 'Albumin 5% 1 L', 'Dobutamine'], 1, 'The patient is not fluid-responsive. Start norepinephrine; it can run through a good peripheral IV while central access is placed.'),
  q('sepsis', 4, 'Febrile, HR 118, lactate 1.4, BP normal, no clear source. Antibiotic timing?', ['Within 1 h regardless', 'Rapid workup; give within 3 h if infection still likely', 'Wait for procalcitonin', 'Only after cultures result'], 1, 'Possible sepsis without shock: a time-limited workup is allowed, with antibiotics within 3 h if concern persists. Shock or probable sepsis: within 1 h.'),
  q('sepsis', 5, 'A 4-year-old with fever, HR 170, capillary refill 4 s, BP normal. What does the normal BP mean?', ['Shock is excluded', 'Compensated shock: BP falls late in children', 'Only dehydration', 'Phoenix score is 0'], 1, 'Children maintain BP until late. Tachycardia and poor perfusion signal shock; give 10–20 mL/kg and reassess.'),

  // Anaphylaxis
  q('anaphylaxis', 1, 'A 20 kg child with lip swelling and wheeze after peanut. Epinephrine IM dose?', ['0.1 mg', '0.2 mg', '0.3 mg', '0.5 mg'], 1, '0.01 mg/kg × 20 kg = 0.2 mg IM (0.2 mL of 1 mg/mL) in the thigh. Child max 0.3 mg.'),
  q('anaphylaxis', 2, 'Which statement about corticosteroids in anaphylaxis is correct?', ['They prevent biphasic reactions', 'They are first-line', 'They do not treat acute symptoms and evidence they prevent biphasic reactions is lacking', 'They replace a second epinephrine dose'], 2, 'Steroids act too slowly for acute symptoms, and studies do not show they prevent biphasic reactions.'),
  q('anaphylaxis', 3, 'Hypotension after a wasp sting, no rash. Is this anaphylaxis?', ['No, skin signs are required', 'Yes, hypotension after a likely allergen is enough', 'Only if tryptase is high', 'Only with wheeze'], 1, 'WAO criterion 2: hypotension, bronchospasm or laryngeal involvement after exposure to a known or highly probable allergen, even without skin findings.'),
  q('anaphylaxis', 4, 'After two IM doses BP is 72/40. Best next step?', ['Third antihistamine dose', 'Epinephrine IV infusion with fluid bolus', '1 mg IV push of 1 mg/mL epinephrine', 'Methylprednisolone 125 mg'], 1, 'Refractory anaphylaxis: titrated IV epinephrine infusion in a monitored setting plus fluid. Undiluted IV push risks arrhythmia.'),
  q('anaphylaxis', 5, 'Auto-injector strength for a 27 kg child?', ['0.1 mg', '0.15 mg', '0.3 mg', '0.5 mg'], 2, 'Expert consensus favors switching to 0.3 mg at about 25 kg to avoid underdosing.'),

  // Seizure
  q('seizure', 1, 'Adult seizing for 6 min, no IV access. Best first drug?', ['Diazepam 5 mg PR', 'Midazolam 10 mg IM', 'Levetiracetam 1 g PO', 'Wait for IV'], 1, 'IM midazolam 10 mg (> 40 kg) is as effective as IV lorazepam and faster to give (RAMPART).'),
  q('seizure', 2, 'Seizure continues after two adequate benzodiazepine doses. Choice of second-line drug?', ['Third benzodiazepine', 'Levetiracetam, fosphenytoin or valproate', 'Phenobarbital only', 'Propofol infusion first'], 1, 'ESETT found the three equally effective (~50% stop). Choose by patient factors.'),
  q('seizure', 3, 'Levetiracetam dose for a 100 kg adult?', ['1,000 mg', '3,000 mg', '4,500 mg', '6,000 mg'], 2, '60 mg/kg = 6,000 mg, but the maximum is 4,500 mg.'),
  q('seizure', 4, 'Woman 1 week postpartum with generalized seizure and BP 172/108. Drug of choice?', ['Lorazepam only', 'Magnesium sulfate', 'Phenytoin', 'Valproate'], 1, 'Eclampsia can occur up to 6 weeks postpartum. Magnesium 4–6 g IV then infusion is the treatment.'),
  q('seizure', 5, 'Convulsions stopped 30 min ago but he is still unresponsive. Next?', ['Observe, postictal', 'EEG for nonconvulsive status', 'More lorazepam', 'Discharge when awake'], 1, 'Failure to wake suggests nonconvulsive status epilepticus, which only EEG shows.'),

  // Abdomen
  q('abdomen', 1, 'A 72-year-old with flank pain, syncope, BP 78/40. Bedside ultrasound shows a 7 cm aorta. Next?', ['CT angiogram', 'Vascular surgery / OR now', '2 L saline then CT', 'Treat as renal colic'], 1, 'Unstable with known aneurysm: straight to the OR. Use permissive hypotension; do not send to CT.'),
  q('abdomen', 2, 'Does opioid analgesia before surgical review harm diagnosis?', ['Yes, it masks peritonitis', 'No, it does not reduce diagnostic accuracy', 'Only in children', 'Only morphine does'], 1, 'Randomized trials (Cochrane) show analgesia does not reduce diagnostic accuracy and should not be delayed.'),
  q('abdomen', 3, 'A 70-year-old in atrial fibrillation with severe pain and a soft abdomen. Lactate 1.6. Next?', ['Reassure, normal lactate', 'CT angiography', 'Abdominal X-ray', 'Ultrasound gallbladder'], 1, 'Pain out of proportion suggests mesenteric ischemia. Early lactate can be normal; CTA is the test.'),
  q('abdomen', 4, 'A 2-week-old has bilious vomiting and is well-appearing. Next?', ['Feed thickener', 'Urgent upper GI contrast study and surgery consult', 'Outpatient follow-up', 'Abdominal ultrasound for pyloric stenosis'], 1, 'Bilious vomiting in a neonate is malrotation with volvulus until proven otherwise. Hours matter to save the bowel.'),
  q('abdomen', 5, 'Right lower quadrant pain, positive pregnancy test, no intrauterine pregnancy on ultrasound, free fluid, BP 86/50. Next?', ['Repeat hCG in 48 h', 'Methotrexate', 'Gynecology to OR', 'CT abdomen'], 2, 'Ruptured ectopic with instability is a surgical emergency.'),

  // Trauma
  q('trauma', 1, 'Motorcycle crash, arterial bleeding from the thigh, gurgling airway. First action?', ['Jaw thrust', 'Tourniquet', 'Two IVs', 'C-collar'], 1, 'xABCDE: control exsanguinating external hemorrhage first. Then the airway.'),
  q('trauma', 2, 'Injury 4 h ago, now in hemorrhagic shock. TXA?', ['1 g now', '2 g now', 'Not indicated, beyond 3 h', 'Half dose'], 2, 'CRASH-2: benefit only within 3 h; after 3 h it increased bleeding deaths.'),
  q('trauma', 3, 'HR 128, BP 110/86, anxious, cool. Interpretation?', ['Normal BP, not shock', 'Compensated hemorrhagic shock (~15–30% loss)', 'Pain only', 'Neurogenic shock'], 1, 'Tachycardia and a narrow pulse pressure come before hypotension. Shock index 1.16 predicts transfusion need.'),
  q('trauma', 4, 'Severe TBI in a 30-year-old. Minimum SBP target?', ['≥ 80', '≥ 90', '≥ 110', '≥ 140'], 2, 'BTF: SBP ≥ 110 for ages 15–49 and ≥ 70; ≥ 100 for 50–69. Hypotension doubles mortality in TBI; no permissive hypotension.'),
  q('trauma', 5, 'Initial fluid for a bleeding trauma patient when blood is in the fridge?', ['2 L saline', 'Balanced blood products or whole blood', 'Albumin', 'Hypertonic saline'], 1, 'ATLS 11 minimizes crystalloid. Blood (1:1:1 or low-titer O whole blood) is the resuscitation fluid.'),

  // Arrest
  q('arrest', 1, 'VF arrest. When is the first epinephrine dose given?', ['Before the first shock', 'After initial defibrillation attempts fail (after 2nd shock)', 'Only after amiodarone', 'Never in VF'], 1, 'In shockable rhythms epinephrine follows failed initial shocks. In nonshockable rhythms it is given as soon as possible.'),
  q('arrest', 2, 'After ROSC, which oxygen saturation target is recommended?', ['100%', '90–98%', '85–90%', '> 99%'], 1, 'AHA 2025: SpO₂ 90–98%, avoiding hypoxemia and hyperoxemia.'),
  q('arrest', 3, 'Compression rate and depth for an adult?', ['80–100/min, 3–4 cm', '100–120/min, at least 5 cm', '120–140/min, 6–7 cm', '60/min, 5 cm'], 1, '100–120/min, at least 5 cm (not more than 6 cm), full recoil.'),
  q('arrest', 4, 'Epinephrine dose for a 15 kg child in asystole?', ['0.15 mg', '1 mg', '0.015 mg', '1.5 mg'], 0, '0.01 mg/kg × 15 = 0.15 mg (1.5 mL of 0.1 mg/mL). Give it within 3 min for nonshockable rhythms.'),
  q('arrest', 5, 'PEA arrest; ultrasound at the pulse check shows a large pericardial effusion with RV collapse. Next?', ['More epinephrine', 'Pericardiocentesis', 'Amiodarone', 'Defibrillate'], 1, 'Tamponade is a reversible T. Drain it.'),
];

export const questionsByModule = (id: string) => questions.filter((x) => x.module === id);
