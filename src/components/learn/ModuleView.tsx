import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Baby, ChevronRight, Eye, Gauge, Pill, Siren, AlertTriangle } from 'lucide-react';
import { Chip, Panel, toneClass } from '@/components/ui';
import type { Module } from '@/content/modules';
import { questionsByModule } from '@/content/quiz';
import { cases } from '@/content/cases';
import { sourceById } from '@/content/sources';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { moduleIcon } from './icons';
import { QuizBlock } from './QuizBlock';
import { Visual } from './visuals';

function Timeline({ m }: { m: Module }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative flex">
        <div className="absolute top-4 h-1 rounded-full bg-muted" style={{ left: `${50 / m.timeline.length}%`, right: `${50 / m.timeline.length}%` }} />
        <div className="absolute top-4 h-1 rounded-full bg-primary transition-all duration-500" style={{ left: `${50 / m.timeline.length}%`, width: `${(active / m.timeline.length) * 100}%` }} />
        {m.timeline.map((s, i) => (
          <button key={s.label} onClick={() => setActive(i)} className="relative z-10 flex flex-1 flex-col items-center gap-1 text-center">
            <span className={cn('flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-bold transition-all', i <= active ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/30 bg-card')}>{i + 1}</span>
            <span className="text-xs font-semibold">{s.label}</span>
            <span className="kbd-num text-[11px] text-muted-foreground">{s.t}</span>
          </button>
        ))}
      </div>
      <div key={active} className="pop mt-4 rounded-lg border bg-muted/30 p-3">
        <ul className="space-y-1.5 text-sm">
          {m.timeline[active].actions.map((a) => (
            <li key={a} className="flex gap-2"><ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{a}</li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between">
          <button className="text-xs text-muted-foreground disabled:opacity-30" disabled={active === 0} onClick={() => setActive((a) => a - 1)}>← earlier</button>
          <button className="text-xs font-semibold text-primary disabled:opacity-30" disabled={active === m.timeline.length - 1} onClick={() => setActive((a) => a + 1)}>next phase →</button>
        </div>
      </div>
    </div>
  );
}

function TrapCard({ trap, fix }: { trap: string; fix: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen((o) => !o)} className={cn('rounded-lg border p-3 text-left text-sm transition-all', open ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-red-500/40 bg-red-500/5 hover:bg-red-500/10')}>
      <div className="flex items-start gap-2 font-medium"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />{trap}</div>
      {open ? <div className="pop mt-2 text-foreground/90">{fix}</div> : <div className="mt-1 text-xs text-muted-foreground">Tap for the fix</div>}
    </button>
  );
}

export function ModuleView({ m }: { m: Module }) {
  const Icon = moduleIcon[m.icon];
  const mark = useStore((s) => s.markVisited);
  const [peds, setPeds] = useState(false);
  useEffect(() => { mark(m.id); }, [m.id, mark]);
  const qs = questionsByModule(m.id);
  const mc = cases.filter((c) => c.module === m.id);

  return (
    <div className="space-y-5">
      <header className="flex items-start gap-3">
        <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border', toneClass(m.tone))}><Icon className="h-6 w-6" /></div>
        <div>
          <h1 className="text-2xl font-bold leading-tight md:text-3xl">{m.title}</h1>
          <p className="mt-1 max-w-3xl text-muted-foreground">{m.bigIdea}</p>
        </div>
      </header>

      <Panel title={<span className="flex items-center gap-2"><Eye className="h-4 w-4" /> Recognize it</span>}>
        <div className="grid gap-2 md:grid-cols-3">
          {m.recognize.map((r) => (
            <div key={r.cue} className="rounded-lg border p-3">
              <div className="font-medium">{r.cue}</div>
              <div className="mt-1 text-sm text-muted-foreground">{r.why}</div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title={<span className="flex items-center gap-2"><Siren className="h-4 w-4" /> The first hour</span>} subtitle="Tap a phase.">
        <Timeline m={m} />
      </Panel>

      {m.visuals.map((v) => <Visual key={v} k={v} />)}

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={<span className="flex items-center gap-2"><Gauge className="h-4 w-4" /> Numbers to know</span>}>
          <dl className="divide-y text-sm">
            {m.numbers.map((n) => (
              <div key={n.k} className="grid grid-cols-[minmax(7rem,35%)_1fr] gap-3 py-2"><dt className="font-semibold">{n.k}</dt><dd>{n.v}</dd></div>
            ))}
          </dl>
        </Panel>
        <Panel title={<span className="flex items-center gap-2"><Pill className="h-4 w-4" /> Drugs</span>}
          right={m.drugs.some((d) => d.peds) ? <button onClick={() => setPeds((p) => !p)} className={cn('chip border', peds && 'bg-foreground text-background')}><Baby className="h-3 w-3" /> Pediatric</button> : undefined}>
          <div className="space-y-2 text-sm">
            {m.drugs.map((d) => (
              <div key={d.name} className="rounded-lg border p-2.5">
                <div className="font-semibold">{d.name}</div>
                <div>{peds && d.peds ? d.peds : d.adult}</div>
                {d.note && <div className="mt-0.5 text-xs text-muted-foreground">{d.note}</div>}
              </div>
            ))}
            <Link to="/doses" className="inline-block text-xs font-semibold text-primary">Weight-based calculator →</Link>
          </div>
        </Panel>
      </div>

      <Panel title="Escalate when">
        <div className="space-y-1.5">
          {m.escalate.map((e) => (
            <div key={e.when} className="grid gap-1 rounded-lg border p-2.5 text-sm md:grid-cols-[1fr_auto] md:items-center md:gap-3">
              <span>{e.when}</span>
              <Chip tone="red" className="justify-self-start">{e.to}</Chip>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Traps" subtitle="Each one has hurt real patients. Tap to reveal the fix.">
        <div className="grid gap-2 md:grid-cols-2">{m.traps.map((t) => <TrapCard key={t.trap} {...t} />)}</div>
      </Panel>

      {m.kids.length > 0 && (
        <Panel title={<span className="flex items-center gap-2"><Baby className="h-4 w-4" /> In children</span>}>
          <ul className="list-disc space-y-1 pl-5 text-sm">{m.kids.map((k) => <li key={k}>{k}</li>)}</ul>
        </Panel>
      )}

      {mc.length > 0 && (
        <Panel title="Practice case">
          <div className="grid gap-2 md:grid-cols-2">
            {mc.map((c) => (
              <Link key={c.id} to={`/cases/${c.id}`} className="rounded-lg border p-3 transition-colors hover:border-primary hover:bg-accent">
                <div className="font-semibold">{c.title}</div>
                <div className="text-sm text-muted-foreground">{c.patient}</div>
              </Link>
            ))}
          </div>
        </Panel>
      )}

      <Panel title="Mastery check">
        <QuizBlock key={m.id} items={qs} />
      </Panel>

      <div className="text-xs text-muted-foreground">
        <span className="font-semibold">Sources: </span>
        {m.sources.map((id, i) => {
          const s = sourceById[id];
          if (!s) return null;
          return <span key={id}>{i > 0 && ' · '}{s.url ? <a className="underline" href={s.url} target="_blank" rel="noreferrer">{s.short}</a> : s.short}</span>;
        })}
      </div>
    </div>
  );
}
