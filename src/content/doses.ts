export interface DoseRule {
  drug: string;
  use: string;
  module: string;
  perKg: number;
  unit: 'mg' | 'µg' | 'mg PE' | 'mL' | 'J' | 'g';
  max?: number;
  /** lower cap for children, when it differs from the adult maximum */
  childMax?: number;
  /** mg (or unit) per mL of a standard concentration, to show a volume */
  conc?: { perMl: number; label: string };
  note?: string;
}

export const doseRules: DoseRule[] = [
  { drug: 'Epinephrine IM', use: 'Anaphylaxis', module: 'anaphylaxis', perKg: 0.01, unit: 'mg', max: 0.5, childMax: 0.3, conc: { perMl: 1, label: '1 mg/mL' }, note: 'Max 0.3 mg in children, 0.5 mg in adults. Thigh.' },
  { drug: 'Epinephrine IV/IO', use: 'Cardiac arrest', module: 'arrest', perKg: 0.01, unit: 'mg', max: 1, conc: { perMl: 0.1, label: '0.1 mg/mL' }, note: 'Every 3–5 min.' },
  { drug: 'Amiodarone', use: 'Shock-refractory VF/pVT', module: 'arrest', perKg: 5, unit: 'mg', max: 300, note: 'Up to 3 doses; repeat doses max 150 mg.' },
  { drug: 'Defibrillation (1st)', use: 'VF/pVT', module: 'arrest', perKg: 2, unit: 'J', max: 200, note: '2–4 J/kg is reasonable first. Then 4 J/kg; max 10 J/kg or adult dose.' },
  { drug: 'Midazolam IM/IN', use: 'Status epilepticus', module: 'seizure', perKg: 0.2, unit: 'mg', max: 10, conc: { perMl: 5, label: '5 mg/mL' } },
  { drug: 'Lorazepam IV', use: 'Status epilepticus', module: 'seizure', perKg: 0.1, unit: 'mg', max: 4, conc: { perMl: 2, label: '2 mg/mL' } },
  { drug: 'Levetiracetam IV', use: 'Status epilepticus, 2nd line', module: 'seizure', perKg: 60, unit: 'mg', max: 4500 },
  { drug: 'Fosphenytoin IV', use: 'Status epilepticus, 2nd line', module: 'seizure', perKg: 20, unit: 'mg PE', max: 1500 },
  { drug: 'Valproate IV', use: 'Status epilepticus, 2nd line', module: 'seizure', perKg: 40, unit: 'mg', max: 3000 },
  { drug: 'Dextrose 10%', use: 'Hypoglycemia (child)', module: 'seizure', perKg: 5, unit: 'mL', note: '0.5 g/kg.' },
  { drug: 'Crystalloid bolus', use: 'Pediatric shock', module: 'sepsis', perKg: 20, unit: 'mL', max: 1000, note: '10–20 mL/kg, reassess after each.' },
  { drug: 'Crystalloid (adult sepsis)', use: 'Sepsis hypoperfusion, first 3 h', module: 'sepsis', perKg: 30, unit: 'mL', note: 'Minimum; ideal/adjusted weight if BMI > 30.' },
  { drug: 'Tranexamic acid', use: 'Trauma hemorrhage < 3 h', module: 'trauma', perKg: 15, unit: 'mg', max: 1000, note: 'Adults: 1 g bolus + 1 g over 8 h.' },
  { drug: 'Packed red cells', use: 'Pediatric hemorrhage', module: 'trauma', perKg: 10, unit: 'mL', note: '10–20 mL/kg aliquots, balanced with plasma/platelets.' },
  { drug: 'Tenecteplase', use: 'Acute ischemic stroke', module: 'stroke', perKg: 0.25, unit: 'mg', max: 25, conc: { perMl: 5, label: '5 mg/mL' } },
  { drug: 'Alteplase (stroke)', use: 'Acute ischemic stroke', module: 'stroke', perKg: 0.9, unit: 'mg', max: 90, note: '10% bolus, rest over 60 min.' },
  { drug: 'Glucagon', use: 'β-blocked refractory anaphylaxis (child)', module: 'anaphylaxis', perKg: 0.025, unit: 'mg', max: 1, note: '20–30 µg/kg; adults 1–5 mg.' },
];

export function computeDose(rule: DoseRule, kg: number, child = false) {
  const raw = rule.perKg * kg;
  const max = child && rule.childMax !== undefined ? rule.childMax : rule.max;
  const capped = max !== undefined && raw > max;
  const dose = capped ? max! : raw;
  const ml = rule.conc ? dose / rule.conc.perMl : undefined;
  return { dose, capped, ml };
}
