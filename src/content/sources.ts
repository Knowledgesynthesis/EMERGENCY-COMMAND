export interface Source {
  id: string;
  short: string;
  full: string;
  url?: string;
}

export const sources: Source[] = [
  {
    id: 'acs2025',
    short: 'ACC/AHA ACS 2025',
    full: 'Rao SV, et al. 2025 ACC/AHA/ACEP/NAEMSP/SCAI Guideline for the Management of Patients With Acute Coronary Syndromes. Circulation / J Am Coll Cardiol. 2025.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40013746/',
  },
  {
    id: 'udmi4',
    short: '4th Universal Definition of MI',
    full: 'Thygesen K, et al. Fourth Universal Definition of Myocardial Infarction (2018). Circulation. 2018;138:e618–e651.',
  },
  {
    id: 'ais2026',
    short: 'AHA/ASA AIS 2026',
    full: 'Prabhakaran S, et al. 2026 Guideline for the Early Management of Patients With Acute Ischemic Stroke. Stroke. 2026.',
    url: 'https://doi.org/10.1161/STR.0000000000000513',
  },
  {
    id: 'ssc2026',
    short: 'Surviving Sepsis 2026',
    full: 'Prescott HC, et al. Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2026. Crit Care Med / Intensive Care Med. 2026.',
    url: 'https://doi.org/10.1097/CCM.0000000000007089',
  },
  {
    id: 'phoenix',
    short: 'Phoenix pediatric sepsis criteria',
    full: 'Schlapbach LJ, et al. International Consensus Criteria for Pediatric Sepsis and Septic Shock. JAMA. 2024;331:665–674.',
  },
  {
    id: 'sscpeds',
    short: 'Surviving Sepsis pediatric 2020',
    full: 'Weiss SL, et al. Surviving Sepsis Campaign International Guidelines for the Management of Septic Shock and Sepsis-Associated Organ Dysfunction in Children. Pediatr Crit Care Med. 2020;21:e52–e106.',
  },
  {
    id: 'ana2023',
    short: 'Anaphylaxis practice parameter 2023',
    full: 'Golden DBK, et al. Anaphylaxis: A 2023 practice parameter update. Ann Allergy Asthma Immunol. 2024;132:124–176.',
    url: 'https://www.aaaai.org/Aaaai/media/Media-Library-PDFs/Allergist%20Resources/Statements%20and%20Practice%20Parameters/Anaphylaxis-in-Practice-2023.pdf',
  },
  {
    id: 'wao2020',
    short: 'WAO anaphylaxis guidance 2020',
    full: 'Cardona V, et al. World Allergy Organization Anaphylaxis Guidance 2020. World Allergy Organ J. 2020;13:100472.',
  },
  {
    id: 'aes2016',
    short: 'AES status epilepticus 2016',
    full: 'Glauser T, et al. Evidence-Based Guideline: Treatment of Convulsive Status Epilepticus in Children and Adults. Epilepsy Curr. 2016;16:48–61.',
  },
  {
    id: 'esett',
    short: 'ESETT trial',
    full: 'Kapur J, et al. Randomized Trial of Three Anticonvulsant Medications for Status Epilepticus. N Engl J Med. 2019;381:2103–2113.',
  },
  {
    id: 'pedsse',
    short: 'ABEM pediatric status epilepticus key advance',
    full: 'American Board of Emergency Medicine. Pediatric Status Epilepticus Management (children > 1 month). Key Advance, reconfirmed 2026.',
    url: 'https://abem.org/key-advances_pediatric-status-epilepticus_practice-advance',
  },
  {
    id: 'ilae2015',
    short: 'ILAE status epilepticus definition',
    full: 'Trinka E, et al. A definition and classification of status epilepticus. Epilepsia. 2015;56:1515–1523.',
  },
  {
    id: 'atls11',
    short: 'ATLS 11th edition',
    full: 'American College of Surgeons. Advanced Trauma Life Support, 11th edition (2025). Summary of changes.',
    url: 'https://journalfeed.org/article-a-day/2026/new-atls-update-what-you-need-to-know/',
  },
  {
    id: 'crash2',
    short: 'CRASH-2',
    full: 'CRASH-2 collaborators. Effects of tranexamic acid on death, vascular occlusive events, and blood transfusion in trauma patients with significant haemorrhage. Lancet. 2010;376:23–32.',
  },
  {
    id: 'btf4',
    short: 'Brain Trauma Foundation 4th ed.',
    full: 'Carney N, et al. Guidelines for the Management of Severe Traumatic Brain Injury, Fourth Edition. Neurosurgery. 2017;80:6–15.',
  },
  {
    id: 'aha2025',
    short: 'AHA CPR & ECC 2025',
    full: 'American Heart Association. 2025 Guidelines for Cardiopulmonary Resuscitation and Emergency Cardiovascular Care. Circulation. 2025.',
    url: 'https://cpr.heart.org/-/media/CPR-Files/2025-documents-for-cpr-heart-edits-posting/Resuscitation-Science/252500_Hghlghts_2025ECCGuidelines.pdf',
  },
  {
    id: 'aclsalg2025',
    short: 'AHA 2025 adult cardiac arrest algorithm',
    full: 'American Heart Association. Adult Cardiac Arrest Algorithm, 2025 (text version).',
    url: 'https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Accessible/Algorithm-ACLS-CA-LngDscrp-250725-Ed.pdf?sc_lang=en',
  },
  {
    id: 'palsalg2025',
    short: 'AHA 2025 pediatric cardiac arrest algorithm',
    full: 'American Heart Association. Pediatric Cardiac Arrest Algorithm, 2025; and Part 8: Pediatric Advanced Life Support, 2025 Guidelines.',
    url: 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/pediatric-advanced-life-support',
  },
  {
    id: 'neffy',
    short: 'neffy (epinephrine nasal spray) FDA label',
    full: 'ARS Pharmaceuticals. neffy (epinephrine nasal spray) prescribing information, 2025.',
    url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/214697s003lbl.pdf',
  },
  {
    id: 'childrensmn',
    short: "Children's Minnesota anaphylaxis guideline 2024",
    full: "Children's Minnesota. Anaphylaxis clinical guideline (rev. 07/2024): epinephrine infusion 0.05–0.1 mcg/kg/min, glucagon 20–30 mcg/kg (max 1 mg).",
    url: 'https://www.childrensmn.org/References/CDS/anaphylaxis-clinical-guideline.pdf',
  },
  {
    id: 'txapeds',
    short: 'Pediatric TXA dosing (RCT, 2026)',
    full: 'Efficacy and safety of tranexamic acid in pediatric patients with isolated traumatic brain injury: a randomized controlled trial. J Pharm Pharm Sci. 2026. 15 mg/kg (max 1 g) then 2 mg/kg/h for 8 h, the dose the RCPCH also uses.',
    url: 'https://doi.org/10.3389/jpps.2026.17760',
  },
  {
    id: 'analgesia',
    short: 'Cochrane: analgesia in acute abdominal pain',
    full: 'Manterola C, et al. Analgesia in patients with acute abdominal pain. Cochrane Database Syst Rev. 2011;(1):CD005660.',
  },
];

export const sourceById = Object.fromEntries(sources.map((s) => [s.id, s]));
