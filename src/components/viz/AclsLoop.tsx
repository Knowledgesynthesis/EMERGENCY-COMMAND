import { useState } from 'react';
import { Button, Callout, Chip, Segmented, Slider } from '@/components/ui';
import { Waveform, type Rhythm } from './Waveform';
import { cn, fmtClock, round } from '@/lib/utils';

type Scenario = 'vf' | 'pea' | 'asystole';
interface Ev { t: number; text: string; tone: 'green' | 'amber' | 'red' | 'gray' }

const hsts = [
  { id: 'hypoxia', label: 'Hypoxia' }, { id: 'hypovolemia', label: 'Hypovolemia' }, { id: 'h-ion', label: 'Acidosis' },
  { id: 'hyperk', label: 'Hyper/hypokalemia' }, { id: 'hypothermia', label: 'Hypothermia' }, { id: 'tension', label: 'Tension pneumothorax' },
  { id: 'tamponade', label: 'Tamponade' }, { id: 'toxins', label: 'Toxins' }, { id: 'pe', label: 'Pulmonary thrombosis' }, { id: 'mi', label: 'Coronary thrombosis' },
];

const scenarioText: Record<Scenario, { story: string; cause: string; clue: string }> = {
  vf: { story: 'A 58-year-old collapses in the waiting room. No pulse, agonal breathing.', cause: 'mi', clue: 'Pre-arrest ECG showed anterior ST elevation.' },
  pea: { story: 'A 64-year-old on dialysis, missed two sessions, becomes unresponsive. Organized rhythm on the monitor, no pulse.', cause: 'hyperk', clue: 'Wide QRS, peaked T waves before arrest.' },
  asystole: { story: 'A 30-year-old pulled from a river after 20 minutes. Core temperature 28 °C.', cause: 'hypothermia', clue: 'Cold to touch; rewarming may restore a shockable rhythm.' },
};

export default function AclsLoop() {
  const [scenario, setScenario] = useState<Scenario>('vf');
  const [peds, setPeds] = useState(false);
  const [kg, setKg] = useState(20);
  const [t, setT] = useState(0);
  const [rhythm, setRhythm] = useState<Rhythm>('vf');
  const [cpr, setCpr] = useState(false);
  const [shocks, setShocks] = useState(0);
  const [lastEpi, setLastEpi] = useState<number | null>(null);
  const [epis, setEpis] = useState(0);
  const [antiarr, setAntiarr] = useState(0);
  const [fixed, setFixed] = useState(false);
  const [rosc, setRosc] = useState(false);
  const [log, setLog] = useState<Ev[]>([]);
  const [cycles, setCycles] = useState(0);

  const shockable = rhythm === 'vf';
  const add = (text: string, tone: Ev['tone'], at = t) => setLog((l) => [{ t: at, text, tone }, ...l]);

  const reset = (s: Scenario = scenario) => {
    setScenario(s); setT(0); setRhythm(s === 'vf' ? 'vf' : s === 'pea' ? 'pea' : 'asystole'); setCpr(false); setShocks(0);
    setLastEpi(null); setEpis(0); setAntiarr(0); setFixed(false); setRosc(false); setLog([]); setCycles(0);
  };

  const joules = peds
    ? shocks === 0 ? `${round(Math.min(2 * kg, 200))} J (2 J/kg)` : `${round(Math.min(4 * kg, 200))} J (4 J/kg; later shocks ≥ 4, max 10 J/kg or adult dose)`
    : '200 J biphasic (or device maximum)';
  const epiDose = peds ? `${round(Math.min(0.01 * kg, 1), 2)} mg (0.1 mL/kg of 0.1 mg/mL)` : '1 mg';
  const amioDose = peds ? `${round(Math.min(5 * kg, antiarr === 0 ? 300 : 150))} mg (5 mg/kg)` : antiarr === 0 ? '300 mg' : '150 mg';

  const startCpr = () => {
    if (cpr) return;
    setCpr(true);
    add(t <= 10 ? 'CPR started immediately: push hard (5–6 cm adult, 1/3 chest depth child), 100–120/min, full recoil.' : `CPR started at ${fmtClock(t)}: every second without compressions lowers survival.`, t <= 10 ? 'green' : 'red');
    setT((x) => x + 5);
  };

  const shock = () => {
    if (rosc) return;
    if (!shockable) { add('Shocking asystole or PEA does nothing and stops compressions. Shock only VF / pulseless VT.', 'red'); return; }
    setShocks((n) => n + 1);
    add(`Shock ${shocks + 1}: ${joules}. Resume compressions immediately; no pulse check.`, shocks === 0 && t <= 120 ? 'green' : 'gray');
    setT((x) => x + 5);
  };

  const epi = () => {
    if (rosc) return;
    const since = lastEpi === null ? null : t - lastEpi;
    let tone: Ev['tone'] = 'green';
    let note = '';
    if (since !== null && since < 180) { tone = 'red'; note = ' Too soon: every 3–5 min.'; }
    else if (shockable && shocks < 2 && epis === 0) { tone = 'amber'; note = ' In VF, epinephrine comes after the 2nd shock; shocks first.'; }
    else if (!shockable && epis === 0) note = ' Early epinephrine in non-shockable arrest: right call.';
    add(`Epinephrine ${epiDose} IV/IO.${note}`, tone);
    setLastEpi(t); setEpis((n) => n + 1); setT((x) => x + 10);
  };

  const amio = () => {
    if (rosc) return;
    if (!shockable) { add('Antiarrhythmics are for shock-refractory VF/pVT only.', 'red'); return; }
    if (antiarr >= 2) { add('Amiodarone maximum reached (300 + 150 mg).', 'amber'); return; }
    add(`Amiodarone ${amioDose} (or lidocaine ${peds ? `${round(kg)} mg, 1 mg/kg` : '1–1.5 mg/kg'}).${shocks < 3 && antiarr === 0 ? ' Usually after the 3rd shock.' : ''}`, shocks >= 3 || antiarr > 0 ? 'green' : 'amber');
    setAntiarr((n) => n + 1); setT((x) => x + 10);
  };

  const treat = (id: string) => {
    const right = id === scenarioText[scenario].cause;
    if (right) {
      setFixed(true);
      const what: Record<string, string> = { mi: 'Cath lab activated for post-ROSC PCI; continue the algorithm.', hyperk: 'Calcium chloride 1 g (20 mg/kg child), sodium bicarbonate 50 mEq, insulin with dextrose once circulation returns.', hypothermia: 'Active internal rewarming; ECMO if available. Nobody is dead until warm and dead.' };
      add(`Treated ${hsts.find((h) => h.id === id)!.label}. ${what[id] ?? ''}`, 'green');
    } else add(`Treated ${hsts.find((h) => h.id === id)!.label}: no clues for this cause here.`, 'gray');
    setT((x) => x + 15);
  };

  const cycle = () => {
    if (rosc) return;
    if (!cpr) { add('Start compressions first.', 'red'); return; }
    const end = t + 120;
    setT(end);
    setCycles((c) => c + 1);
    // Rhythm evolution
    let next: Rhythm = rhythm;
    let gotRosc = false;
    if (scenario === 'vf') {
      if (shocks >= 3 && antiarr >= 1 && epis >= 1) gotRosc = true;
      else if (shocks >= 2 && rhythm === 'vf') next = 'vf';
    } else if (scenario === 'pea') {
      if (fixed && epis >= 1) gotRosc = true;
    } else if (scenario === 'asystole') {
      if (fixed && cycles >= 1) next = 'vf';
    }
    if (scenario === 'asystole' && next === 'vf' && rhythm === 'vf' && shocks >= 1 && epis >= 1) gotRosc = true;
    if (gotRosc) {
      setRosc(true); setRhythm('sinus');
      add('Rhythm check (< 10 s): organized rhythm with a pulse. ROSC. EtCO₂ jumped to 42. Post-arrest care: SpO₂ 92–98%, MAP ≥ 65, 12-lead ECG, temperature control (prevent fever), avoid hypotension.', 'green', end);
    } else {
      setRhythm(next);
      add(`2 min done. Rhythm check (< 10 s): ${next === 'vf' ? 'VF' : next === 'pea' ? 'PEA' : 'asystole'}. Swap compressors.`, 'gray', end);
    }
    if (lastEpi !== null && end - lastEpi > 300 && !gotRosc) add('Epinephrine is overdue (> 5 min).', 'amber', end);
  };

  const sc = scenarioText[scenario];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Segmented value={scenario} onChange={(s) => reset(s)} options={[{ value: 'vf', label: 'VF' }, { value: 'pea', label: 'PEA' }, { value: 'asystole', label: 'Asystole' }]} />
        <Segmented size="sm" value={peds ? 'p' : 'a'} onChange={(v) => setPeds(v === 'p')} options={[{ value: 'a', label: 'Adult' }, { value: 'p', label: 'Child' }]} />
        {peds && <div className="w-48"><Slider label="Weight" value={kg} min={3} max={60} unit="kg" onChange={setKg} /></div>}
      </div>
      <Callout tone="red" title={sc.story}>{sc.clue}</Callout>
      <div className="rounded-xl bg-slate-950 p-3 text-emerald-400">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">{rosc ? 'Sinus, pulse present' : rhythm === 'vf' ? 'Ventricular fibrillation' : rhythm === 'pea' ? 'Organized rhythm, no pulse (PEA)' : 'Asystole'}</span>
          <span className="kbd-num text-white">{fmtClock(t)}</span>
        </div>
        <div className="h-16"><Waveform rhythm={rosc ? "sinus" : rhythm} hr={rosc ? 96 : rhythm === "pea" ? 48 : 0} width={600} height={70} /></div>
        <div className="flex gap-2 text-[11px] text-slate-300">
          <span>Shocks {shocks}</span><span>Epi {epis}</span><span>Antiarrhythmic {antiarr}</span><span>Cycles {cycles}</span>
          {cpr && !rosc && <span className="blink text-amber-300">CPR in progress</span>}
        </div>
      </div>
      {!rosc ? (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-6">
          <Button variant="critical" onClick={startCpr} disabled={cpr}>Start CPR</Button>
          <Button variant="critical" onClick={shock}>Shock</Button>
          <Button variant="soft" onClick={epi}>Epinephrine</Button>
          <Button variant="soft" onClick={amio}>Amiodarone</Button>
          <Button onClick={cycle} className="col-span-2">2 min CPR → rhythm check</Button>
        </div>
      ) : (
        <Button onClick={() => reset()}>Run again</Button>
      )}
      {!rosc && (
        <div>
          <div className="mb-1 text-xs font-semibold text-muted-foreground">Treat a reversible cause (H's and T's)</div>
          <div className="flex flex-wrap gap-1.5">
            {hsts.map((h) => (
              <button key={h.id} onClick={() => treat(h.id)} className={cn('chip border hover:bg-accent', fixed && h.id === sc.cause && 'border-emerald-500 bg-emerald-500/15')}>{h.label}</button>
            ))}
          </div>
        </div>
      )}
      <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border p-2 text-sm">
        {log.length === 0 && <div className="text-muted-foreground">Everything you do is time-stamped and graded here.</div>}
        {log.map((l, i) => (
          <div key={i} className={cn('flex gap-2', i === 0 && 'pop')}>
            <span className="kbd-num w-10 shrink-0 text-muted-foreground">{fmtClock(l.t)}</span>
            <Chip tone={l.tone} className="h-fit shrink-0">{l.tone === 'green' ? 'good' : l.tone === 'red' ? 'error' : l.tone === 'amber' ? 'timing' : 'info'}</Chip>
            <span>{l.text}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Doses per AHA 2025 adult and pediatric advanced life support. Watch EtCO₂: under 10 mmHg after 20 min of good CPR predicts poor outcome; a sudden rise suggests ROSC.</p>
    </div>
  );
}
