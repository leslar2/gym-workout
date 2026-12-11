import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import DemoLab from './pages/DemoLab';
import ExerciseLibrary from './pages/ExerciseLibrary';
import MyWorkout from './pages/MyWorkout';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import Progress from './pages/Progress';
import WorkoutSession from './pages/WorkoutSession';

const NAV_KEY = 'ironpulse:nav-collapsed';

function useCollapsedNav() {
  // default: collapsed on tablets, expanded on desktop; user choice is remembered
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem(NAV_KEY);
    if (saved !== null) return saved === '1';
    return window.innerWidth < 1280;
  });
  useEffect(() => {
    localStorage.setItem(NAV_KEY, collapsed ? '1' : '0');
  }, [collapsed]);
  return [collapsed, () => setCollapsed((c) => !c)] as const;
}

export default function App() {
  const [collapsed, toggle] = useCollapsedNav();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-screen" style={{ ['--sidebar-w' as string]: collapsed ? '84px' : '264px' }}>
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div className="min-w-0 flex-1">
        <Navbar />
        <main className="mx-auto w-full max-w-[1500px] px-4 pb-28 pt-5 sm:px-6 md:pb-12 lg:px-10 lg:pt-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/workout" element={<MyWorkout />} />
            <Route path="/workout/session" element={<WorkoutSession />} />
            <Route path="/library" element={<ExerciseLibrary />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/lab" element={<DemoLab />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
