import { useState } from 'react';
import { Callout, Segmented, Stat } from '@/components/ui';
import { cn } from '@/lib/utils';

const eye = ['None', 'To pressure', 'To sound', 'Spontaneous'];
const verbalAdult = ['None', 'Sounds', 'Words', 'Confused', 'Oriented'];
const verbalInfant = ['None', 'Moans to pain', 'Cries to pain', 'Irritable cry', 'Coos, babbles'];
const motor = ['None', 'Extension', 'Abnormal flexion', 'Normal flexion (withdraws)', 'Localizes', 'Obeys commands'];

function Col({ title, items, value, onChange }: { title: string; items: string[]; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</div>
      <div className="flex flex-col-reverse gap-1">
        {items.map((label, i) => (
          <button key={label} onClick={() => onChange(i + 1)} className={cn('flex items-center gap-2 rounded-md border px-2 py-1.5 text-left text-sm transition-colors', value === i + 1 ? 'border-primary bg-primary/15 font-medium' : 'hover:bg-accent')}>
            <span className="kbd-num w-4 font-bold">{i + 1}</span>{label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function GcsCalc() {
  const [age, setAge] = useState<'adult' | 'infant'>('adult');
  const [e, setE] = useState(3);
  const [v, setV] = useState(4);
  const [m, setM] = useState(6);
  const [pupils, setPupils] = useState<'0' | '1' | '2'>('0');
  const total = e + v + m;
  const gcsp = total - Number(pupils);
  const sev = total <= 8 ? { t: 'Severe', tone: 'red' as const } : total <= 12 ? { t: 'Moderate', tone: 'amber' as const } : { t: 'Mild', tone: 'green' as const };

  return (
    <div className="space-y-3">
      <Segmented value={age} onChange={setAge} options={[{ value: 'adult', label: 'Adult / verbal child' }, { value: 'infant', label: 'Pre-verbal child' }]} />
      <div className="grid gap-3 md:grid-cols-3">
        <Col title="Eyes (E)" items={eye} value={e} onChange={setE} />
        <Col title="Verbal (V)" items={age === 'adult' ? verbalAdult : verbalInfant} value={v} onChange={setV} />
        <Col title="Motor (M)" items={motor} value={m} onChange={setM} />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">Pupils unreactive:</span>
        <Segmented size="sm" value={pupils} onChange={setPupils} options={[{ value: '0', label: 'None' }, { value: '1', label: 'One' }, { value: '2', label: 'Both' }]} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="GCS" value={total} unit={`E${e} V${v} M${m}`} tone={sev.tone} />
        <Stat label="GCS-P" value={gcsp} />
        <Stat label="TBI" value={sev.t} />
      </div>
      <Callout tone={sev.tone}>
        {total <= 8
          ? 'GCS ≤ 8: protect the airway. Target SpO₂ ≥ 94%, normocapnia (PaCO₂ 35–45), avoid any SBP drop. Hyperventilate only briefly for signs of herniation.'
          : total <= 12
            ? 'Moderate TBI: CT head now, neurosurgical input, repeat GCS every 15–30 min. A fall of 2 points is deterioration.'
            : 'Mild TBI: use a decision rule (Canadian CT Head, PECARN in children) to decide on CT. Anticoagulated patients need a CT.'}
        {' '}Report the components: M is the most predictive part, and "GCS 8" hides very different patients.
      </Callout>
    </div>
  );
}
