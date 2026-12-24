import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CalendarPage } from './pages/CalendarPage';
import { MyExamsPage } from './pages/MyExamsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ExamDetailPage } from './pages/ExamDetailPage';
import { AdminPage } from './pages/AdminPage';

const MainShell: React.FC = () => {
  const { activePage } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activePage === 'home' && <HomePage />}
        {activePage === 'explore' && <ExplorePage />}
        {activePage === 'calendar' && <CalendarPage />}
        {activePage === 'my-exams' && <MyExamsPage />}
        {activePage === 'notifications' && <NotificationsPage />}
        {activePage === 'detail' && <ExamDetailPage />}
        {activePage === 'admin' && <AdminPage />}
      </main>
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          ExamTrack India (2027–2028 Cycle) • All dates & countdowns in IST (Asia/Kolkata) • Always verify final
          deadlines on the linked official authority portal.
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}

export default App;
