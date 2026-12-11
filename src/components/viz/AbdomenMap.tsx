import { useState } from 'react';
import { Callout, Chip, Toggle } from '@/components/ui';
import { cn } from '@/lib/utils';

type Region = 'RUQ' | 'EPI' | 'LUQ' | 'RF' | 'UMB' | 'LF' | 'RLQ' | 'SP' | 'LLQ' | 'DIFF';

const map: Record<Region, { name: string; dx: string[]; test: string }> = {
  RUQ: { name: 'Right upper quadrant', dx: ['Cholecystitis, cholangitis', 'Hepatitis, liver abscess', 'Right lower-lobe pneumonia'], test: 'Ultrasound first; LFTs, lipase.' },
  EPI: { name: 'Epigastric', dx: ['Inferior MI (ECG!)', 'Pancreatitis', 'Perforated ulcer', 'Aortic dissection or AAA'], test: 'ECG within 10 min, lipase, upright CXR or CT for free air.' },
  LUQ: { name: 'Left upper quadrant', dx: ['Splenic injury or infarct', 'Pancreatitis', 'Gastritis'], test: 'CT; FAST if trauma.' },
  RF: { name: 'Right flank', dx: ['Renal colic', 'Pyelonephritis', 'AAA mimicking colic in older patients'], test: 'Urinalysis; POCUS for hydronephrosis and aorta; CT if first episode over 60.' },
  UMB: { name: 'Periumbilical', dx: ['Early appendicitis', 'Mesenteric ischemia (pain out of proportion)', 'Small bowel obstruction', 'AAA'], test: 'CT angiography if ischemia is possible; lactate is normal early.' },
  LF: { name: 'Left flank', dx: ['Renal colic', 'Pyelonephritis', 'AAA (left-sided pain plus hypotension)'], test: 'POCUS aorta in anyone over 50 before calling it colic.' },
  RLQ: { name: 'Right lower quadrant', dx: ['Appendicitis', 'Ectopic pregnancy, ovarian torsion', 'Inguinal hernia, testicular torsion'], test: 'Pregnancy test; ultrasound first in children and pregnancy, CT in other adults.' },
  SP: { name: 'Suprapubic', dx: ['Urinary retention, cystitis', 'Ectopic, PID', 'Testicular torsion (referred)'], test: 'Bladder scan, urinalysis, pregnancy test, genital exam.' },
  LLQ: { name: 'Left lower quadrant', dx: ['Diverticulitis', 'Ectopic pregnancy, ovarian torsion', 'Inguinal hernia, testicular torsion'], test: 'CT if fever or older; pregnancy test.' },
  DIFF: { name: 'Diffuse', dx: ['Perforation, peritonitis', 'Mesenteric ischemia', 'Bowel obstruction, volvulus', 'DKA, sickle crisis, adrenal crisis'], test: 'Glucose, ketones, lactate, CT.' },
};
const grid: Region[][] = [['RUQ', 'EPI', 'LUQ'], ['RF', 'UMB', 'LF'], ['RLQ', 'SP', 'LLQ']];

export default function AbdomenMap() {
  const [r, setR] = useState<Region>('RLQ');
  const [unstable, setUnstable] = useState(false);
  const [preg, setPreg] = useState(true);
  const [old, setOld] = useState(false);
  const [child, setChild] = useState(false);

  const first: string[] = [];
  if (unstable) first.push('Unstable: two large IVs, bedside ultrasound for free fluid, AAA and pregnancy, call surgery now. Do not send an unstable patient to CT.');
  if (preg && ['RLQ', 'LLQ', 'SP', 'DIFF', 'UMB'].includes(r)) first.push('Pregnancy test before anything else. Positive test plus pain or bleeding = ectopic until an intrauterine pregnancy is seen.');
  if (old) first.push('Over 60: AAA, mesenteric ischemia and MI hide as "gastritis" or "renal colic". Lower your threshold for CT angiography; exam and WBC are unreliable.');
  if (child && ['RLQ', 'UMB'].includes(r)) first.push('Child: ultrasound first (no radiation); use a validated score (pediatric appendicitis risk calculator). Check the testes in every boy with lower abdominal pain.');
  if (child && r === 'DIFF') first.push('Child with bilious vomiting = malrotation with volvulus until proven otherwise: surgical emergency. Intussusception: episodic pain, lethargy.');

  const info = map[r];

  return (
    <div className="grid gap-4 md:grid-cols-[260px_1fr]">
      <div className="space-y-2">
        <svg viewBox="0 0 150 170" className="mx-auto w-full max-w-[240px]" role="img" aria-label="Abdominal regions">
          <path d="M25 10 C10 60 10 120 40 160 L110 160 C140 120 140 60 125 10 Z" fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.3} />
          {grid.map((row, yi) => row.map((id, xi) => (
            <g key={id} onClick={() => setR(id)} className="cursor-pointer">
              <rect x={28 + xi * 32} y={20 + yi * 42} width={30} height={40} rx={5} fill={id === r ? '#ef4444' : '#94a3b8'} fillOpacity={id === r ? 0.75 : 0.2} className="transition-all hover:fill-opacity-50" />
              <text x={43 + xi * 32} y={44 + yi * 42} fontSize={7} textAnchor="middle" fill="currentColor">{id}</text>
            </g>
          )))}
          <text x={8} y={90} fontSize={6} fill="currentColor" opacity={0.5}>R</text>
          <text x={138} y={90} fontSize={6} fill="currentColor" opacity={0.5}>L</text>
        </svg>
        <button onClick={() => setR('DIFF')} className={cn('chip w-full justify-center border', r === 'DIFF' && 'bg-foreground text-background')}>Diffuse pain</button>
      </div>
      <div className="space-y-3">
        <div className="grid gap-1.5 sm:grid-cols-2">
          <Toggle checked={unstable} onChange={setUnstable} label="Hypotensive or peritonitic" />
          <Toggle checked={preg} onChange={setPreg} label="Could be pregnant" />
          <Toggle checked={old} onChange={setOld} label="Age over 60" />
          <Toggle checked={child} onChange={setChild} label="Child" />
        </div>
        {first.map((f) => <Callout key={f} tone="red">{f}</Callout>)}
        <div className="rounded-lg border p-3">
          <div className="font-semibold">{info.name}: can't-miss first</div>
          <ol className="mt-1 list-decimal pl-5 text-sm">{info.dx.map((d) => <li key={d}>{d}</li>)}</ol>
          <div className="mt-2 text-sm"><Chip tone="blue">Test</Chip> {info.test}</div>
        </div>
        <p className="text-xs text-muted-foreground">Give opioid analgesia early: it does not mask surgical diagnoses (Cochrane). Re-examine; pain migrates.</p>
      </div>
    </div>
  );
}
