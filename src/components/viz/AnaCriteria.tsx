import { useState } from 'react';
import { Callout, Toggle } from '@/components/ui';
import { cn } from '@/lib/utils';

type Sys = 'skin' | 'airway' | 'breathing' | 'circulation' | 'gi';

const systems: { id: Sys; label: string; signs: string; cx: number; cy: number }[] = [
  { id: 'airway', label: 'Upper airway', signs: 'Stridor, hoarse voice, throat tightness, drooling, tongue swelling', cx: 60, cy: 38 },
  { id: 'breathing', label: 'Breathing', signs: 'Wheeze, bronchospasm, dyspnea, hypoxemia', cx: 60, cy: 78 },
  { id: 'circulation', label: 'Circulation', signs: 'Low BP for age, collapse, syncope, incontinence', cx: 44, cy: 96 },
  { id: 'gi', label: 'Severe GI', signs: 'Crampy pain, repetitive vomiting', cx: 72, cy: 118 },
  { id: 'skin', label: 'Skin / mucosa', signs: 'Hives, flushing, itch, lip or eye swelling', cx: 92, cy: 150 },
];

export default function AnaCriteria() {
  const [on, setOn] = useState<Record<Sys, boolean>>({ skin: true, airway: false, breathing: false, circulation: false, gi: false });
  const [allergen, setAllergen] = useState(true);
  const toggle = (k: Sys) => setOn((o) => ({ ...o, [k]: !o[k] }));

  const severe = on.airway || on.breathing || on.circulation;
  const crit1 = on.skin && (severe || on.gi);
  const crit2 = allergen && severe;
  const meets = crit1 || crit2;
  const count = Object.values(on).filter(Boolean).length;

  let title = 'Not anaphylaxis yet';
  let body = 'Isolated skin signs: give an H1 antihistamine, observe, and reassess often. Give epinephrine at the first sign of airway, breathing, circulation or severe GI involvement.';
  let tone: 'green' | 'red' | 'amber' = 'green';
  if (meets) {
    tone = 'red';
    title = crit2 && !on.skin ? 'Anaphylaxis (WAO criterion 2: no skin signs needed)' : 'Anaphylaxis (WAO criterion 1)';
    body = 'Epinephrine IM into the anterolateral thigh now: 0.01 mg/kg of 1 mg/mL, max 0.5 mg adult, 0.3 mg child. Repeat every 5–15 min. Lay flat (or sitting if breathing is hard), legs raised. Two failed IM doses: start an epinephrine infusion.';
  } else if (on.gi && allergen) {
    tone = 'amber';
    title = 'Probable anaphylaxis';
    body = 'Repetitive vomiting or severe abdominal pain after a known allergen counts as systemic involvement for many experts. When in doubt, give epinephrine: it is safe in this dose.';
  }

  return (
    <div className="grid gap-4 md:grid-cols-[200px_1fr]">
      <svg viewBox="0 0 120 220" className="mx-auto w-40 md:w-full" role="img" aria-label="Body systems">
        <circle cx={60} cy={24} r={16} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.3} />
        <path d="M38 48 h44 l10 70 h-12 l-4 -40 v100 h-12 l-4 -60 l-4 60 h-12 v-100 l-4 40 h-12 z" fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.3} />
        {systems.map((s) => (
          <g key={s.id} className="cursor-pointer" onClick={() => toggle(s.id)}>
            <circle cx={s.cx} cy={s.cy} r={on[s.id] ? 10 : 7} fill={on[s.id] ? '#ef4444' : '#94a3b8'} fillOpacity={on[s.id] ? 0.9 : 0.5} className={cn('transition-all', on[s.id] && 'blink')} />
          </g>
        ))}
      </svg>
      <div className="space-y-3">
        <div className="text-sm text-muted-foreground">Tap what the patient has, minutes to hours after exposure.</div>
        <div className="grid gap-1.5 md:grid-cols-2">
          {systems.map((s) => (
            <Toggle key={s.id} checked={on[s.id]} onChange={() => toggle(s.id)} label={<span><span className="font-medium">{s.label}</span><span className="block text-xs text-muted-foreground">{s.signs}</span></span>} />
          ))}
        </div>
        <Toggle checked={allergen} onChange={setAllergen} label="Exposure to a known or highly probable allergen for this patient" />
        <Callout tone={tone} title={title}>{body}</Callout>
        {count === 0 && <p className="text-xs text-muted-foreground">Up to 20% of anaphylaxis has no skin signs, especially with hypotension.</p>}
        <p className="text-xs text-muted-foreground">Low BP in children: SBP &lt; 70 (1–12 months), &lt; 70 + 2 × age (1–10 years), &lt; 90 (11–17 years), or a &gt; 30% drop from baseline.</p>
      </div>
    </div>
  );
}
