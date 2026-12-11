import { useState } from 'react';
import { Chip, Panel, Segmented, Slider } from '@/components/ui';
import { computeDose, doseRules } from '@/content/doses';
import { moduleById } from '@/content/modules';
import { round } from '@/lib/utils';

export default function Doses() {
  const [kg, setKg] = useState(20);
  const [who, setWho] = useState<'child' | 'adult'>('child');
  const child = who === 'child';
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Weight-based doses</h1>
        <p className="text-muted-foreground">Drag the weight; every dose and cap updates. Use actual weight unless noted.</p>
      </div>
      <Panel>
        <div className="grid items-end gap-3 md:grid-cols-[1fr_auto]">
          <Slider label="Weight" value={kg} min={2} max={150} step={kg < 30 ? 0.5 : 1} unit="kg" onChange={setKg} />
          <Segmented value={who} onChange={setWho} options={[{ value: 'child', label: 'Child' }, { value: 'adult', label: 'Adult' }]} />
        </div>
      </Panel>
      <div className="grid gap-2 md:grid-cols-2">
        {doseRules.map((r) => {
          const d = computeDose(r, kg, child);
          const shownDose = r.unit === 'mL' || r.unit === 'J' ? round(d.dose) : round(d.dose, d.dose < 1 ? 2 : 1);
          return (
            <div key={r.drug + r.use} className="rounded-xl border bg-card p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{r.drug}</div>
                  <div className="text-xs text-muted-foreground">{r.use}</div>
                </div>
                <Chip tone={moduleById[r.module]?.tone ?? 'gray'}>{moduleById[r.module]?.short}</Chip>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="kbd-num text-2xl font-black">{shownDose}</span><span className="text-sm">{r.unit}</span>
                {d.ml !== undefined && <span className="text-sm text-muted-foreground">= {round(d.ml, 2)} mL of {r.conc!.label}</span>}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {r.perKg} {r.unit}/kg{(child && r.childMax !== undefined ? r.childMax : r.max) !== undefined ? `, max ${child && r.childMax !== undefined ? r.childMax : r.max} ${r.unit}` : ''}
                {d.capped && <span className="ml-1 font-semibold text-amber-600 dark:text-amber-400">· capped</span>}
              </div>
              {r.note && <div className="mt-1 text-xs">{r.note}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
