import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import MobileNav from './components/layout/MobileNav';
import WeekView from './pages/WeekView';
import TaskView from './pages/TaskView';
import AnalyticsView from './pages/AnalyticsView';
import { useSettingsStore } from './store/useSettingsStore';
import { useIsMobile } from './hooks/useMediaQuery';

export default function App() {
  const theme = useSettingsStore((s) => s.theme);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  // Apply dark mode class to <html>
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <BrowserRouter>
      <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        {/* Navbar */}
        <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        {/* Main content area */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden', gap: '0' }}>
          {/* Sidebar */}
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          {/* Thin separator between sidebar and content */}
          <div style={{ width: '1px', flexShrink: 0 }} className="hidden lg:block bg-slate-200/60 dark:bg-slate-800/60" />

          {/* Page content */}
          <main style={{ flex: 1, overflowY: 'auto', paddingBottom: '0' }}
                className="pb-16 md:pb-0">
            <Routes>
              <Route path="/" element={<WeekView />} />
              <Route path="/tasks" element={<TaskView />} />
              <Route path="/analytics" element={<AnalyticsView />} />
            </Routes>
          </main>
        </div>

        {/* Mobile bottom nav */}
        {isMobile && <MobileNav />}
      </div>

      {/* Toast notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: theme === 'dark' ? '#1e293b' : '#fff',
            color: theme === 'dark' ? '#e2e8f0' : '#1e293b',
            borderRadius: '12px',
            border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
            fontSize: '13px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
          },
        }}
      />
    </BrowserRouter>
  );
}
