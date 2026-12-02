import { useEffect, useState, useCallback } from 'react';
import { Sparkles, BookOpen, Plus, Sun, Moon } from 'lucide-react';
import ResearcherSidebar from './components/ResearcherSidebar';
import ScholarshipCard, { getDaysUntilDeadline } from './components/ScholarshipCard';
import CreateScholarshipModal from './components/CreateScholarshipModal';
import FilterBar from './components/FilterBar';

const API_URL = 'http://127.0.0.1:3000/api';

export default function App() {
  const [scholarships, setScholarships] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  // Filter states
  const [search, setSearch] = useState('');
  const [minAmount, setMinAmount] = useState(0);
  const [level, setLevel] = useState('all');
  const [urgentOnly, setUrgentOnly] = useState(false);

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  };

  const fetchData = useCallback(async () => {
    try {
      const [resAll, resSaved] = await Promise.all([
        fetch(`${API_URL}/scholarships`),
        fetch(`${API_URL}/researcher/saved`),
      ]);
      setScholarships(await resAll.json());
      setSaved(await resSaved.json());
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + Live Auto-Sync every 5 seconds for Cline changes
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleToggleSave = async (scholarshipId) => {
    const existing = saved.find((item) => item.scholarship?._id === scholarshipId);
    if (existing) {
      await fetch(`${API_URL}/researcher/saved/${existing._id}`, { method: 'DELETE' });
    } else {
      await fetch(`${API_URL}/researcher/saved`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scholarshipId, priority: 'medium', status: 'saved' }),
      });
    }
    fetchData();
  };

  const handleUpdateSaved = async (savedId, updates) => {
    await fetch(`${API_URL}/researcher/saved/${savedId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    fetchData();
  };

  const handleRemoveSaved = async (savedId) => {
    await fetch(`${API_URL}/researcher/saved/${savedId}`, { method: 'DELETE' });
    fetchData();
  };

  const handleAddNote = async (scholarshipId, body) => {
    await fetch(`${API_URL}/researcher/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scholarshipId, body }),
    });
    fetchData();
  };

  const handleDeleteNote = async (noteId) => {
    await fetch(`${API_URL}/researcher/notes/${noteId}`, { method: 'DELETE' });
    fetchData();
  };

  const handleCreateScholarship = async (payload) => {
    const res = await fetch(`${API_URL}/scholarships`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) fetchData();
    return res.ok;
  };

  const savedIds = new Set(saved.map((item) => item.scholarship?._id));

  const filtered = scholarships.filter((s) => {
    const matchesSearch =
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.provider.toLowerCase().includes(search.toLowerCase()) ||
      s.fieldsOfStudy?.some((f) => f.toLowerCase().includes(search.toLowerCase()));

    const matchesAmount = (s.amountMax || s.amountMin || 0) >= minAmount;
    const matchesLevel =
      level === 'all' || s.educationLevels?.some((l) => l.toLowerCase() === level);

    const daysLeft = getDaysUntilDeadline(s.deadline);
    const matchesUrgent = !urgentOnly || (daysLeft !== null && daysLeft >= 0 && daysLeft <= 30);

    return matchesSearch && matchesAmount && matchesLevel && matchesUrgent;
  });

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <header
        className={`border-b py-5 px-8 sticky top-0 z-10 shadow-sm transition-colors ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap gap-4 justify-between items-center">
          <div>
            <h1
              className={`text-2xl font-bold flex items-center gap-2 ${
                darkMode ? 'text-indigo-400' : 'text-indigo-600'
              }`}
            >
              <BookOpen className="w-7 h-7" />
              Scholarship Research Platform
            </h1>
            <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Node.js MCP Server + MongoDB Atlas + React UI
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-medium border transition cursor-pointer ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="text-sm">{darkMode ? 'Light' : 'Dark'}</span>
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Scholarship
            </button>
            <button
              onClick={fetchData}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition cursor-pointer ${
                darkMode
                  ? 'bg-indigo-950 text-indigo-300 hover:bg-indigo-900'
                  : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <Sparkles className="w-4 h-4" />
              Live AI Sync
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <FilterBar
            search={search}
            setSearch={setSearch}
            minAmount={minAmount}
            setMinAmount={setMinAmount}
            level={level}
            setLevel={setLevel}
            urgentOnly={urgentOnly}
            setUrgentOnly={setUrgentOnly}
            darkMode={darkMode}
          />

          {loading ? (
            <p className="text-slate-500">Loading scholarships...</p>
          ) : filtered.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No scholarships match your current filters.
            </p>
          ) : (
            <div className="grid gap-4">
              {filtered.map((s) => (
                <ScholarshipCard
                  key={s._id}
                  scholarship={s}
                  isSaved={savedIds.has(s._id)}
                  onToggleSave={handleToggleSave}
                  darkMode={darkMode}
                />
              ))}
            </div>
          )}
        </div>

        <ResearcherSidebar
          saved={saved}
          onUpdateSaved={handleUpdateSaved}
          onRemoveSaved={handleRemoveSaved}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
          darkMode={darkMode}
        />
      </main>

      <CreateScholarshipModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreate={handleCreateScholarship}
        darkMode={darkMode}
      />
    </div>
  );
}