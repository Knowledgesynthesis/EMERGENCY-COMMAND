import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Button, Chip } from '@/components/ui';
import type { Question } from '@/content/quiz';
import { isMastered, useStore } from '@/lib/store';
import { cn, shuffle } from '@/lib/utils';

/** One question at a time; options shuffled so position never gives the answer away. */
export function QuizBlock({ items, onDone, title }: { items: Question[]; onDone?: (right: number) => void; title?: string }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const record = useStore((s) => s.recordAnswer);
  const stats = useStore((s) => s.quiz);
  const q = items[i];
  const order = useMemo(() => (q ? shuffle(q.options.map((_, idx) => idx)) : []), [q]);

  if (!q) {
    return (
      <div className="space-y-2 text-center">
        <div className="text-3xl font-bold">{right}/{items.length}</div>
        <p className="text-sm text-muted-foreground">{right === items.length ? 'Clean sweep. Come back tomorrow to lock it in.' : 'Missed ones return in Review until you get them right twice in a row.'}</p>
        <Button onClick={() => { setI(0); setPick(null); setRight(0); }}>Again</Button>
      </div>
    );
  }

  const choose = (idx: number) => {
    if (pick !== null) return;
    setPick(idx);
    const ok = idx === q.answer;
    if (ok) setRight((r) => r + 1);
    record(q.id, ok);
  };
  const next = () => {
    const done = i + 1 >= items.length;
    setPick(null);
    setI((x) => x + 1);
    if (done) onDone?.(right);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{title ?? 'Check yourself'} · {i + 1} of {items.length}</span>
        {isMastered(stats[q.id]) && <Chip tone="green">mastered</Chip>}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${(i / items.length) * 100}%` }} /></div>
      <p className="font-medium">{q.stem}</p>
      <div className="grid gap-2">
        {order.map((idx) => {
          const isAns = idx === q.answer;
          const chosen = pick === idx;
          return (
            <button key={idx} onClick={() => choose(idx)} disabled={pick !== null}
              className={cn('flex items-center gap-2 rounded-lg border p-3 text-left text-sm transition-colors',
                pick === null && 'hover:border-primary hover:bg-accent',
                pick !== null && isAns && 'border-emerald-500 bg-emerald-500/15',
                chosen && !isAns && 'border-red-500 bg-red-500/15')}>
              {pick !== null && isAns && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
              {chosen && !isAns && <XCircle className="h-4 w-4 shrink-0 text-red-500" />}
              {q.options[idx]}
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <div className="pop space-y-2">
          <div className={cn('rounded-lg border p-3 text-sm', pick === q.answer ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-amber-500/40 bg-amber-500/10')}>{q.why}</div>
          <Button onClick={next}>{i + 1 >= items.length ? 'See score' : 'Next'}</Button>
        </div>
      )}
    </div>
  );
}
