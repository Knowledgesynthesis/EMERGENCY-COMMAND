import { useEffect, useMemo, useState } from 'react';
import { Button, Callout, Chip, Panel, Segmented } from '@/components/ui';
import { flags, type Flag } from '@/content/redflags';
import { questions } from '@/content/quiz';
import { QuizBlock } from '@/components/learn/QuizBlock';
import { isMastered, useStore } from '@/lib/store';
import { cn, shuffle } from '@/lib/utils';

const ROUND = 60;

function RedFlagSprint() {
  const [deck, setDeck] = useState<Flag[]>([]);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(ROUND);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<Flag[]>([]);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const best = useStore((s) => s.drillBest);
  const record = useStore((s) => s.recordDrill);
  const running = deck.length > 0 && left > 0 && i < deck.length;
  const order = useMemo(() => (deck[i] ? shuffle(deck[i].options.map((_, k) => k)) : []), [deck, i]);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setLeft((l) => l - 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (deck.length && (left <= 0 || i >= deck.length)) record(score);
  }, [left, i]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => { setDeck(shuffle(flags)); setI(0); setLeft(ROUND); setScore(0); setMissed([]); };
  const answer = (k: number) => {
    const f = deck[i];
    const ok = k === f.answer;
    setFlash(ok ? 'ok' : 'bad');
    window.setTimeout(() => setFlash(null), 250);
    if (ok) setScore((s) => s + 1); else setMissed((m) => [...m, f]);
    setI((x) => x + 1);
  };

  if (!deck.length) {
    return (
      <div className="space-y-3 text-center">
        <p className="text-muted-foreground">{flags.length} presentations that can't be missed. {ROUND} seconds. Name the diagnosis.</p>
        {best > 0 && <Chip tone="green">Your best: {best}</Chip>}
        <div><Button size="lg" variant="critical" onClick={start}>Start sprint</Button></div>
      </div>
    );
  }
  if (!running) {
    return (
      <div className="space-y-3">
        <div className="text-center"><div className="text-4xl font-black">{score}</div><div className="text-sm text-muted-foreground">correct in {ROUND - Math.max(0, left)} s{score >= best && score > 0 ? ' · personal best' : ''}</div></div>
        {missed.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-semibold">Review what you missed</div>
            {missed.map((f) => <Callout key={f.id} tone="amber" title={`${f.cue} → ${f.options[f.answer]}`}>{f.action}</Callout>)}
          </div>
        )}
        <Button onClick={start}>Go again</Button>
      </div>
    );
  }
  const f = deck[i];
  return (
    <div className={cn('space-y-3 rounded-xl transition-colors', flash === 'ok' && 'bg-emerald-500/10', flash === 'bad' && 'bg-red-500/10')}>
      <div className="flex items-center justify-between text-sm"><Chip tone="blue">{score} correct</Chip><span className={cn('kbd-num font-bold', left <= 10 && 'blink text-red-500')}>{left}s</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-red-500 transition-all duration-1000 ease-linear" style={{ width: `${(left / ROUND) * 100}%` }} /></div>
      <p className="text-lg font-semibold">{f.cue}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {order.map((k) => <Button key={k} variant="outline" className="h-auto whitespace-normal py-3" onClick={() => answer(k)}>{f.options[k]}</Button>)}
      </div>
    </div>
  );
}

function Review() {
  const stats = useStore((s) => s.quiz);
  const due = useMemo(() => {
    const seen = questions.filter((q) => stats[q.id] && !isMastered(stats[q.id]));
    const fresh = questions.filter((q) => !stats[q.id]);
    return shuffle(seen).concat(shuffle(fresh)).slice(0, 10);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!due.length) return <Callout tone="green" title="Nothing due">Every question is mastered. Reset progress in Sources if you want to start over.</Callout>;
  return <QuizBlock items={due} title="Review" />;
}

export default function Drill() {
  const [mode, setMode] = useState<'sprint' | 'review'>('sprint');
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Drill</h1>
        <p className="text-muted-foreground">Recognition under time pressure, then spaced review of your weak spots.</p>
      </div>
      <Segmented value={mode} onChange={setMode} options={[{ value: 'sprint', label: 'Red-flag sprint' }, { value: 'review', label: 'Review (missed first)' }]} />
      <Panel>{mode === 'sprint' ? <RedFlagSprint /> : <Review key="review" />}</Panel>
    </div>
  );
}
