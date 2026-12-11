import { useState, type ReactNode } from 'react';
import { Callout, Segmented } from '@/components/ui';

type Tri = 'low' | 'normal' | 'high';
type Skin = 'warm' | 'cold';
type Echo = 'hyper' | 'poor' | 'rv' | 'effusion' | 'normal';
type Lung = 'clear' | 'blines' | 'sliding';

const types = {
  distributive: { name: 'Distributive', color: '#f59e0b', x: 75, y: 75, examples: 'Sepsis, anaphylaxis, neurogenic, adrenal crisis', fix: 'Source control, antibiotics, measured fluid, early norepinephrine; epinephrine IM for anaphylaxis.' },
  hypovolemic: { name: 'Hypovolemic', color: '#3b82f6', x: 25, y: 75, examples: 'Hemorrhage, GI loss, burns, DKA', fix: 'Stop the bleeding; blood products 1:1:1 rather than crystalloid for hemorrhage; crystalloid for non-hemorrhagic losses.' },
  cardiogenic: { name: 'Cardiogenic', color: '#ef4444', x: 25, y: 25, examples: 'MI, myocarditis, arrhythmia, valve failure', fix: 'Fix the rhythm, cath lab for ACS, inotrope or mechanical support; avoid big fluid boluses.' },
  obstructive: { name: 'Obstructive', color: '#8b5cf6', x: 50, y: 18, examples: 'Tension pneumothorax, tamponade, massive PE', fix: 'Decompress, drain or lyse. This is the shock you fix with a needle, a drain or a lytic, not a pressor.' },
} as const;
type Key = keyof typeof types;

export default function ShockQuadrant() {
  const [jvp, setJvp] = useState<Tri>('low');
  const [skin, setSkin] = useState<Skin>('warm');
  const [echo, setEcho] = useState<Echo>('hyper');
  const [lung, setLung] = useState<Lung>('clear');

  let key: Key;
  if (echo === 'rv' || echo === 'effusion' || lung === 'sliding') key = 'obstructive';
  else if (echo === 'poor' || (jvp === 'high' && skin === 'cold')) key = 'cardiogenic';
  else if (skin === 'warm' && jvp !== 'high') key = 'distributive';
  else key = 'hypovolemic';

  const t = types[key];
  const clues: string[] = [];
  if (echo === 'rv') clues.push('Dilated RV with a small LV: massive PE until proven otherwise.');
  if (echo === 'effusion') clues.push('Effusion with RA/RV diastolic collapse: tamponade.');
  if (lung === 'sliding') clues.push('Absent lung sliding with hypotension: tension pneumothorax, decompress clinically, do not wait for imaging.');
  if (lung === 'blines' && key !== 'cardiogenic') clues.push('Diffuse B-lines: stop fluids; consider a cardiac cause or ARDS.');
  if (skin === 'warm' && jvp === 'low' && echo === 'hyper') clues.push('Warm, flat veins, hyperdynamic heart: classic early distributive shock.');
  if (skin === 'cold' && jvp === 'low') clues.push('Cold and flat: volume or blood loss. Look for the bleeding.');

  return (
    <div className="grid gap-4 md:grid-cols-[280px_1fr]">
      <svg viewBox="0 0 100 100" className="mx-auto w-full max-w-[280px]" role="img" aria-label="Shock quadrant">
        <rect x={0} y={0} width={100} height={100} rx={4} fill="hsl(var(--muted))" />
        <line x1={50} y1={4} x2={50} y2={96} stroke="currentColor" strokeOpacity={0.2} />
        <line x1={4} y1={50} x2={96} y2={50} stroke="currentColor" strokeOpacity={0.2} />
        <text x={3} y={8} fontSize={4} fill="currentColor" opacity={0.6}>high filling pressure</text>
        <text x={3} y={98} fontSize={4} fill="currentColor" opacity={0.6}>low filling</text>
        <text x={70} y={98} fontSize={4} fill="currentColor" opacity={0.6}>high output →</text>
        {(Object.keys(types) as Key[]).map((k) => (
          <g key={k} opacity={k === key ? 1 : 0.35}>
            <circle cx={types[k].x} cy={types[k].y} r={k === key ? 9 : 6} fill={types[k].color} className="transition-all" />
            <text x={types[k].x} y={types[k].y + (k === key ? 15 : 12)} fontSize={4.5} textAnchor="middle" fill="currentColor">{types[k].name}</text>
          </g>
        ))}
      </svg>
      <div className="space-y-3">
        <Row label="Neck veins / IVC">
          <Segmented size="sm" value={jvp} onChange={setJvp} options={[{ value: 'low', label: 'Flat / collapsing' }, { value: 'normal', label: 'Normal' }, { value: 'high', label: 'Distended / plethoric' }]} />
        </Row>
        <Row label="Skin">
          <Segmented size="sm" value={skin} onChange={setSkin} options={[{ value: 'warm', label: 'Warm, flushed' }, { value: 'cold', label: 'Cold, mottled' }]} />
        </Row>
        <Row label="Cardiac ultrasound">
          <Segmented size="sm" value={echo} onChange={setEcho} options={[{ value: 'hyper', label: 'Hyperdynamic' }, { value: 'normal', label: 'Normal' }, { value: 'poor', label: 'Poor LV squeeze' }, { value: 'rv', label: 'Big RV' }, { value: 'effusion', label: 'Effusion' }]} />
        </Row>
        <Row label="Lung ultrasound">
          <Segmented size="sm" value={lung} onChange={setLung} options={[{ value: 'clear', label: 'A-lines' }, { value: 'blines', label: 'B-lines' }, { value: 'sliding', label: 'No sliding' }]} />
        </Row>
        <Callout tone="violet" title={`${t.name} shock`}>
          <div>{t.fix}</div>
          <div className="mt-1 text-xs text-muted-foreground">Causes: {t.examples}</div>
        </Callout>
        {clues.map((c) => <Callout key={c} tone="amber">{c}</Callout>)}
        <p className="text-xs text-muted-foreground">Mixed shock is common: sepsis with septic cardiomyopathy, or a bleeding patient on beta-blockers. Re-scan after each intervention.</p>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>
      {children}
    </div>
  );
}
