export interface Flag {
  id: string;
  cue: string;
  options: string[];
  answer: number;
  action: string;
}

export const flags: Flag[] = [
  { id: 'rf1', cue: 'Thunderclap headache, peak within 1 minute, during exercise', options: ['Migraine', 'Subarachnoid hemorrhage', 'Tension headache', 'Sinusitis'], answer: 1, action: 'Non-contrast CT within 6 h of onset is highly sensitive; if later or negative with high suspicion: CTA or LP.' },
  { id: 'rf2', cue: 'Chest pain radiating to the back, BP differs > 20 mmHg between arms', options: ['STEMI', 'Aortic dissection', 'Pericarditis', 'Esophageal spasm'], answer: 1, action: 'CT angiography of the aorta; hold antiplatelets and anticoagulants; HR < 60, SBP 100–120.' },
  { id: 'rf3', cue: 'Fever, neutrophils 0.3 × 10⁹/L after chemotherapy, looks well', options: ['Viral illness', 'Febrile neutropenia', 'Drug fever', 'Transfusion reaction'], answer: 1, action: 'Antipseudomonal β-lactam within 60 min, even if well-appearing.' },
  { id: 'rf4', cue: 'Pain out of proportion, soft abdomen, atrial fibrillation', options: ['Gastroenteritis', 'Mesenteric ischemia', 'Constipation', 'Renal colic'], answer: 1, action: 'CT angiography and vascular surgery; normal lactate does not exclude.' },
  { id: 'rf5', cue: 'Syncope during exertion in a 15-year-old', options: ['Vasovagal', 'Structural or arrhythmic cardiac cause', 'Dehydration', 'Hyperventilation'], answer: 1, action: 'ECG (QT, WPW, HCM, Brugada) and echo before return to sport.' },
  { id: 'rf6', cue: 'Back pain, new urinary retention, saddle numbness', options: ['Muscle strain', 'Cauda equina syndrome', 'Pyelonephritis', 'Prostatitis'], answer: 1, action: 'Emergency MRI and spinal surgery.' },
  { id: 'rf7', cue: 'Sudden painless monocular vision loss in a 70-year-old with jaw claudication', options: ['Migraine aura', 'Giant cell arteritis', 'Cataract', 'Dry eye'], answer: 1, action: 'ESR/CRP and start high-dose steroids the same day to protect the other eye.' },
  { id: 'rf8', cue: 'Bilious vomiting in a 10-day-old', options: ['Reflux', 'Malrotation with volvulus', 'Pyloric stenosis', 'Overfeeding'], answer: 1, action: 'Urgent upper GI contrast study and pediatric surgery.' },
  { id: 'rf9', cue: 'Sudden testicular pain and vomiting in a 13-year-old', options: ['Epididymitis', 'Testicular torsion', 'Hernia', 'Orchitis'], answer: 1, action: 'Urology now; surgery should not wait for ultrasound when suspicion is high (salvage falls after 6 h).' },
  { id: 'rf10', cue: 'Febrile infant 3 weeks old, well-appearing', options: ['Teething', 'Serious bacterial infection risk', 'Overdressing', 'Viral URI'], answer: 1, action: 'Full sepsis workup (blood, urine, CSF) and parenteral antibiotics for ≤ 21 days of age.' },
  { id: 'rf11', cue: 'Pleuritic chest pain, tachycardia, recent long-haul flight, on estrogen', options: ['Costochondritis', 'Pulmonary embolism', 'Pneumonia', 'Anxiety'], answer: 1, action: 'Pretest probability (Wells), D-dimer if low, CTPA if not.' },
  { id: 'rf12', cue: 'Headache, fever, neck stiffness, petechial rash', options: ['Viral meningitis', 'Meningococcal disease', 'Influenza', 'Drug rash'], answer: 1, action: 'Ceftriaxone immediately; do not wait for LP or CT.' },
  { id: 'rf13', cue: 'Cold, pale, pulseless leg with sudden pain', options: ['DVT', 'Acute limb ischemia', 'Cellulitis', 'Sciatica'], answer: 1, action: 'Heparin, vascular surgery; paralysis or sensory loss means < 6 h to save the limb.' },
  { id: 'rf14', cue: 'Diabetic with abdominal pain, vomiting, Kussmaul breathing, glucose 240 mg/dL on an SGLT2 inhibitor', options: ['Gastritis', 'Euglycemic DKA', 'Pancreatitis only', 'Hyperventilation'], answer: 1, action: 'Check ketones and pH; DKA can occur with near-normal glucose on SGLT2 inhibitors.' },
  { id: 'rf15', cue: 'Headache, confusion, several family members with the same symptoms in winter', options: ['Viral illness', 'Carbon monoxide poisoning', 'Food poisoning', 'Migraine'], answer: 1, action: 'Co-oximetry (pulse oximetry is falsely normal), 100% oxygen; consider hyperbaric.' },
  { id: 'rf16', cue: 'Infant with bruising on the ear and torso, story of rolling off the sofa', options: ['Accidental injury', 'Possible physical abuse', 'Coagulopathy only', 'Birthmark'], answer: 1, action: 'TEN-4-FACESp: skeletal survey, head imaging, labs, and child protection referral.' },
];
