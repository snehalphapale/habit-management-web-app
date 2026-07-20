import { useState } from "react";
import Sidebar from "./components/Sidebar";
import TopNav from "./components/TopNav";
import Dashboard from "./pages/Dashboard";
import HabitsPage from "./pages/HabitsPage";
import CalendarPage from "./pages/CalendarPage";
import StatisticsPage from "./pages/StatisticsPage";
import ArchivePage from "./pages/ArchivePage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";
import CategoriesPage from "./pages/CategoriesPage";
import AddHabitModal from "./components/AddHabitModal";
import type { Page, Habit } from "./data/types";
import { initialHabits } from "./data/habits";
import { Plus } from "lucide-react";

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [habits, setHabits] = useState<Habit[]>(initialHabits);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const bg = darkMode ? "bg-[#0a0f1e]" : "bg-[#f8fafc]";

  const handleSaveHabit = (habit: Habit) => {
    setHabits((prev) => {
      const exists = prev.find((h) => h.id === habit.id);
      if (exists) return prev.map((h) => (h.id === habit.id ? habit : h));
      return [...prev, habit];
    });
    setShowAddModal(false);
    setEditingHabit(null);
  };

  const handleDeleteHabit = (id: string) => setHabits((prev) => prev.filter((h) => h.id !== id));
  const handleArchiveHabit = (id: string) => setHabits((prev) => prev.map((h) => h.id === id ? { ...h, archived: !h.archived } : h));

  const handleCompleteHabit = (id: string) => {
    const today = new Date().toISOString().split("T")[0];
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const done = h.completedDates.includes(today);
        return {
          ...h,
          completedDates: done ? h.completedDates.filter((d) => d !== today) : [...h.completedDates, today],
          currentValue: done ? 0 : h.targetValue,
          streak: done ? Math.max(0, h.streak - 1) : h.streak + 1,
        };
      })
    );
  };

  const activeHabits = habits.filter((h) => !h.archived);
  const archivedHabits = habits.filter((h) => h.archived);

  const pageProps = {
    habits: activeHabits,
    darkMode,
    onEdit: (h: Habit) => { setEditingHabit(h); setShowAddModal(true); },
    onDelete: handleDeleteHabit,
    onArchive: handleArchiveHabit,
    onComplete: handleCompleteHabit,
    onNavigate: setPage,
  };

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <Dashboard {...pageProps} />;
      case "habits": return <HabitsPage {...pageProps} />;
      case "categories": return <CategoriesPage {...pageProps} />;
      case "calendar": return <CalendarPage habits={activeHabits} darkMode={darkMode} />;
      case "statistics": return <StatisticsPage habits={habits} darkMode={darkMode} />;
      case "archive": return <ArchivePage habits={archivedHabits} darkMode={darkMode} onRestore={handleArchiveHabit} onDelete={handleDeleteHabit} />;
      case "settings": return <SettingsPage darkMode={darkMode} onToggleDark={() => setDarkMode(!darkMode)} />;
      case "profile": return <ProfilePage darkMode={darkMode} habits={activeHabits} />;
      default: return <Dashboard {...pageProps} />;
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden ${bg}`}>
      <Sidebar currentPage={page} onNavigate={setPage} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} darkMode={darkMode} />
      <div className={`flex flex-col flex-1 min-w-0 ${bg}`}>
        <TopNav currentPage={page} darkMode={darkMode} onToggleDark={() => setDarkMode(!darkMode)} />
        <main className="flex-1 overflow-y-auto">{renderPage()}</main>
      </div>
      <button
        onClick={() => { setEditingHabit(null); setShowAddModal(true); }}
        className="fixed bottom-6 right-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 z-40 cursor-pointer px-4 py-3 font-semibold text-sm"
      >
        <Plus size={18} strokeWidth={2.5} />
        <span className="hidden sm:block">New Habit</span>
      </button>
      {showAddModal && (
        <AddHabitModal darkMode={darkMode} habit={editingHabit} onSave={handleSaveHabit} onClose={() => { setShowAddModal(false); setEditingHabit(null); }} />
      )}
    </div>
  );
}
