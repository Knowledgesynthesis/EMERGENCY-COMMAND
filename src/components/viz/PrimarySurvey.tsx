import { useState } from 'react';
import { Button, Callout, Chip } from '@/components/ui';
import { cn, fmtClock, shuffle } from '@/lib/utils';

const steps = [
  { k: 'x', name: 'Exsanguinating hemorrhage', look: 'Pulsatile or pooling external bleeding', fix: 'Tourniquet high and tight, packing, direct pressure. Before airway.' },
  { k: 'A', name: 'Airway + c-spine', look: 'Gurgling, stridor, facial burns, GCS ≤ 8', fix: 'Jaw thrust, suction, airway adjunct, intubate; manual in-line stabilization.' },
  { k: 'B', name: 'Breathing', look: 'Absent breath sounds, deviated trachea, flail segment, open wound', fix: 'Finger or needle thoracostomy for tension, chest seal, chest tube.' },
  { k: 'C', name: 'Circulation', look: 'Shock index ≥ 1, FAST fluid, unstable pelvis, long-bone fracture', fix: 'Pelvic binder, blood 1:1:1, TXA within 3 h, stop the bleeding (OR or IR).' },
  { k: 'D', name: 'Disability', look: 'GCS, pupils, lateralizing signs, glucose', fix: 'Avoid hypoxia and hypotension; herniation signs: hyperosmolar therapy, neurosurgery.' },
  { k: 'E', name: 'Exposure + environment', look: 'Hidden wounds, back (log roll), temperature', fix: 'Full exposure, then warm: blankets, warmed products. Hypothermia kills clotting.' },
];

const scenarios = [
  { text: 'Motorcyclist: spurting thigh wound, snoring respirations, left chest silent, BP 82/50.', order: ['x', 'A', 'B', 'C', 'D', 'E'] },
  { text: 'Fall from height: GCS 7, unequal pupils, SpO₂ 86%, open tibia fracture oozing.', order: ['x', 'A', 'B', 'C', 'D', 'E'] },
];

export default function PrimarySurvey() {
  const [deck, setDeck] = useState(() => shuffle(steps.map((s) => s.k)));
  const [done, setDone] = useState<string[]>([]);
  const [errors, setErrors] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [sc, setSc] = useState(0);

  const tap = (k: string) => {
    if (done.includes(k)) return;
    const now = Date.now();
    if (startedAt === null) setStartedAt(now);
    const expected = scenarios[sc].order[done.length];
    if (k === expected) {
      const next = [...done, k];
      setDone(next);
      setMsg(steps.find((s) => s.k === k)!.fix);
      if (next.length === steps.length) setElapsed(Math.round((now - (startedAt ?? now)) / 1000));
    } else {
      setErrors((e) => e + 1);
      const exp = steps.find((s) => s.k === expected)!;
      setMsg(`Not yet. ${exp.name} comes first: ${exp.look.toLowerCase()}.`);
    }
  };
  const reset = () => { setDeck(shuffle(steps.map((s) => s.k))); setDone([]); setErrors(0); setMsg(null); setStartedAt(null); setElapsed(0); setSc((x) => (x + 1) % scenarios.length); };
  const finished = done.length === steps.length;

  return (
    <div className="space-y-3">
      <Callout tone="red" title="Patient">{scenarios[sc].text}</Callout>
      <div className="text-sm text-muted-foreground">Tap the steps in the order you would do them.</div>
      <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
        {deck.map((k) => {
          const s = steps.find((x) => x.k === k)!;
          const isDone = done.includes(k);
          return (
            <button key={k} onClick={() => tap(k)} className={cn('rounded-lg border p-2 text-left transition-all', isDone ? 'border-emerald-500 bg-emerald-500/15' : 'hover:border-primary hover:bg-accent')}>
              <div className="text-2xl font-black">{k}</div>
              <div className="text-xs leading-tight">{s.name}</div>
              {isDone && <div className="mt-1 text-[10px] font-semibold text-emerald-600">#{done.indexOf(k) + 1}</div>}
            </button>
          );
        })}
      </div>
      {msg && <Callout tone={msg.startsWith('Not yet') ? 'amber' : 'green'} className="pop">{msg}</Callout>}
      {finished && (
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone={errors === 0 ? 'green' : 'amber'}>{errors} errors</Chip>
          <Chip tone="blue">{fmtClock(elapsed)}</Chip>
          <Button size="sm" onClick={reset}>Next patient</Button>
        </div>
      )}
      <details className="rounded-lg border p-3 text-sm">
        <summary className="cursor-pointer font-semibold">What to look for and fix at each letter</summary>
        <div className="mt-2 space-y-2">
          {steps.map((s) => (
            <div key={s.k} className="grid grid-cols-[2rem_1fr] gap-2">
              <div className="text-xl font-black">{s.k}</div>
              <div><div className="font-medium">{s.name}</div><div className="text-muted-foreground">Look: {s.look}</div><div>Fix: {s.fix}</div></div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">Fix each threat as you find it before moving on; reassess from the top after every change. With enough people, the steps run in parallel, but x still comes first.</p>
        </div>
      </details>
    </div>
  );
}
