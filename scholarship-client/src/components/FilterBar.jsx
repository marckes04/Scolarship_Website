import { Search, SlidersHorizontal, Clock } from 'lucide-react';

export default function FilterBar({
  search,
  setSearch,
  minAmount,
  setMinAmount,
  level,
  setLevel,
  urgentOnly,
  setUrgentOnly,
  darkMode,
}) {
  const inputStyle = `px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
    darkMode
      ? 'bg-slate-900 border-slate-800 text-slate-100 placeholder-slate-400'
      : 'bg-white border-slate-300 text-slate-900'
  }`;

  return (
    <div
      className={`p-4 rounded-xl border space-y-3 transition-colors ${
        darkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
      }`}
    >
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Search by title, provider, or field of study..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${inputStyle} w-full pl-10`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
          <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
        </span>

        <select
          value={minAmount}
          onChange={(e) => setMinAmount(Number(e.target.value))}
          className={inputStyle}
        >
          <option value={0}>Any Amount</option>
          <option value={2500}>$2,500+ USD</option>
          <option value={5000}>$5,000+ USD</option>
          <option value={10000}>$10,000+ USD</option>
        </select>

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className={inputStyle}
        >
          <option value="all">All Levels</option>
          <option value="undergraduate">Undergraduate</option>
          <option value="master">Master's</option>
          <option value="phd">PhD</option>
        </select>

        <button
          type="button"
          onClick={() => setUrgentOnly((prev) => !prev)}
          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition cursor-pointer ${
            urgentOnly
              ? 'bg-amber-500/15 border-amber-500/50 text-amber-500'
              : darkMode
              ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Closing Soon (&le;30d)
        </button>
      </div>
    </div>
  );
}