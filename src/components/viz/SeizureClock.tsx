import { useEffect, useRef, useState } from 'react';
import { Button, Callout, Chip, Segmented, Slider } from '@/components/ui';
import { cn, fmtClock, round } from '@/lib/utils';

const phases = [
  { from: 0, to: 5, name: 'Stabilize', color: '#3b82f6', todo: 'Airway, O₂, monitor, glucose, IV/IO access, time the seizure.' },
  { from: 5, to: 20, name: 'Benzodiazepine', color: '#f59e0b', todo: 'First benzo at 5 min; second dose 5–10 min later if still seizing. Max 2 doses (count pre-hospital doses).' },
  { from: 20, to: 40, name: 'Second-line', color: '#ef4444', todo: 'One of levetiracetam, fosphenytoin or valproate, equally effective (ESETT). Do not wait past 20 min.' },
  { from: 40, to: 60, name: 'Refractory', color: '#8b5cf6', todo: 'Intubate, continuous midazolam or propofol (or ketamine), EEG, ICU.' },
];

export default function SeizureClock() {
  const [kg, setKg] = useState(15);
  const [sec, setSec] = useState(0);
  const [run, setRun] = useState(false);
  const [speed, setSpeed] = useState<'1' | '10' | '30'>('10');
  const [benzos, setBenzos] = useState<number[]>([]);
  const [second, setSecond] = useState<number | null>(null);
  const [glucose, setGlucose] = useState<number | null>(null);
  const [log, setLog] = useState<{ t: number; text: string; tone: 'green' | 'amber' | 'red' }[]>([]);
  const ref = useRef<number>();

  useEffect(() => {
    if (!run) return;
    ref.current = window.setInterval(() => setSec((s) => Math.min(3600, s + Number(speed))), 1000);
    return () => window.clearInterval(ref.current);
  }, [run, speed]);

  const min = sec / 60;
  const phase = phases.find((p) => min >= p.from && min < p.to) ?? phases[3];
  const add = (text: string, tone: 'green' | 'amber' | 'red') => setLog((l) => [{ t: sec, text, tone }, ...l]);

  const benzoDose = kg >= 40 ? 'Midazolam 10 mg IM' : kg >= 13 ? 'Midazolam 5 mg IM' : `Midazolam ${round(Math.min(0.2 * kg, 10), 1)} mg IN or ${round(Math.min(0.3 * kg, 10), 1)} mg buccal`;
  const ivBenzo = `Lorazepam ${round(Math.min(0.1 * kg, 4), 1)} mg IV`;

  const giveBenzo = () => {
    if (benzos.length >= 2) { add('Third benzodiazepine: more respiratory depression, no extra benefit. Move to second-line.', 'red'); return; }
    const last = benzos[benzos.length - 1];
    if (min < 4 && benzos.length === 0) add(`Benzo at ${fmtClock(sec)}: early is fine if the seizure is clearly ongoing.`, 'green');
    else if (benzos.length === 1 && last !== undefined && sec - last < 300) add('Second benzo under 5 min after the first: give the first time to work.', 'amber');
    else add(`Benzodiazepine ${benzos.length + 1} at ${fmtClock(sec)}.`, min <= 10 || benzos.length === 1 ? 'green' : 'amber');
    setBenzos((b) => [...b, sec]);
  };
  const giveSecond = () => {
    if (second !== null) return;
    setSecond(sec);
    add(min <= 20 ? `Second-line at ${fmtClock(sec)}: on time.` : `Second-line at ${fmtClock(sec)}: late. Benzo-resistant seizures get harder to stop every minute.`, min <= 20 ? 'green' : 'red');
  };
  const reset = () => { setRun(false); setSec(0); setBenzos([]); setSecond(null); setGlucose(null); setLog([]); };

  const r = 70, c = 2 * Math.PI * r;
  const frac = Math.min(1, min / 60);

  return (
    <div className="space-y-4">
      <Slider label="Weight" value={kg} min={3} max={100} step={kg < 20 ? 0.5 : 1} unit="kg" onChange={setKg} />
      <div className="grid items-center gap-4 md:grid-cols-[180px_1fr]">
        <svg viewBox="0 0 180 180" className="mx-auto w-44" aria-label="Seizure clock">
          {phases.map((p) => {
            const a0 = (p.from / 60) * 2 * Math.PI - Math.PI / 2, a1 = (p.to / 60) * 2 * Math.PI - Math.PI / 2;
            return <path key={p.name} d={`M${90 + 80 * Math.cos(a0)} ${90 + 80 * Math.sin(a0)} A80 80 0 0 1 ${90 + 80 * Math.cos(a1)} ${90 + 80 * Math.sin(a1)}`} stroke={p.color} strokeWidth={8} fill="none" opacity={0.35} />;
          })}
          <circle cx={90} cy={90} r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth={10} />
          <circle cx={90} cy={90} r={r} fill="none" stroke={phase.color} strokeWidth={10} strokeDasharray={`${c * frac} ${c}`} transform="rotate(-90 90 90)" strokeLinecap="round" className="transition-all" />
          {benzos.map((b, i) => { const a = (b / 3600) * 2 * Math.PI - Math.PI / 2; return <circle key={i} cx={90 + r * Math.cos(a)} cy={90 + r * Math.sin(a)} r={5} fill="#f59e0b" stroke="white" />; })}
          {second !== null && (() => { const a = (second / 3600) * 2 * Math.PI - Math.PI / 2; return <circle cx={90 + r * Math.cos(a)} cy={90 + r * Math.sin(a)} r={5} fill="#ef4444" stroke="white" />; })()}
          <text x={90} y={88} textAnchor="middle" fontSize={26} fontWeight={700} fill="currentColor" className="kbd-num">{fmtClock(sec)}</text>
          <text x={90} y={108} textAnchor="middle" fontSize={11} fill={phase.color}>{phase.name}</text>
        </svg>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant={run ? 'outline' : 'critical'} onClick={() => setRun((x) => !x)}>{run ? 'Pause' : sec ? 'Resume' : 'Seizure starts'}</Button>
            <Button variant="ghost" onClick={reset}>Reset</Button>
            <Segmented size="sm" value={speed} onChange={setSpeed} options={[{ value: '1', label: '1×' }, { value: '10', label: '10×' }, { value: '30', label: '30×' }]} />
          </div>
          <Callout tone="blue" title={`Now: ${phase.name}`}>{phase.todo}</Callout>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Button variant="outline" onClick={() => { setGlucose(sec); add(glucose === null ? `Glucose checked at ${fmtClock(sec)}.` : 'Glucose already checked.', glucose === null && min <= 5 ? 'green' : 'amber'); }}>Check glucose</Button>
            <Button variant="soft" onClick={giveBenzo}>Give benzo ({benzos.length}/2)</Button>
            <Button variant="soft" onClick={giveSecond} disabled={second !== null}>Give second-line</Button>
          </div>
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="rounded-lg border p-3 text-sm">
          <div className="mb-1 font-semibold">Doses for {kg} kg</div>
          <ul className="space-y-0.5">
            <li><Chip tone="amber">No IV</Chip> {benzoDose}</li>
            <li><Chip tone="amber">IV</Chip> {ivBenzo}, or diazepam {round(Math.min(0.2 * kg, 10), 1)} mg</li>
            <li><Chip tone="red">2nd</Chip> Levetiracetam {Math.round(Math.min(60 * kg, 4500))} mg</li>
            <li><Chip tone="red">2nd</Chip> Fosphenytoin {Math.round(Math.min(20 * kg, 1500))} mg PE</li>
            <li><Chip tone="red">2nd</Chip> Valproate {Math.round(Math.min(40 * kg, 3000))} mg (avoid: liver disease, mitochondrial disease, under 2 y, pregnancy)</li>
            <li><Chip tone="blue">Low glucose</Chip> D10 {Math.round(Math.min(5 * kg, 250))} mL ({kg < 50 ? '5 mL/kg' : '250 mL'})</li>
          </ul>
        </div>
        <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border p-2 text-sm">
          {log.length === 0 && <div className="text-muted-foreground">Start the clock, then act. Feedback appears here.</div>}
          {log.map((l, i) => (
            <div key={i} className={cn('flex gap-2', i === 0 && 'pop')}><span className="kbd-num w-10 shrink-0 text-muted-foreground">{fmtClock(l.t)}</span><Chip tone={l.tone} className="h-fit shrink-0">{l.tone === 'green' ? 'ok' : l.tone === 'amber' ? 'hmm' : 'late'}</Chip><span>{l.text}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
