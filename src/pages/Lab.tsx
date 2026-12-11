import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Visual, visualMeta } from '@/components/learn/visuals';
import { moduleById, modules, type VisualKey } from '@/content/modules';
import { moduleIcon } from '@/components/learn/icons';
import { cn } from '@/lib/utils';
import { toneClass } from '@/components/ui';

export default function Lab() {
  const { tool } = useParams();
  const key = tool as VisualKey | undefined;
  if (key && visualMeta[key]) {
    const meta = visualMeta[key];
    const m = moduleById[meta.module];
    return (
      <div className="space-y-4">
        <Link to="/lab" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All tools</Link>
        <div>
          <h1 className="text-2xl font-bold">{meta.title}</h1>
          <p className="text-muted-foreground">{meta.subtitle}</p>
        </div>
        <div className="panel"><Visual k={key} bare /></div>
        {m && <Link to={`/learn/${m.id}`} className="text-sm font-semibold text-primary">Read the {m.short} module →</Link>}
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Lab</h1>
        <p className="text-muted-foreground">Every tool reacts as you change it. Play with the extremes: that is where the rules show.</p>
      </div>
      {modules.map((m) => {
        const Icon = moduleIcon[m.icon];
        return (
          <section key={m.id}>
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><span className={cn('flex h-6 w-6 items-center justify-center rounded-md border', toneClass(m.tone))}><Icon className="h-3.5 w-3.5" /></span>{m.title}</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {m.visuals.map((v) => (
                <Link key={v} to={`/lab/${v}`} className="rounded-xl border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-primary">
                  <div className="font-semibold">{visualMeta[v].title}</div>
                  <div className="text-sm text-muted-foreground">{visualMeta[v].subtitle}</div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
