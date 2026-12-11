import { cn } from '@/lib/utils';
import { Waveform, type Rhythm } from './Waveform';
import type { Vitals } from '@/content/cases';

function Num({ label, value, unit, color, alarm }: { label: string; value: string | number; unit?: string; color: string; alarm?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color }}>{label}</div>
      <div className={cn('kbd-num text-2xl font-bold leading-none md:text-3xl', alarm && 'blink')} style={{ color }}>
        {value}
        {unit && <span className="ml-0.5 text-xs font-medium opacity-70">{unit}</span>}
      </div>
    </div>
  );
}

/** Bedside monitor look: always dark, whatever the app theme. */
export function Monitor({ v }: { v: Vitals }) {
  const map = v.sbp ? Math.round((v.sbp + 2 * v.dbp) / 3) : 0;
  const rhythm: Rhythm = (v.rhythm as Rhythm) ?? (v.hr > 120 ? 'tachy' : 'sinus');
  const arrest = rhythm === 'vf' || rhythm === 'asystole';
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950 p-3 text-white shadow-inner">
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div className="h-16 md:h-20"><Waveform rhythm={rhythm} hr={v.hr} color="#4ade80" /></div>
        <Num label={arrest ? 'Rhythm' : 'HR'} value={arrest ? rhythm.toUpperCase() : v.hr} color="#4ade80" alarm={arrest || v.hr > 140 || v.hr < 45} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3 border-t border-slate-800 pt-3 md:grid-cols-5">
        <Num label="NIBP" value={v.sbp ? `${v.sbp}/${v.dbp}` : '--'} color="#f87171" alarm={!!v.sbp && v.sbp < 90} />
        <Num label="MAP" value={map || '--'} color="#f87171" alarm={!!map && map < 65} />
        <Num label="SpO₂" value={v.spo2 || '--'} unit="%" color="#38bdf8" alarm={!!v.spo2 && v.spo2 < 92} />
        <Num label="RR" value={v.rr || '--'} color="#facc15" />
        {v.etco2 !== undefined ? (
          <Num label="EtCO₂" value={v.etco2} unit="mmHg" color="#e2e8f0" />
        ) : v.temp !== undefined ? (
          <Num label="Temp" value={v.temp.toFixed(1)} unit="°C" color="#e2e8f0" />
        ) : v.gcs !== undefined ? (
          <Num label="GCS" value={v.gcs} color="#e2e8f0" />
        ) : null}
      </div>
    </div>
  );
}
