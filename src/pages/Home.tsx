import { Link } from 'react-router-dom';
import { ArrowRight, FlaskConical, Stethoscope, Timer } from 'lucide-react';
import { modules } from '@/content/modules';
import { questions } from '@/content/quiz';
import { cases } from '@/content/cases';
import { moduleIcon } from '@/components/learn/icons';
import { Button, toneClass } from '@/components/ui';
import { Waveform } from '@/components/viz/Waveform';
import { isMastered, useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function Home() {
  const quiz = useStore((s) => s.quiz);
  const visited = useStore((s) => s.visited);
  const caseBest = useStore((s) => s.caseBest);
  const mastered = questions.filter((q) => isMastered(quiz[q.id])).length;
  const pct = Math.round((mastered / questions.length) * 100);
  const nextModule = modules.find((m) => !questions.filter((q) => q.module === m.id).every((q) => isMastered(quiz[q.id]))) ?? modules[0];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border bg-slate-950 p-6 text-white md:p-10">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-40"><Waveform rhythm="sinus" hr={72} width={900} height={90} color="#ef4444" /></div>
        <div className="relative max-w-2xl">
          <h1 className="text-3xl font-black leading-tight md:text-5xl">The first hour of every emergency, made visible.</h1>
          <p className="mt-3 text-slate-300">Eight time-critical conditions. Read the ECG, run the seizure clock, resuscitate septic shock, lead a cardiac arrest. Built on the 2025–2026 guidelines.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to={`/learn/${nextModule.id}`}><Button size="lg" variant="critical">{mastered ? 'Continue' : 'Start'}: {nextModule.short} <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link to="/lab"><Button size="lg" variant="outline" className="border-slate-600 bg-transparent text-white hover:bg-slate-800">Open the lab</Button></Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="panel"><div className="text-xs uppercase text-muted-foreground">Mastery</div><div className="mt-1 text-3xl font-black">{pct}%</div><div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} /></div><div className="mt-1 text-xs text-muted-foreground">{mastered} of {questions.length} questions right twice in a row</div></div>
        <div className="panel"><div className="text-xs uppercase text-muted-foreground">Cases run</div><div className="mt-1 text-3xl font-black">{Object.keys(caseBest).length}/{cases.length}</div><div className="mt-1 text-xs text-muted-foreground">Branching scenarios with live vitals</div></div>
        <div className="panel"><div className="text-xs uppercase text-muted-foreground">Modules opened</div><div className="mt-1 text-3xl font-black">{Object.keys(visited).length}/{modules.length}</div><div className="mt-1 text-xs text-muted-foreground">Progress stays on this device</div></div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Learning path</h2>
        <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {modules.map((m, i) => {
            const Icon = moduleIcon[m.icon];
            const qs = questions.filter((q) => q.module === m.id);
            const done = qs.filter((q) => isMastered(quiz[q.id])).length;
            return (
              <li key={m.id}>
                <Link to={`/learn/${m.id}`} className="group flex h-full flex-col rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md">
                  <div className="flex items-center gap-2">
                    <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg border', toneClass(m.tone))}><Icon className="h-5 w-5" /></span>
                    <span className="kbd-num text-xs text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="mt-3 font-semibold">{m.title}</div>
                  <p className="mt-1 line-clamp-3 flex-1 text-sm text-muted-foreground">{m.bigIdea}</p>
                  <div className="mt-3 flex gap-1">{qs.map((q) => <span key={q.id} className={cn('h-1.5 flex-1 rounded-full', isMastered(quiz[q.id]) ? 'bg-emerald-500' : quiz[q.id] ? 'bg-amber-500' : 'bg-muted')} />)}</div>
                  <div className="mt-1 text-[11px] text-muted-foreground">{done}/{qs.length} mastered</div>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {[
          { to: '/lab', icon: FlaskConical, t: 'Lab', d: '14 interactive tools: ECG reader, shock simulator, stroke map, megacode.' },
          { to: '/cases', icon: Stethoscope, t: 'Cases', d: 'Branching scenarios where your choices move the monitor.' },
          { to: '/drill', icon: Timer, t: 'Drill', d: 'Rapid red-flag recognition and spaced review of what you missed.' },
        ].map((x) => (
          <Link key={x.to} to={x.to} className="panel flex gap-3 transition-colors hover:border-primary">
            <x.icon className="h-6 w-6 shrink-0 text-primary" />
            <div><div className="font-semibold">{x.t}</div><div className="text-sm text-muted-foreground">{x.d}</div></div>
          </Link>
        ))}
      </section>
    </div>
  );
}
