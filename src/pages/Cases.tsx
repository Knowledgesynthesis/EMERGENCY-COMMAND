import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { cases } from '@/content/cases';
import { moduleById } from '@/content/modules';
import { CaseRunner } from '@/components/learn/CaseRunner';
import { Chip } from '@/components/ui';
import { useStore } from '@/lib/store';
import NotFound from './NotFound';

export default function Cases() {
  const { id } = useParams();
  const best = useStore((s) => s.caseBest);
  if (id) {
    const c = cases.find((x) => x.id === id);
    if (!c) return <NotFound />;
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Link to="/cases" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All cases</Link>
        <h1 className="text-2xl font-bold">{c.title}</h1>
        <CaseRunner key={c.id} c={c} />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Cases</h1>
        <p className="text-muted-foreground">Each choice changes the monitor. Harmful choices are allowed, so you see what they do.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {cases.map((c) => (
          <Link key={c.id} to={`/cases/${c.id}`} className="panel transition-colors hover:border-primary">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone={moduleById[c.module]?.tone ?? 'gray'}>{moduleById[c.module]?.short}</Chip>
              <Chip tone={c.level === 'advanced' ? 'violet' : 'gray'}>{c.level}</Chip>
              {best[c.id] !== undefined && <Chip tone="green">best {best[c.id]}%</Chip>}
            </div>
            <div className="mt-2 font-semibold">{c.title}</div>
            <div className="text-sm text-muted-foreground">{c.patient} · {c.steps.length} decisions</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
