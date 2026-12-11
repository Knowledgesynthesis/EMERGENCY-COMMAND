import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type QStat = { right: number; wrong: number; last: number; streak: number };

interface State {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  visited: Record<string, number>;
  markVisited: (id: string) => void;
  quiz: Record<string, QStat>;
  recordAnswer: (qid: string, correct: boolean) => void;
  caseBest: Record<string, number>;
  recordCase: (id: string, score: number) => void;
  drillBest: number;
  recordDrill: (score: number) => void;
  reset: () => void;
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      theme: 'dark',
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      visited: {},
      markVisited: (id) => set((s) => ({ visited: { ...s.visited, [id]: Date.now() } })),
      quiz: {},
      recordAnswer: (qid, correct) =>
        set((s) => {
          const prev = s.quiz[qid] ?? { right: 0, wrong: 0, last: 0, streak: 0 };
          return {
            quiz: {
              ...s.quiz,
              [qid]: { right: prev.right + (correct ? 1 : 0), wrong: prev.wrong + (correct ? 0 : 1), last: Date.now(), streak: correct ? (prev.streak ?? 0) + 1 : 0 },
            },
          };
        }),
      caseBest: {},
      recordCase: (id, score) => set((s) => ({ caseBest: { ...s.caseBest, [id]: Math.max(score, s.caseBest[id] ?? 0) } })),
      drillBest: 0,
      recordDrill: (score) => set((s) => ({ drillBest: Math.max(score, s.drillBest) })),
      reset: () => set({ visited: {}, quiz: {}, caseBest: {}, drillBest: 0 }),
    }),
    { name: 'emergency-command-v2' }
  )
);

/** Mastered = answered right twice in a row. One miss resets it, so weak spots come back in review. */
export function isMastered(s?: QStat) {
  return !!s && (s.streak ?? 0) >= 2;
}
