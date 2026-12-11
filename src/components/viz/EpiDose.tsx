import { useState } from 'react';
import { Callout, Segmented, Slider, Stat } from '@/components/ui';
import { round } from '@/lib/utils';

export default function EpiDose() {
  const [kg, setKg] = useState(20);
  const [who, setWho] = useState<'child' | 'adult'>('child');
  const cap = who === 'adult' ? 0.5 : 0.3;
  const raw = 0.01 * kg;
  const dose = round(Math.min(raw, cap), 2);
  const ml = dose; // 1 mg/mL
  const capped = raw > cap;

  const auto = kg < 7.5 ? 'Below 7.5 kg: draw up 0.01 mg/kg from the vial' : kg < 15 ? '0.1 mg auto-injector (7.5–15 kg), or 0.15 mg if 0.1 mg is unavailable' : kg < 25 ? '0.15 mg auto-injector' : kg < 30 ? '0.15 mg, or 0.3 mg is reasonable from 25 kg' : '0.3 mg auto-injector';
  const nasal = kg >= 30 ? '2 mg nasal spray (≥ 30 kg)' : kg >= 15 ? '1 mg nasal spray (15–< 30 kg, age 4 or older)' : 'Not approved under 15 kg or under age 4';
  const infusion = who === 'child' ? `Start 0.05–0.1 mcg/kg/min = ${round(0.05 * kg, 2)}–${round(0.1 * kg, 2)} mcg/min, titrate` : '1–10 mcg/min, titrated to BP and symptoms';

  // Syringe: 1 mL barrel
  const fill = Math.min(1, ml) * 160;

  return (
    <div className="space-y-4">
      <div className="grid items-end gap-3 md:grid-cols-[1fr_auto]">
        <Slider label="Weight" value={kg} min={3} max={120} step={kg < 30 ? 0.5 : 1} unit="kg" onChange={setKg} />
        <Segmented value={who} onChange={setWho} options={[{ value: 'child', label: 'Child' }, { value: 'adult', label: 'Adult / adolescent' }]} />
      </div>
      <div className="grid items-center gap-4 md:grid-cols-[1fr_220px]">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="IM dose" value={dose} unit="mg" tone="red" />
          <Stat label="Volume of 1 mg/mL" value={ml} unit="mL" />
          <Stat label="Repeat" value="5–15" unit="min" />
          <Stat label="Max single dose" value={cap} unit="mg" />
        </div>
        <svg viewBox="0 0 220 70" className="w-full" aria-label="Syringe fill">
          <rect x={20} y={20} width={170} height={30} rx={4} fill="none" stroke="currentColor" strokeOpacity={0.5} />
          <rect x={25} y={24} width={fill} height={22} rx={2} fill="#ef4444" fillOpacity={0.7} className="transition-all duration-500" />
          <rect x={190} y={31} width={22} height={8} fill="currentColor" fillOpacity={0.4} />
          <rect x={4} y={28} width={16} height={14} fill="currentColor" fillOpacity={0.3} />
          {[0, 0.25, 0.5, 0.75, 1].map((m) => (
            <g key={m}>
              <line x1={25 + m * 160} x2={25 + m * 160} y1={20} y2={28} stroke="currentColor" />
              <text x={25 + m * 160} y={62} fontSize={8} textAnchor="middle" fill="currentColor">{m}</text>
            </g>
          ))}
          <text x={110} y={12} fontSize={9} textAnchor="middle" fill="currentColor">mL in a 1 mL syringe</text>
        </svg>
      </div>
      {capped && <Callout tone="amber">0.01 mg/kg would be {round(raw, 2)} mg; the dose is capped at {cap} mg.</Callout>}
      <div className="grid gap-2 md:grid-cols-3">
        <Callout tone="blue" title="Auto-injector">{auto}</Callout>
        <Callout tone="blue" title="Intranasal epinephrine">{nasal}</Callout>
        <Callout tone="violet" title="Refractory: IV infusion">{infusion}. Start after 2 IM doses fail; never give IV boluses outside arrest.</Callout>
      </div>
      <p className="text-xs text-muted-foreground">Glucagon for patients on beta-blockers who don't respond: 20–30 mcg/kg (max 1 mg) child, 1–5 mg adult IV over 5 min. Antihistamines and steroids treat skin symptoms only; steroids do not prevent biphasic reactions.</p>
    </div>
  );
}
