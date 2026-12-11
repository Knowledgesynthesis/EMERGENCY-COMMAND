import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import Home from '@/pages/Home';

const ModulePage = lazy(() => import('@/pages/ModulePage'));
const Lab = lazy(() => import('@/pages/Lab'));
const Cases = lazy(() => import('@/pages/Cases'));
const Drill = lazy(() => import('@/pages/Drill'));
const Doses = lazy(() => import('@/pages/Doses'));
const Sources = lazy(() => import('@/pages/Sources'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const Loading = () => <div className="h-64 animate-pulse rounded-xl bg-muted" />;

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="learn/:id" element={<ModulePage />} />
            <Route path="lab" element={<Lab />} />
            <Route path="lab/:tool" element={<Lab />} />
            <Route path="cases" element={<Cases />} />
            <Route path="cases/:id" element={<Cases />} />
            <Route path="drill" element={<Drill />} />
            <Route path="doses" element={<Doses />} />
            <Route path="sources" element={<Sources />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
