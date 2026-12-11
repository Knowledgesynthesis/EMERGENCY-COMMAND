import { useState } from 'react';
import { Callout, Chip, Slider, Stat, Toggle } from '@/components/ui';
import { Monitor } from './Monitor';
import { round } from '@/lib/utils';

export default function HemorrhageSim() {
  const [loss, setLoss] = useState(20);
  const [kg, setKg] = useState(80);
  const [beta, setBeta] = useState(false);
  const [old, setOld] = useState(false);
  const [child, setChild] = useState(false);
  const [tbi, setTbi] = useState(false);

  const ebv = child ? 80 * kg : 70 * kg; // mL
  const lostMl = round((loss / 100) * ebv, -1);
  const cls = loss < 15 ? 1 : loss <= 30 ? 2 : loss <= 40 ? 3 : 4;

  // Teaching curve; children and beta-blocked patients hide tachycardia, young patients hold BP until late.
  let hr = 75 + Math.max(0, loss - 10) * 2.4;
  if (beta) hr = 70 + Math.max(0, loss - 10) * 0.6;
  if (child) hr = 110 + Math.max(0, loss - 10) * 2.6;
  let sbp = loss <= 30 ? 120 - Math.max(0, loss - 15) * 0.6 : 111 - (loss - 30) * 2.6;
  if (child) sbp = loss <= 35 ? 105 - Math.max(0, loss - 20) * 0.3 : 100 - (loss - 35) * 3;
  if (old) sbp -= Math.max(0, loss - 10) * 0.6;
  hr = round(Math.min(hr, 175));
  sbp = round(Math.max(sbp, 40));
  const dbp = round(loss < 15 ? 80 : Math.max(25, 80 + (loss > 15 ? 6 : 0) - Math.max(0, loss - 25) * 1.6));
  const pp = sbp - dbp;
  const rr = round(14 + Math.max(0, loss - 15) * 0.5);
  const si = round(hr / sbp, 2);
  const bd = round(loss < 15 ? 1 : loss <= 30 ? 2 + (loss - 15) * 0.25 : 6 + (loss - 30) * 0.4, 0);
  const mental = cls === 1 ? 'Slightly anxious' : cls === 2 ? 'Anxious' : cls === 3 ? 'Confused' : 'Lethargic';
  const gcs = cls === 4 ? 10 : cls === 3 ? 14 : 15;
  const mapTarget = tbi ? 'TBI: keep SBP ≥ 110 (age 15–49 or > 70) or ≥ 100 (age 50–69); avoid any hypotension.' : 'No TBI: permissive hypotension, SBP ~80–90 (palpable radial pulse) until bleeding is controlled.';

  const actions = [
    'Control external bleeding first: direct pressure, packing, tourniquet (xABCDE).',
    cls >= 2 ? 'Blood early. Stop crystalloid after ≤ 1 L; it dilutes clotting factors.' : 'Monitor; crystalloid not needed for class I.',
    cls >= 3 || si >= 1 ? 'Activate massive transfusion: plasma:platelets:RBC near 1:1:1, or whole blood. Calcium for ionized Ca < 1.1 mmol/L.' : null,
    cls >= 2 ? `TXA within 3 h of injury: ${child ? `${Math.round(Math.min(15 * kg, 1000))} mg over 10 min, then 2 mg/kg/h for 8 h` : '1 g over 10 min, then 1 g over 8 h'}. After 3 h it may harm.` : null,
    cls >= 3 ? 'Find the source: chest, abdomen (FAST), pelvis, long bones, floor. Pelvic binder at the greater trochanters.' : null,
    'Prevent the lethal diamond: hypothermia, acidosis, coagulopathy, hypocalcemia.',
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-3">
          <Slider label="Blood lost" value={loss} min={0} max={50} unit="%" onChange={setLoss} format={(v) => `${v}% (${lostMl} mL)`} />
          <Slider label="Weight" value={kg} min={5} max={120} unit="kg" onChange={setKg} />
          <div className="grid grid-cols-2 gap-1.5">
            <Toggle checked={beta} onChange={setBeta} label="On a beta-blocker" />
            <Toggle checked={old} onChange={setOld} label="Older adult" />
            <Toggle checked={child} onChange={(v) => { setChild(v); if (v && kg > 50) setKg(20); }} label="Child" />
            <Toggle checked={tbi} onChange={setTbi} label="Head injury" />
          </div>
        </div>
        <div className="space-y-2">
          <Monitor v={{ hr, sbp, dbp, rr, spo2: cls === 4 ? 91 : 97, gcs, rhythm: hr > 110 ? 'tachy' : 'sinus' }} />
          <div className="flex flex-wrap gap-2">
            <Chip tone={cls >= 3 ? 'red' : cls === 2 ? 'amber' : 'green'}>ATLS class {['I', 'II', 'III', 'IV'][cls - 1]}</Chip>
            <Chip tone={si >= 1 ? 'red' : si >= 0.9 ? 'amber' : 'green'}>Shock index {si}</Chip>
            <Chip tone="gray">{mental}</Chip>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat label="Pulse pressure" value={pp} unit="mmHg" tone={pp < 30 ? 'red' : undefined} />
        <Stat label="Base deficit" value={`−${bd}`} unit="mEq/L" tone={bd > 6 ? 'red' : bd > 2 ? 'amber' : undefined} />
        <Stat label="Blood volume" value={round(ebv / 1000, 1)} unit="L" />
        <Stat label="Urine" value={cls === 1 ? '> 30' : cls === 2 ? '20–30' : cls === 3 ? '5–15' : '~0'} unit="mL/h" />
      </div>
      {(beta || child) && loss >= 15 && loss <= 35 && (
        <Callout tone="amber">{child ? 'Children compensate with tachycardia and vasoconstriction; their BP falls only after ~30–35% loss, then crashes.' : 'Beta-blockade blunts tachycardia: a "normal" HR does not exclude class III bleeding.'} Trust the base deficit, lactate and capillary refill.</Callout>
      )}
      <Callout tone="violet" title="Pressure target">{mapTarget}</Callout>
      <div className="rounded-lg border p-3">
        <div className="mb-1 font-semibold">Do now</div>
        <ol className="list-decimal space-y-0.5 pl-5 text-sm">{actions.map((a) => <li key={a}>{a}</li>)}</ol>
      </div>
      <p className="text-xs text-muted-foreground">Illustrative values; real patients rarely match the ATLS classes cleanly. Base deficit and the trend matter more than any single number.</p>
    </div>
  );
}
