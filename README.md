# Emergency Command

Interactive training for the first hour of eight time-critical emergencies, built for visual learners and current to the 2025–2026 guidelines.

**Live:** https://emergency-command.vercel.app

## What's inside

| Module | Interactive tools |
|---|---|
| Acute coronary syndrome | 12-lead ECG reader with culprit-artery map and self-test; PCI vs fibrinolysis planner |
| Acute ischemic stroke | Lysis/thrombectomy decision map (time, NIHSS, vessel, ASPECTS, BP, glucose); arterial territory localizer |
| Sepsis and septic shock | Septic shock resuscitation simulator graded on the SSC 2026 bundle; shock-type finder from exam and POCUS |
| Anaphylaxis | WAO criteria body map; weight-based epinephrine finder (IM, auto-injector, intranasal, infusion) |
| Status epilepticus | Running seizure clock with weight-based benzodiazepine and second-line doses |
| Acute abdomen | Region map with can't-miss differentials adapted to pregnancy, age and stability |
| Trauma | xABCDE sequence game; hemorrhage simulator (class, shock index, TXA, MTP); GCS builder |
| Cardiac arrest | VF / PEA / asystole megacode with time-stamped grading, adult and pediatric doses |

Plus: 7 branching cases with a live monitor, a 40-question mastery check (an item counts as mastered after two correct answers in a row), a timed red-flag sprint, spaced review of missed items, and a weight-based dose calculator with caps. Works offline after the first visit and updates itself when a new version is deployed.

## Sources

ACC/AHA ACS 2025 · AHA/ASA acute ischemic stroke 2026 · Surviving Sepsis Campaign 2026 · Phoenix pediatric sepsis criteria · WAO 2020 and AAAAI/ACAAI anaphylaxis practice parameter 2023 · AES 2016 and ESETT · ATLS 11th edition · CRASH-2 · Brain Trauma Foundation · AHA 2025 CPR and ECC. Full list on the Sources page in the app.

For clinician education; check doses against local protocols.

## Development

```bash
npm ci
npm run dev       # http://localhost:5173
npm run build     # type-check + production build
npm run lint
```

React 18, TypeScript, Vite, Tailwind, Zustand, vite-plugin-pwa. Content lives in `src/content/`, interactive tools in `src/components/viz/`.
