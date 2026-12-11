import { useMemo, useState } from 'react';
import { Button, Callout, Chip, Segmented } from '@/components/ui';
import { cn, shuffle } from '@/lib/utils';

interface Territory {
  id: string;
  name: string;
  color: string;
  path: string;
  deficits: (left: boolean) => string[];
  clue: string;
}

// Schematic axial slice, viewed from above (patient's left on the image's right, radiological convention).
const territories: Territory[] = [
  {
    id: 'aca', name: 'Anterior cerebral (ACA)', color: '#10b981',
    path: 'M150 30 C130 30 122 60 124 100 L150 100 Z M150 30 C170 30 178 60 176 100 L150 100 Z',
    deficits: () => ['Contralateral leg > arm weakness and numbness', 'Abulia, urinary incontinence', 'Grasp reflex'],
    clue: 'Leg worse than face and arm.',
  },
  {
    id: 'mca', name: 'Middle cerebral (MCA)', color: '#ef4444',
    path: 'M124 100 C122 60 70 50 58 100 C52 140 70 170 110 170 L130 150 Z M176 100 C178 60 230 50 242 100 C248 140 230 170 190 170 L170 150 Z',
    deficits: (left) => [
      'Contralateral face and arm > leg weakness and numbness',
      'Gaze deviation toward the lesion (M1)',
      'Homonymous hemianopia',
      left ? 'Aphasia (dominant hemisphere)' : 'Neglect, anosognosia (nondominant hemisphere)',
    ],
    clue: 'Face and arm worse than leg plus a cortical sign (aphasia, neglect, gaze).',
  },
  {
    id: 'pca', name: 'Posterior cerebral (PCA)', color: '#8b5cf6',
    path: 'M130 150 L110 170 C110 200 130 220 150 222 L150 170 Z M170 150 L190 170 C190 200 170 220 150 222 L150 170 Z',
    deficits: (left) => ['Contralateral homonymous hemianopia (macular sparing)', left ? 'Alexia without agraphia' : 'Visual neglect', 'Memory loss if bilateral or thalamic'],
    clue: 'Isolated field cut, often missed because strength is normal.',
  },
  {
    id: 'lacunar', name: 'Lacunar (deep perforators)', color: '#f59e0b',
    path: 'M138 112 a8 8 0 1 0 0.1 0 Z M162 112 a8 8 0 1 0 0.1 0 Z',
    deficits: () => ['Pure motor: face, arm and leg equally', 'Pure sensory (thalamus)', 'No cortical signs: no aphasia, neglect or field cut'],
    clue: 'Equal face-arm-leg weakness with no cortical signs.',
  },
  {
    id: 'post', name: 'Brainstem and cerebellum (vertebrobasilar)', color: '#3b82f6',
    path: 'M132 232 C130 252 170 252 168 232 C168 226 132 226 132 232 Z',
    deficits: () => ['Crossed signs: ipsilateral face, contralateral body', 'Diplopia, dysarthria, dysphagia, vertigo with nystagmus', 'Truncal or limb ataxia, can’t sit or walk', 'Decreased consciousness or locked-in (basilar)'],
    clue: 'Dizziness plus the 5 Ds, crossed findings, or ataxia; the NIHSS underestimates it.',
  },
];

export default function BrainMap() {
  const [side, setSide] = useState<'left' | 'right'>('left');
  const [sel, setSel] = useState('mca');
  const [mode, setMode] = useState<'learn' | 'test'>('learn');
  const [q, setQ] = useState(0);
  const [pick, setPick] = useState<string | null>(null);

  const quizItem = useMemo(() => {
    const t = territories[Math.floor(Math.random() * territories.length)];
    const left = Math.random() > 0.5;
    return { t, left, shown: shuffle(t.deficits(left)).slice(0, 2) };
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = territories.find((t) => t.id === sel)!;
  const leftSide = side === 'left';

  const onRegion = (id: string) => {
    if (mode === 'learn') setSel(id);
    else if (!pick) setPick(id);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Segmented value={mode} onChange={(m) => { setMode(m); setPick(null); }} options={[{ value: 'learn', label: 'Explore' }, { value: 'test', label: 'Localize the lesion' }]} />
        {mode === 'learn' && <Segmented size="sm" value={side} onChange={setSide} options={[{ value: 'left', label: 'Left (dominant)' }, { value: 'right', label: 'Right' }]} />}
      </div>
      {mode === 'test' && (
        <Callout tone="blue" title="The patient has:">
          <ul className="list-disc pl-4">{quizItem.shown.map((d) => <li key={d}>{d}</li>)}</ul>
          <div className="mt-1 text-xs text-muted-foreground">Tap the territory.</div>
        </Callout>
      )}
      <div className="grid items-start gap-4 md:grid-cols-[260px_1fr]">
        <svg viewBox="40 20 220 240" className="mx-auto w-full max-w-[260px]" role="img" aria-label="Arterial territories">
          <ellipse cx={150} cy={130} rx={100} ry={108} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.25} />
          {territories.map((t) => {
            const active = mode === 'learn' ? t.id === sel : pick ? t.id === quizItem.t.id || t.id === pick : false;
            return (
              <path key={t.id} d={t.path} fill={t.color} fillOpacity={active ? 0.85 : 0.28}
                stroke={pick && t.id === pick && pick !== quizItem.t.id ? '#ef4444' : t.color} strokeWidth={active ? 2.5 : 1}
                className="cursor-pointer transition-all hover:fill-opacity-60" onClick={() => onRegion(t.id)}>
                <title>{t.name}</title>
              </path>
            );
          })}
          <text x={52} y={36} fontSize={9} fill="currentColor" opacity={0.6}>R</text>
          <text x={240} y={36} fontSize={9} fill="currentColor" opacity={0.6}>L</text>
          <text x={128} y={252} fontSize={8} fill="currentColor" opacity={0.7}>stem / cerebellum</text>
        </svg>
        <div className="space-y-2">
          {mode === 'learn' ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {territories.map((t) => (
                  <button key={t.id} onClick={() => setSel(t.id)} className={cn('chip border', t.id === sel ? 'bg-foreground text-background' : 'hover:bg-accent')}>
                    <span className="inline-block h-2 w-2 rounded-full" style={{ background: t.color }} />{t.name.split(' (')[0]}
                  </button>
                ))}
              </div>
              <div className="rounded-lg border p-3">
                <div className="font-semibold">{current.name}{current.id !== 'post' && current.id !== 'lacunar' ? ` · ${leftSide ? 'left' : 'right'}` : ''}</div>
                <ul className="mt-1 list-disc pl-4 text-sm">{current.deficits(leftSide).map((d) => <li key={d}>{d}</li>)}</ul>
                <div className="mt-2"><Chip tone="amber">Clue</Chip> <span className="text-sm">{current.clue}</span></div>
              </div>
            </>
          ) : pick ? (
            <>
              <Callout tone={pick === quizItem.t.id ? 'green' : 'red'} title={pick === quizItem.t.id ? 'Correct' : `It was ${quizItem.t.name}`}>{quizItem.t.clue}</Callout>
              <Button onClick={() => { setPick(null); setQ((x) => x + 1); }}>Next patient</Button>
            </>
          ) : null}
          <p className="text-xs text-muted-foreground">Schematic axial slice in radiological view (patient's left on the right). Real territories overlap and vary.</p>
        </div>
      </div>
    </div>
  );
}
