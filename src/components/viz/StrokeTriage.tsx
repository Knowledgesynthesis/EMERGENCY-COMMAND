import { useState } from 'react';
import { Callout, Chip, Segmented, Slider, Toggle } from '@/components/ui';
import { cn } from '@/lib/utils';

type Vessel = 'none' | 'ica-m1' | 'm2' | 'mevo' | 'basilar';
type Verdict = { tone: 'green' | 'amber' | 'red' | 'gray'; label: string; why: string };

/** Interactive acute ischemic stroke decision map (AHA/ASA 2026 framing). */
export default function StrokeTriage() {
  const [lkw, setLkw] = useState(2);
  const [unknown, setUnknown] = useState(false);
  const [nihss, setNihss] = useState(14);
  const [disabling, setDisabling] = useState(true);
  const [vessel, setVessel] = useState<Vessel>('ica-m1');
  const [aspects, setAspects] = useState(8);
  const [mismatch, setMismatch] = useState(false);
  const [ich, setIch] = useState(false);
  const [doac, setDoac] = useState(false);
  const [sbp, setSbp] = useState(176);
  const [glucose, setGlucose] = useState(120);
  const [mrs, setMrs] = useState(0);

  const hours = unknown ? 99 : lkw;
  const severe = nihss >= 6 || disabling;

  // ── Thrombolysis
  let lysis: Verdict;
  if (ich) lysis = { tone: 'red', label: 'No', why: 'Hemorrhage on CT is an absolute contraindication.' };
  else if (glucose < 60) lysis = { tone: 'amber', label: 'Fix glucose first', why: 'Treat glucose < 60 mg/dL and re-examine: hypoglycemia mimics stroke. It is not a contraindication once corrected.' };
  else if (doac) lysis = { tone: 'red', label: 'Usually no', why: 'DOAC within 48 h: avoid unless drug-specific levels are normal (or reversal per local protocol). Go straight to EVT if there is an LVO.' };
  else if (!severe) lysis = { tone: 'gray', label: 'No, use DAPT', why: 'Minor non-disabling deficit: thrombolysis adds bleeding without benefit (PRISMS). Aspirin + clopidogrel for 21 days instead.' };
  else if (hours <= 4.5) lysis = { tone: 'green', label: 'Yes', why: 'Within 4.5 h. Tenecteplase 0.25 mg/kg (max 25 mg) bolus or alteplase 0.9 mg/kg (max 90 mg). Door-to-needle goal ≤ 60 min, ideally ≤ 45.' };
  else if (hours <= 9 && mismatch) lysis = { tone: 'amber', label: 'Reasonable', why: '4.5–9 h (or wake-up) with salvageable tissue on perfusion or DWI–FLAIR mismatch imaging.' };
  else if (unknown && mismatch) lysis = { tone: 'amber', label: 'Reasonable', why: 'Wake-up or unknown onset with DWI–FLAIR mismatch: thrombolysis is reasonable.' };
  else lysis = { tone: 'red', label: 'No', why: 'Outside the window without mismatch imaging.' };
  if (lysis.tone === 'green' || lysis.tone === 'amber') {
    if (sbp > 185) lysis = { ...lysis, tone: 'amber', label: `${lysis.label} after BP < 185/110`, why: `${lysis.why} Lower SBP first: labetalol 10–20 mg IV or nicardipine 5 mg/h titrated.` };
  }

  // ── Thrombectomy
  let evt: Verdict;
  if (ich) evt = { tone: 'red', label: 'No', why: 'Hemorrhagic stroke: neurosurgery, reverse anticoagulation, SBP target ~140.' };
  else if (vessel === 'none') evt = { tone: 'gray', label: 'No target', why: 'No large-vessel occlusion on CTA.' };
  else if (mrs > 2) evt = { tone: 'amber', label: 'Individualize', why: 'Pre-stroke mRS ≥ 3: limited data; discuss goals.' };
  else if (vessel === 'mevo') evt = { tone: 'red', label: 'Not recommended', why: 'Distal and medium vessel occlusions: ESCAPE-MeVO and DISTAL showed no benefit from EVT over best medical therapy.' };
  else if (vessel === 'basilar') {
    evt = hours <= 24 && nihss >= 10 && aspects >= 6
      ? { tone: 'green', label: 'Yes', why: 'Basilar occlusion within 24 h, NIHSS ≥ 10, PC-ASPECTS ≥ 6 (ATTENTION, BAOCHE).' }
      : { tone: 'amber', label: 'Individualize', why: 'Basilar criteria are NIHSS ≥ 10 and PC-ASPECTS ≥ 6 within 24 h; outside them, decide with neurointervention.' };
  } else if (vessel === 'm2') {
    evt = hours <= 6 && nihss >= 6 && aspects >= 6
      ? { tone: 'amber', label: 'Reasonable (dominant proximal M2)', why: 'Proximal, dominant M2 with a disabling deficit within 6 h may benefit; distal or codominant branches do not.' }
      : { tone: 'red', label: 'Unlikely', why: 'Nondominant or distal M2 outside 6 h: no proven benefit.' };
  } else if (hours <= 6) {
    evt = aspects >= 3
      ? { tone: 'green', label: 'Yes', why: `Anterior LVO within 6 h, ASPECTS ${aspects} (large cores 3–5 benefit too: SELECT2, ANGEL-ASPECT, TENSION).` }
      : { tone: 'amber', label: 'Selected patients', why: 'ASPECTS 0–2: limited evidence; consider in younger patients without mass effect.' };
  } else if (hours <= 24) {
    evt = aspects >= 6 || (aspects >= 3 && mismatch)
      ? { tone: 'green', label: 'Yes', why: '6–24 h anterior LVO with a favorable core (ASPECTS ≥ 6, or 3–5 with mismatch, age < 80, no mass effect): DAWN, DEFUSE-3, SELECT2.' }
      : { tone: 'red', label: 'No', why: 'Late window with a large established core and no mismatch.' };
  } else evt = { tone: 'red', label: 'No', why: 'Beyond 24 h: no trial support.' };

  const bpTarget = ich
    ? 'ICH: lower SBP to ~140 (keep 130–150) within 1 h; avoid drops > 70 mmHg.'
    : lysis.tone === 'green' || lysis.tone === 'amber'
      ? 'Before lysis < 185/110; for 24 h after lysis or EVT < 180/105. After successful EVT, do not push SBP below 140 (harm in ENCHANTED2/MT, OPTIMAL-BP).'
      : 'No reperfusion: permissive, treat only if > 220/120 (lower by ~15% in 24 h).';

  const windows = (
    <svg viewBox="0 0 300 54" className="w-full" aria-label="Treatment windows">
      {[{ s: 0, e: 4.5, y: 8, c: '#10b981', t: 'Lysis 0–4.5 h' }, { s: 4.5, e: 9, y: 8, c: '#f59e0b', t: '4.5–9 h if mismatch' }, { s: 0, e: 6, y: 28, c: '#3b82f6', t: 'EVT 0–6 h' }, { s: 6, e: 24, y: 28, c: '#8b5cf6', t: '6–24 h if favorable core' }].map((b) => (
        <g key={b.t}>
          <rect x={10 + b.s * 11.5} y={b.y} width={(b.e - b.s) * 11.5} height={14} rx={3} fill={b.c} opacity={0.75} />
          <text x={12 + b.s * 11.5} y={b.y + 10} fontSize={8} fill="white">{b.t}</text>
        </g>
      ))}
      {!unknown && <line x1={10 + Math.min(24, lkw) * 11.5} x2={10 + Math.min(24, lkw) * 11.5} y1={2} y2={48} stroke="currentColor" strokeWidth={2} />}
      <text x={10} y={52} fontSize={7} fill="currentColor" opacity={0.6}>0 h</text>
      <text x={276} y={52} fontSize={7} fill="currentColor" opacity={0.6}>24 h</text>
    </svg>
  );

  const card = (title: string, v: Verdict) => (
    <div className={cn('rounded-lg border p-3', v.tone === 'green' && 'border-emerald-500/50 bg-emerald-500/10', v.tone === 'amber' && 'border-amber-500/50 bg-amber-500/10', v.tone === 'red' && 'border-red-500/50 bg-red-500/10', v.tone === 'gray' && 'bg-muted/40')}>
      <div className="flex items-center justify-between"><span className="text-sm font-semibold">{title}</span><Chip tone={v.tone}>{v.label}</Chip></div>
      <p className="mt-1 text-sm text-foreground/80">{v.why}</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-3">
          <Toggle checked={unknown} onChange={setUnknown} label="Wake-up stroke / unknown last-known-well" />
          {!unknown && <Slider label="Last known well" value={lkw} min={0.5} max={26} step={0.5} unit="h ago" onChange={setLkw} />}
          {windows}
          <Slider label="NIHSS" value={nihss} min={0} max={30} onChange={setNihss} />
          <Toggle checked={disabling} onChange={setDisabling} label="Deficit is disabling (e.g. aphasia, hemianopia, can't walk)" />
          <Slider label="Pre-stroke mRS" value={mrs} min={0} max={5} onChange={setMrs} />
        </div>
        <div className="space-y-3">
          <div className="text-sm text-muted-foreground">CT angiography</div>
          <Segmented size="sm" value={vessel} onChange={setVessel} options={[{ value: 'none', label: 'No LVO' }, { value: 'ica-m1', label: 'ICA / M1' }, { value: 'm2', label: 'M2' }, { value: 'mevo', label: 'Distal/MeVO' }, { value: 'basilar', label: 'Basilar' }]} />
          <Slider label={vessel === 'basilar' ? 'PC-ASPECTS' : 'ASPECTS'} value={aspects} min={0} max={10} onChange={setAspects} />
          <Toggle checked={mismatch} onChange={setMismatch} label="Perfusion or DWI–FLAIR mismatch" />
          <Toggle checked={ich} onChange={setIch} label="Hemorrhage on CT" />
          <Toggle checked={doac} onChange={setDoac} label="DOAC dose within 48 h" />
          <Slider label="Systolic BP" value={sbp} min={90} max={240} step={2} unit="mmHg" onChange={setSbp} />
          <Slider label="Glucose" value={glucose} min={30} max={500} step={5} unit="mg/dL" onChange={setGlucose} />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {card('IV thrombolysis', lysis)}
        {card('Thrombectomy (EVT)', evt)}
      </div>
      <Callout tone="violet" title="Blood pressure">{bpTarget}</Callout>
      {evt.tone === 'green' && lysis.tone === 'green' && <Callout tone="blue">Give the lytic and move to the angio suite at once. Never wait to see whether the lytic works.</Callout>}
    </div>
  );
}
