import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { moduleById, modules } from '@/content/modules';
import { ModuleView } from '@/components/learn/ModuleView';
import NotFound from './NotFound';

export default function ModulePage() {
  const { id = '' } = useParams();
  const m = moduleById[id];
  if (!m) return <NotFound />;
  const i = modules.findIndex((x) => x.id === id);
  const prev = modules[i - 1];
  const next = modules[i + 1];
  return (
    <div>
      <ModuleView key={m.id} m={m} />
      <div className="mt-8 flex justify-between gap-2 text-sm">
        {prev ? <Link to={`/learn/${prev.id}`} className="flex items-center gap-1 text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> {prev.short}</Link> : <span />}
        {next ? <Link to={`/learn/${next.id}`} className="flex items-center gap-1 font-semibold text-primary">{next.short} <ArrowRight className="h-4 w-4" /></Link> : <Link to="/drill" className="font-semibold text-primary">Final drill →</Link>}
      </div>
    </div>
  );
}
