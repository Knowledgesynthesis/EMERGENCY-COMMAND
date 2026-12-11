import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import type { VisualKey } from '@/content/modules';
import { Panel } from '@/components/ui';

export const visualMeta: Record<VisualKey, { title: string; subtitle: string; module: string; load: LazyExoticComponent<ComponentType> }> = {
  ecg: { title: 'ECG reader', subtitle: 'Find the occluded artery from the leads that light up, then test yourself.', module: 'acs', load: lazy(() => import('@/components/viz/EcgExplorer')) },
  reperfusion: { title: 'Reperfusion planner', subtitle: 'Primary PCI or fibrinolysis? Move the transfer time and watch the plan change.', module: 'acs', load: lazy(() => import('@/components/viz/ReperfusionPlanner')) },
  strokeTriage: { title: 'Stroke decision map', subtitle: 'Set the clock, the deficit and the scan; see who gets lysis and thrombectomy.', module: 'stroke', load: lazy(() => import('@/components/viz/StrokeTriage')) },
  brainMap: { title: 'Arterial territory map', subtitle: 'Link deficits to vessels, then localize lesions yourself.', module: 'stroke', load: lazy(() => import('@/components/viz/BrainMap')) },
  shockSim: { title: 'Septic shock simulator', subtitle: 'Resuscitate a 70 kg patient in real decisions; you are graded on the bundle.', module: 'sepsis', load: lazy(() => import('@/components/viz/ShockSim')) },
  shockQuadrant: { title: 'Shock type finder', subtitle: 'Bedside exam and ultrasound place the patient on the shock map.', module: 'sepsis', load: lazy(() => import('@/components/viz/ShockQuadrant')) },
  anaCriteria: { title: 'Is it anaphylaxis?', subtitle: 'Tap the systems involved; the WAO criteria decide.', module: 'anaphylaxis', load: lazy(() => import('@/components/viz/AnaCriteria')) },
  epiDose: { title: 'Epinephrine dose finder', subtitle: 'Weight to mg, mL, auto-injector and nasal spray.', module: 'anaphylaxis', load: lazy(() => import('@/components/viz/EpiDose')) },
  seizureClock: { title: 'Status epilepticus clock', subtitle: 'Run the clock and treat on time; doses update with weight.', module: 'seizure', load: lazy(() => import('@/components/viz/SeizureClock')) },
  abdomenMap: { title: 'Abdominal pain map', subtitle: "Tap where it hurts; the can't-miss list adapts to the patient.", module: 'abdomen', load: lazy(() => import('@/components/viz/AbdomenMap')) },
  hemorrhage: { title: 'Hemorrhage simulator', subtitle: 'Drain the blood volume and watch the vital signs lie, then catch up.', module: 'trauma', load: lazy(() => import('@/components/viz/HemorrhageSim')) },
  primarySurvey: { title: 'Primary survey sequence', subtitle: 'Put xABCDE in order under pressure.', module: 'trauma', load: lazy(() => import('@/components/viz/PrimarySurvey')) },
  gcs: { title: 'GCS builder', subtitle: 'Score it component by component, adult or pre-verbal.', module: 'trauma', load: lazy(() => import('@/components/viz/GcsCalc')) },
  acls: { title: 'Cardiac arrest megacode', subtitle: 'Run VF, PEA or asystole; every action is time-stamped and graded.', module: 'arrest', load: lazy(() => import('@/components/viz/AclsLoop')) },
};

export function Visual({ k, bare = false }: { k: VisualKey; bare?: boolean }) {
  const meta = visualMeta[k];
  const C = meta.load;
  const body = (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-muted" />}>
      <C />
    </Suspense>
  );
  if (bare) return body;
  return (
    <Panel title={meta.title} subtitle={meta.subtitle}>
      {body}
    </Panel>
  );
}
