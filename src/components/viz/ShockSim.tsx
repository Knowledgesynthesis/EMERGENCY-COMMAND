import { useMemo, useState } from 'react';
import { Button, Callout, Chip, Slider, Stat } from '@/components/ui';
import { Monitor } from './Monitor';
import { cn, round } from '@/lib/utils';

interface State {
  t: number; // minutes
  fluids: number; // mL
  ne: number; // mcg/kg/min
  vaso: boolean;
  hydro: number | null; // time given
  abx: number | null;
  cultures: number | null;
  lactateChecks: number[];
  plr: string | null;
  log: string[];
}

const start: State = { t: 0, fluids: 0, ne: 0, vaso: false, hydro: null, abx: null, cultures: null, lactateChecks: [], plr: null, log: ['0 min · 64-year-old, 70 kg, pyelonephritis. Confused, warm peripheries, BP 78/40.'] };

// Simple deterministic physiology. Preload-responsive until ~2 L, overload signs after ~3.5 L.
function physiology(s: State) {
  const responsive = Math.min(s.fluids, 2000);
  const extra = Math.max(0, s.fluids - 2000);
  const sourceControl = s.abx === null ? 0 : Math.max(0, Math.min(1, (s.t - s.abx - 60) / 180));
  const drift = s.abx === null ? Math.max(0, (s.t - 60) / 15) * 1.5 : 0;
  const neEffect = 45 * (1 - Math.exp(-s.ne / 0.18));
  const vasoEffect = s.vaso ? 6 : 0;
  const hydroEffect = s.hydro !== null && s.t - s.hydro >= 60 ? 4 : 0;
  const map = round(52 + (responsive / 500) * 3.5 + extra / 1000 + neEffect + vasoEffect + hydroEffect + sourceControl * 10 - drift);
  const hr = round(128 - (responsive / 500) * 3 - sourceControl * 20 + (s.ne > 0.4 ? 8 : 0) + drift * 1.5);
  const sbp = round(map * 1.45);
  const dbp = round((3 * map - sbp) / 2);
  const spo2 = round(Math.max(82, 96 - Math.max(0, s.fluids - 3500) / 400));
  const lactate = round(Math.max(1.1, 5.2 - (map >= 65 ? (s.t / 60) * 0.9 : 0) - sourceControl * 1.5 + drift * 0.15), 1);
  const responds = s.fluids < 2000;
  return { map, hr, sbp, dbp, spo2, lactate, responds, rr: round(26 - sourceControl * 6 + Math.max(0, s.fluids - 3500) / 500) };
}

export default function ShockSim() {
  const [s, setS] = useState<State>(start);
  const [neDraft, setNeDraft] = useState(0);
  const p = useMemo(() => physiology(s), [s]);
  const over = s.t >= 360 || (p.map >= 65 && s.abx !== null && s.t >= 180);

  const act = (msg: string, patch: Partial<State> = {}, advance = 0) =>
    setS((prev) => ({ ...prev, ...patch, t: prev.t + advance, log: [`${prev.t} min · ${msg}`, ...prev.log] }));

  const bolus = () => {
    const before = physiology(s);
    const next = { ...s, fluids: s.fluids + 500 };
    const after = physiology(next);
    const note = after.map - before.map >= 3 ? `MAP ${before.map} → ${after.map}: fluid-responsive.` : `MAP ${before.map} → ${after.map}: no longer responding.`;
    act(`500 mL balanced crystalloid. ${note}${next.fluids > 3500 ? ' New crackles, SpO₂ falling.' : ''}`, { fluids: next.fluids }, 15);
  };

  const score = useMemo(() => {
    const items: { ok: boolean; text: string }[] = [
      { ok: s.abx !== null && s.abx <= 60, text: 'Antibiotics within 1 h of recognizing septic shock' },
      { ok: s.cultures !== null && (s.abx === null || s.cultures <= s.abx), text: 'Blood cultures before antibiotics (without delaying them)' },
      { ok: s.fluids >= 1000 && s.fluids <= 3000, text: 'Fluid given in measured boluses, stopped when no longer responsive' },
      { ok: s.ne > 0 || p.map >= 65, text: 'Norepinephrine started if MAP stays < 65 after initial fluid (a peripheral line is fine)' },
      { ok: p.map >= 65, text: 'MAP ≥ 65 mmHg reached' },
      { ok: s.lactateChecks.length >= 2, text: 'Lactate re-measured to guide resuscitation' },
      { ok: !(s.ne >= 0.25 && !s.vaso), text: 'Vasopressin added when norepinephrine ≥ 0.25 mcg/kg/min' },
      { ok: !(s.ne >= 0.25 && s.hydro === null), text: 'Hydrocortisone 200 mg/day considered for ongoing vasopressor need' },
      { ok: s.fluids <= 4000, text: 'No fluid overload' },
    ];
    return items;
  }, [s, p.map]);

  return (
    <div className="space-y-3">
      <Monitor v={{ hr: p.hr, sbp: p.sbp, dbp: p.dbp, rr: p.rr, spo2: p.spo2, temp: 39.2, rhythm: p.hr > 110 ? 'tachy' : 'sinus' }} />
      <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
        <Stat label="Clock" value={`${s.t}`} unit="min" />
        <Stat label="MAP" value={p.map} unit="mmHg" tone={p.map >= 65 ? 'green' : 'red'} />
        <Stat label="Fluids" value={round(s.fluids / 1000, 1)} unit="L" tone={s.fluids > 3500 ? 'red' : undefined} />
        <Stat label="Norepi" value={s.ne} unit="mcg/kg/min" />
        <Stat label="Lactate" value={s.lactateChecks.length ? p.lactate : '—'} unit="mmol/L" />
      </div>
      {!over ? (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => act('Blood cultures × 2 drawn.', { cultures: s.t }, 5)} disabled={s.cultures !== null}>Blood cultures</Button>
              <Button variant="critical" onClick={() => act('Broad-spectrum antibiotics given (e.g. ceftriaxone ± per local resistance).', { abx: s.t }, 5)} disabled={s.abx !== null}>Antibiotics</Button>
              <Button variant="outline" onClick={() => act(`Lactate ${p.lactate} mmol/L.`, { lactateChecks: [...s.lactateChecks, p.lactate] }, 5)}>Check lactate</Button>
              <Button variant="outline" onClick={() => act(`Passive leg raise: ${p.responds ? 'pulse pressure rises 14%: responsive' : 'no change: not responsive'}.`, { plr: p.responds ? 'yes' : 'no' }, 5)}>Passive leg raise</Button>
              <Button onClick={bolus}>500 mL bolus</Button>
              <Button variant="outline" onClick={() => act('Waited 15 min.', {}, 15)}>Wait 15 min</Button>
            </div>
          </div>
          <div className="space-y-2 rounded-lg border p-3">
            <Slider label="Norepinephrine" value={neDraft} min={0} max={1} step={0.02} unit="mcg/kg/min" onChange={setNeDraft} />
            <div className="text-xs text-muted-foreground">= {round(neDraft * 70 * 60 / 1000, 1)} mg/h at 70 kg</div>
            <Button size="sm" onClick={() => act(`Norepinephrine set to ${neDraft} mcg/kg/min.`, { ne: neDraft }, 10)} disabled={neDraft === s.ne}>Set infusion</Button>
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="soft" onClick={() => act('Vasopressin 0.03 U/min added.', { vaso: true }, 5)} disabled={s.vaso}>Add vasopressin</Button>
              <Button size="sm" variant="soft" onClick={() => act('Hydrocortisone 50 mg IV q6h started.', { hydro: s.t }, 5)} disabled={s.hydro !== null}>Hydrocortisone</Button>
            </div>
          </div>
        </div>
      ) : (
        <Callout tone={p.map >= 65 ? 'green' : 'red'} title={p.map >= 65 ? `Stabilized at ${s.t} min` : 'Six hours elapsed'}>
          <ul className="space-y-1">
            {score.map((x) => (
              <li key={x.text} className="flex gap-2"><Chip tone={x.ok ? 'green' : 'red'}>{x.ok ? '✓' : '✗'}</Chip>{x.text}</li>
            ))}
          </ul>
          <Button className="mt-3" size="sm" onClick={() => { setS(start); setNeDraft(0); }}>Run again</Button>
        </Callout>
      )}
      <div className="max-h-40 overflow-y-auto rounded-lg border bg-muted/30 p-2 text-xs">
        {s.log.map((l, i) => <div key={i} className={cn(i === 0 && 'pop font-medium')}>{l}</div>)}
      </div>
      <p className="text-xs text-muted-foreground">Teaching model, not a physiology engine. It rewards the SSC 2026 bundle: antibiotics within 1 h in shock, cultures first, measured fluid with reassessment, early norepinephrine to MAP ≥ 65, vasopressin and hydrocortisone as norepinephrine climbs.</p>
    </div>
  );
}
