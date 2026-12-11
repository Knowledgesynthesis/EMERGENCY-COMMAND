import { useMemo, useState } from 'react';
import { Button, Callout, Chip, Segmented } from '@/components/ui';
import { cn, shuffle } from '@/lib/utils';

type Lead = 'I' | 'II' | 'III' | 'aVR' | 'aVL' | 'aVF' | 'V1' | 'V2' | 'V3' | 'V4' | 'V5' | 'V6' | 'V4R' | 'V7' | 'V8' | 'V9';
type Shape = { st?: number; t?: number; r?: number; tBiphasic?: boolean; upslope?: boolean };

interface Pattern {
  id: string;
  name: string;
  artery: 'LAD' | 'RCA' | 'LCx' | 'None' | 'LAD (proximal)';
  territory: string;
  leads: Partial<Record<Lead, Shape>>;
  extra?: Lead[];
  teach: string;
  action: string;
}

const base: Record<Lead, number> = { I: 0.6, II: 0.9, III: 0.5, aVR: -0.6, aVL: 0.3, aVF: 0.7, V1: -0.5, V2: -0.2, V3: 0.4, V4: 0.9, V5: 1, V6: 0.8, V4R: -0.3, V7: 0.6, V8: 0.5, V9: 0.4 };

const patterns: Pattern[] = [
  { id: 'normal', name: 'Normal', artery: 'None', territory: 'No acute injury', leads: {}, teach: 'Flat ST segments at the J point in all leads.', action: 'Repeat the ECG every 15–30 min while pain continues; hs-troponin at 0 and 1–2 h.' },
  {
    id: 'anterior', name: 'Anterior STEMI', artery: 'LAD', territory: 'Anterior wall and septum',
    leads: { V1: { st: 2 }, V2: { st: 4 }, V3: { st: 4 }, V4: { st: 3 }, I: { st: 1 }, aVL: { st: 1 }, III: { st: -1 }, aVF: { st: -1 } },
    teach: 'ST elevation V1–V4 (± I, aVL = proximal LAD/diagonal). Reciprocal depression in inferior leads strengthens the call.',
    action: 'Activate the cath lab. Proximal LAD occlusions are high risk for VF and cardiogenic shock.',
  },
  {
    id: 'inferior', name: 'Inferior STEMI + RV', artery: 'RCA', territory: 'Inferior wall, right ventricle',
    leads: { II: { st: 2.5 }, III: { st: 3.5 }, aVF: { st: 3 }, I: { st: -1 }, aVL: { st: -2 }, V1: { st: 1 } },
    extra: ['V4R'],
    teach: 'ST elevation II, III, aVF with III > II and depression in aVL points to the RCA. ST elevation in V1 and V4R ≥ 1 mm means RV involvement.',
    action: 'Activate the cath lab. RV infarct: avoid nitrates and diuretics, give fluid if hypotensive, watch for heart block.',
  },
  {
    id: 'lateral', name: 'High lateral STEMI', artery: 'LCx', territory: 'Lateral wall',
    leads: { I: { st: 2 }, aVL: { st: 2.5 }, V5: { st: 1.5 }, V6: { st: 1.5 }, III: { st: -2 }, aVF: { st: -1 } },
    teach: 'ST elevation I, aVL, V5–V6 with reciprocal inferior depression. Subtle: elevation in aVL may be < 1 mm, so the inferior mirror image is the clue.',
    action: 'Activate the cath lab. The circumflex is the artery most often missed on the standard 12 leads.',
  },
  {
    id: 'posterior', name: 'Posterior STEMI', artery: 'LCx', territory: 'Posterior (inferobasal) wall',
    leads: { V1: { st: -2, r: 1.2, t: 1.2 }, V2: { st: -3, r: 1.4, t: 1.4 }, V3: { st: -2.5, r: 1.2, t: 1.2 } },
    extra: ['V7', 'V8', 'V9'],
    teach: 'ST depression maximal in V1–V3 with tall R and upright T is the mirror image of posterior elevation. V7–V9 show ≥ 0.5 mm elevation.',
    action: 'Treat as STEMI and activate the cath lab. Never label isolated V1–V3 depression as "NSTEMI" without posterior leads.',
  },
  {
    id: 'dewinter', name: 'de Winter T waves', artery: 'LAD (proximal)', territory: 'Anterior wall (STEMI-equivalent)',
    leads: { V1: { st: -1, t: 2.2, upslope: true }, V2: { st: -2, t: 2.6, upslope: true }, V3: { st: -2, t: 2.6, upslope: true }, V4: { st: -1.5, t: 2.2, upslope: true }, aVR: { st: 1 } },
    teach: 'Upsloping ST depression of 1–3 mm at the J point with tall, symmetric T waves in V1–V6, often with slight STE in aVR. A sign of acute proximal LAD occlusion.',
    action: 'STEMI-equivalent: activate the cath lab.',
  },
  {
    id: 'wellens', name: 'Wellens pattern', artery: 'LAD (proximal)', territory: 'Critical LAD stenosis (pain-free)',
    leads: { V2: { tBiphasic: true }, V3: { tBiphasic: true }, V4: { t: -0.8 } },
    teach: 'Biphasic or deeply inverted T waves in V2–V3 in a patient who is now pain-free. The artery reopened, but a large anterior MI is likely within days.',
    action: 'Not a STEMI activation, but early angiography. Avoid stress testing.',
  },
];

const grid: Lead[][] = [
  ['I', 'aVR', 'V1', 'V4'],
  ['II', 'aVL', 'V2', 'V5'],
  ['III', 'aVF', 'V3', 'V6'],
];

function beatPath(shape: Shape, polarity: number, w: number, h: number) {
  const y0 = h * 0.55;
  const mm = h / 16;
  const r = (shape.r ?? Math.abs(polarity)) * 7 * mm;
  const sign = polarity >= 0 ? 1 : -1;
  const st = (shape.st ?? 0) * mm;
  const t = (shape.t ?? (polarity >= 0 ? 0.9 : -0.6)) * 3 * mm;
  const u = w / 44;
  const j = y0 - st;
  let d = `M0,${y0} L${4 * u},${y0} Q${6 * u},${y0 - 1.4 * mm} ${8 * u},${y0} L${11 * u},${y0}`;
  d += ` L${12 * u},${y0 + 0.8 * mm} L${14 * u},${y0 - sign * r} L${16 * u},${y0 + (sign > 0 ? 2 : -0.5) * mm} L${17 * u},${j}`;
  if (shape.tBiphasic) {
    d += ` Q${20 * u},${j - 3 * mm} ${22 * u},${y0} Q${25 * u},${y0 + 4 * mm} ${28 * u},${y0}`;
  } else if (shape.upslope) {
    d += ` L${19 * u},${j - 1.2 * mm} Q${22 * u},${y0 - t - 2 * mm} ${26 * u},${y0}`;
  } else {
    d += ` L${20 * u},${j - (t > 0 ? 0.6 : -0.3) * mm} Q${23 * u},${j - t * 1.3} ${27 * u},${y0}`;
  }
  d += ` L${w},${y0}`;
  return { d, y0, j };
}

function LeadBox({ lead, shape, highlight, onClick, picked }: { lead: Lead; shape: Shape; highlight: boolean; onClick?: () => void; picked?: boolean }) {
  const w = 110, h = 64;
  const { d, y0, j } = beatPath(shape, base[lead], w, h);
  const st = shape.st ?? 0;
  const color = !highlight ? 'currentColor' : st > 0.4 ? '#ef4444' : st < -0.4 || shape.tBiphasic || (shape.t ?? 0) < 0 ? '#3b82f6' : shape.upslope ? '#ef4444' : 'currentColor';
  return (
    <button onClick={onClick} className={cn('relative rounded-md border bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(239,68,68,0.08)_3px,rgba(239,68,68,0.08)_4px),repeating-linear-gradient(90deg,transparent,transparent_3px,rgba(239,68,68,0.08)_3px,rgba(239,68,68,0.08)_4px)] text-foreground transition', picked && 'ring-2 ring-red-500', onClick && 'hover:border-primary')}>
      <span className="absolute left-1 top-0.5 text-[10px] font-semibold text-muted-foreground">{lead}</span>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full md:h-16" aria-label={`Lead ${lead}`}>
        <line x1={0} x2={w} y1={y0} y2={y0} stroke="currentColor" strokeOpacity={0.15} strokeDasharray="2 3" />
        {highlight && Math.abs(st) > 0.4 && (
          <line x1={17 * (w / 44)} x2={17 * (w / 44)} y1={y0} y2={j} stroke={color} strokeWidth={4} strokeOpacity={0.35} />
        )}
        <path d={d} fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function CoronaryHeart({ artery }: { artery: Pattern['artery'] }) {
  const on = (a: string) => artery.startsWith(a);
  return (
    <svg viewBox="0 0 160 160" className="h-40 w-40" aria-label="Coronary arteries">
      <path d="M80 148 C30 115 12 80 22 52 C32 24 64 20 80 44 C96 20 128 24 138 52 C148 80 130 115 80 148Z" fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.3} />
      <path d="M78 40 C66 70 66 104 78 140" fill="none" strokeWidth={on('LAD') ? 6 : 3} stroke={on('LAD') ? '#ef4444' : '#94a3b8'} strokeLinecap="round" />
      <path d="M84 42 C110 46 126 66 124 96" fill="none" strokeWidth={on('LCx') ? 6 : 3} stroke={on('LCx') ? '#ef4444' : '#94a3b8'} strokeLinecap="round" />
      <path d="M72 42 C44 48 30 76 46 110 C56 128 68 136 76 140" fill="none" strokeWidth={on('RCA') ? 6 : 3} stroke={on('RCA') ? '#ef4444' : '#94a3b8'} strokeLinecap="round" />
      <text x="88" y="100" fontSize="10" fill="currentColor">LAD</text>
      <text x="120" y="112" fontSize="10" fill="currentColor">LCx</text>
      <text x="22" y="100" fontSize="10" fill="currentColor">RCA</text>
    </svg>
  );
}

export default function EcgExplorer() {
  const [mode, setMode] = useState<'learn' | 'test'>('learn');
  const [pid, setPid] = useState('inferior');
  const [order, setOrder] = useState(() => shuffle(patterns.map((p) => p.id)));
  const [qi, setQi] = useState(0);
  const [guess, setGuess] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const current = mode === 'learn' ? patterns.find((p) => p.id === pid)! : patterns.find((p) => p.id === order[qi % order.length])!;
  const options = useMemo(() => shuffle(patterns.map((p) => p.id)), [qi]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (id: string) => {
    if (guess) return;
    setGuess(id);
    setScore((s) => ({ right: s.right + (id === current.id ? 1 : 0), total: s.total + 1 }));
  };
  const next = () => {
    setGuess(null);
    if (qi + 1 >= order.length) setOrder(shuffle(patterns.map((p) => p.id)));
    setQi((i) => i + 1);
  };
  const reveal = mode === 'learn' || !!guess;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented value={mode} onChange={(m) => { setMode(m); setGuess(null); }} options={[{ value: 'learn', label: 'Explore' }, { value: 'test', label: 'Read it yourself' }]} />
        {mode === 'test' && <Chip tone="blue">{score.right}/{score.total} correct</Chip>}
      </div>
      {mode === 'learn' && (
        <div className="flex flex-wrap gap-1.5">
          {patterns.map((p) => (
            <Button key={p.id} size="sm" variant={pid === p.id ? 'default' : 'outline'} onClick={() => setPid(p.id)}>{p.name}</Button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-4 gap-1.5">
        {grid.flat().map((lead) => (
          <LeadBox key={lead} lead={lead} shape={current.leads[lead] ?? {}} highlight={reveal} />
        ))}
      </div>
      {current.extra && (
        <div>
          <div className="mb-1 text-xs font-medium text-muted-foreground">Extra leads you would record</div>
          <div className="grid grid-cols-4 gap-1.5">
            {current.extra.map((lead) => (
              <LeadBox key={lead} lead={lead} shape={reveal ? { st: lead === 'V4R' ? 1.5 : 1 } : {}} highlight={reveal} />
            ))}
          </div>
        </div>
      )}
      {mode === 'test' && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {options.map((id) => {
            const p = patterns.find((x) => x.id === id)!;
            return (
              <Button key={id} variant="outline" onClick={() => answer(id)}
                className={cn('h-auto whitespace-normal py-2', guess && id === current.id && 'border-emerald-500 bg-emerald-500/15', guess === id && id !== current.id && 'border-red-500 bg-red-500/15')}>
                {p.name}
              </Button>
            );
          })}
        </div>
      )}
      {reveal && (
        <div className="grid items-start gap-3 md:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center">
            <CoronaryHeart artery={current.artery} />
            <div className="text-center text-sm"><span className="font-semibold">{current.artery}</span> · {current.territory}</div>
          </div>
          <div className="space-y-2">
            <Callout tone="blue" title={current.name}>{current.teach}</Callout>
            <Callout tone={current.id === 'normal' ? 'green' : 'red'} title="What you do">{current.action}</Callout>
            {mode === 'test' && <Button onClick={next}>Next ECG</Button>}
          </div>
        </div>
      )}
      <p className="text-xs text-muted-foreground">Red = ST elevation, blue = ST depression or T-wave change. Schematic beats; one per lead.</p>
    </div>
  );
}
