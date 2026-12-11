import { useState } from 'react';
import { Callout, Slider, Segmented, Toggle } from '@/components/ui';

/** FMC-to-device decision for STEMI: primary PCI vs fibrinolysis-then-transfer. */
export default function ReperfusionPlanner() {
  const [site, setSite] = useState<'pci' | 'non'>('non');
  const [transfer, setTransfer] = useState(70);
  const [door, setDoor] = useState(20);
  const [onset, setOnset] = useState(3);
  const [contra, setContra] = useState(false);
  const [shock, setShock] = useState(false);

  const pciTime = site === 'pci' ? door + 45 : door + transfer + 30;
  const limit = site === 'pci' ? 90 : 120;
  const pciOk = pciTime <= limit;

  let plan: { tone: 'green' | 'amber' | 'red'; title: string; body: string };
  if (shock) {
    plan = { tone: 'red', title: 'Transfer for primary PCI regardless of delay', body: 'Cardiogenic shock or acute severe heart failure: emergency angiography and revascularization beat fibrinolysis, even late. Start transfer now.' };
  } else if (onset > 12) {
    plan = { tone: 'amber', title: 'Beyond 12 h: PCI only if ongoing ischemia', body: 'Fibrinolysis is not indicated after 12 h. Primary PCI if pain, instability or arrhythmia continue; otherwise stable patients go for angiography during the admission.' };
  } else if (pciOk) {
    plan = { tone: 'green', title: 'Primary PCI', body: `Predicted first-contact-to-device ${pciTime} min, inside the ${limit}-min target. Give aspirin, a P2Y12 inhibitor and heparin; skip fibrinolysis.` };
  } else if (contra) {
    plan = { tone: 'amber', title: 'Transfer for PCI despite the delay', body: 'Fibrinolysis is contraindicated, so PCI is the only reperfusion option. Every 30 min of delay raises mortality: shorten the transfer however you can.' };
  } else {
    plan = { tone: 'red', title: 'Fibrinolysis within 30 min, then transfer', body: `PCI would take ~${pciTime} min (> 120). Give weight-based tenecteplase, clopidogrel (300 mg; 75 mg if > 75 y) and anticoagulation (enoxaparin with no IV bolus and 0.75 mg/kg if ≥ 75 y), then transfer for angiography within 2–24 h, or immediately if reperfusion fails (< 50% ST resolution at 60–90 min).` };
  }

  const scale = 180;
  const bar = (v: number) => `${Math.min(100, (v / scale) * 100)}%`;

  return (
    <div className="space-y-4">
      <Segmented value={site} onChange={setSite} options={[{ value: 'pci', label: 'Arrived at a PCI center' }, { value: 'non', label: 'Non-PCI hospital' }]} />
      <div className="grid gap-3 md:grid-cols-3">
        <Slider label="Door-in to decision" value={door} min={5} max={60} step={5} unit="min" onChange={setDoor} />
        {site === 'non' && <Slider label="Transport to cath lab" value={transfer} min={15} max={180} step={5} unit="min" onChange={setTransfer} />}
        <Slider label="Symptom onset" value={onset} min={0.5} max={24} step={0.5} unit="h ago" onChange={setOnset} />
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <Toggle checked={contra} onChange={setContra} label="Absolute contraindication to fibrinolysis" />
        <Toggle checked={shock} onChange={setShock} label="Cardiogenic shock or acute severe heart failure" />
      </div>
      <div className="space-y-2">
        <div className="text-sm font-medium">Predicted first-contact-to-device: <span className="kbd-num">{pciTime} min</span></div>
        <div className="relative h-7 overflow-hidden rounded-md bg-muted">
          <div className={`h-full transition-all ${pciOk ? 'bg-emerald-500/70' : 'bg-red-500/70'}`} style={{ width: bar(pciTime) }} />
          {[30, 90, 120].map((m) => (
            <div key={m} className="absolute inset-y-0 border-l-2 border-dashed border-foreground/60" style={{ left: bar(m) }}>
              <span className="absolute -top-0.5 left-1 text-[10px] font-semibold">{m}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[11px] text-muted-foreground"><span>0</span><span>30 lysis · 90 PCI center · 120 with transfer</span><span>{scale} min</span></div>
      </div>
      <Callout tone={plan.tone} title={plan.title}>{plan.body}</Callout>
    </div>
  );
}
