import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button, Callout, Chip } from '@/components/ui';
import { Monitor } from '@/components/viz/Monitor';
import type { CaseDef, Choice, Vitals } from '@/content/cases';
import { useStore } from '@/lib/store';
import { cn, shuffle } from '@/lib/utils';

const points = { best: 2, ok: 1, harm: 0 } as const;

function applyDelta(v: Vitals, d?: Partial<Vitals>): Vitals {
  if (!d) return v;
  const out = { ...v };
  (Object.keys(d) as (keyof Vitals)[]).forEach((k) => {
    const val = d[k];
    if (k === 'rhythm') out.rhythm = val as Vitals['rhythm'];
    else if (typeof val === 'number') (out[k] as number | undefined) = ((v[k] as number | undefined) ?? 0) + val;
  });
  return out;
}

/** Branching case: vitals respond to each choice; the best choice is never in a fixed position. */
export function CaseRunner({ c }: { c: CaseDef }) {
  const [step, setStep] = useState(0);
  const [vitals, setVitals] = useState<Vitals>(() => (c.steps[0]?.set ? { ...c.start, ...c.steps[0].set } : c.start));
  const [picked, setPicked] = useState<Choice | null>(null);
  const [history, setHistory] = useState<Choice[]>([]);
  const recordCase = useStore((s) => s.recordCase);
  const best = useStore((s) => s.caseBest[c.id]);

  const s = c.steps[step];
  const order = useMemo(() => (s ? shuffle(s.choices) : []), [s]);
  const done = step >= c.steps.length;
  const max = c.steps.length * 2;
  const score = history.reduce((a, h) => a + points[h.grade], 0);

  const open = (i: number, v: Vitals) => {
    const next = c.steps[i];
    setVitals(next?.set ? { ...v, ...next.set } : v);
  };
  const choose = (ch: Choice) => {
    if (picked) return;
    setPicked(ch);
    setHistory((h) => [...h, ch]);
    setVitals((v) => applyDelta(v, ch.delta));
  };
  const next = () => {
    const i = step + 1;
    setPicked(null);
    setStep(i);
    if (i < c.steps.length) open(i, vitals);
    else recordCase(c.id, Math.round((score / max) * 100));
  };
  const restart = () => { setStep(0); setPicked(null); setHistory([]); setVitals(c.steps[0]?.set ? { ...c.start, ...c.steps[0].set } : c.start); };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Chip tone="blue">{c.patient}</Chip>
        {!done && s && <Chip tone="gray">Clock {s.clock}</Chip>}
        {best !== undefined && <Chip tone="green">Best {best}%</Chip>}
      </div>
      <Monitor v={vitals} />
      <div className="flex gap-1">
        {c.steps.map((_, i) => {
          const h = history[i];
          return <div key={i} className={cn('h-1.5 flex-1 rounded-full', h ? (h.grade === 'best' ? 'bg-emerald-500' : h.grade === 'ok' ? 'bg-amber-500' : 'bg-red-500') : i === step ? 'bg-primary/50' : 'bg-muted')} />;
        })}
      </div>
      {!done && s ? (
        <div className="space-y-3">
          <p>{s.scene}</p>
          <p className="font-semibold">{s.ask}</p>
          <div className="grid gap-2">
            {order.map((ch) => (
              <button key={ch.text} onClick={() => choose(ch)} disabled={!!picked}
                className={cn('rounded-lg border p-3 text-left text-sm transition-colors', !picked && 'hover:border-primary hover:bg-accent',
                  picked && ch.grade === 'best' && 'border-emerald-500 bg-emerald-500/15',
                  picked === ch && ch.grade === 'harm' && 'border-red-500 bg-red-500/15',
                  picked === ch && ch.grade === 'ok' && 'border-amber-500 bg-amber-500/15')}>
                {ch.text}
              </button>
            ))}
          </div>
          {picked && (
            <div className="pop space-y-2">
              <Callout tone={picked.grade === 'best' ? 'green' : picked.grade === 'ok' ? 'amber' : 'red'} title={picked.grade === 'best' ? 'Best move' : picked.grade === 'ok' ? 'Acceptable, not best' : 'Harmful'}>{picked.feedback}</Callout>
              <Button onClick={next}>{step + 1 >= c.steps.length ? 'Debrief' : 'Next'} <ArrowRight className="h-4 w-4" /></Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-center"><div className="text-4xl font-black">{Math.round((score / max) * 100)}%</div><div className="text-sm text-muted-foreground">{history.filter((h) => h.grade === 'best').length} best · {history.filter((h) => h.grade === 'harm').length} harmful</div></div>
          <Callout tone="violet" title="Take-home">
            <ul className="list-disc space-y-1 pl-4">{c.debrief.map((d) => <li key={d}>{d}</li>)}</ul>
          </Callout>
          <Button variant="outline" onClick={restart}><RotateCcw className="h-4 w-4" /> Replay</Button>
        </div>
      )}
    </div>
  );
}
