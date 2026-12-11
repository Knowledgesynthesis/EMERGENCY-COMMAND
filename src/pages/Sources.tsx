import { ExternalLink } from 'lucide-react';
import { Button, Panel } from '@/components/ui';
import { sources } from '@/content/sources';
import { useStore } from '@/lib/store';

export default function Sources() {
  const reset = useStore((s) => s.reset);
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Sources and method</h1>
      <Panel title="How the content was built">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Every module follows the newest major guideline for its topic (2025–2026 where one exists); where guidelines are silent, landmark trials are named in the text.</li>
          <li>Pediatric doses and thresholds sit next to adult ones; the dose page caps every weight-based dose.</li>
          <li>Simulators use simplified physiology to teach decisions and timing; their numbers are illustrative.</li>
          <li>Doses and pathways differ between institutions. Check local protocols and drug references before use.</li>
        </ul>
      </Panel>
      <Panel title="References">
        <ol className="space-y-3 text-sm">
          {sources.map((s) => (
            <li key={s.id}>
              <div className="font-semibold">{s.short}</div>
              <div className="text-muted-foreground">{s.full}</div>
              {s.url && <a href={s.url} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-xs text-primary underline">Open <ExternalLink className="h-3 w-3" /></a>}
            </li>
          ))}
        </ol>
      </Panel>
      <Panel title="Your progress">
        <p className="mb-2 text-sm text-muted-foreground">Stored only in this browser.</p>
        <Button variant="outline" onClick={() => { if (window.confirm('Erase all quiz, case and drill progress on this device?')) reset(); }}>Reset progress</Button>
      </Panel>
    </div>
  );
}
