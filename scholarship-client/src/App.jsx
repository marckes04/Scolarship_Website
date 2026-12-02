import { useEffect, useState } from 'react';
import { Bookmark, Sparkles, BookOpen, AlertCircle } from 'lucide-react';

export default function App() {
  const [scholarships, setScholarships] = useState([]);
  const [saved, setSaved] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [resAll, resSaved] = await Promise.all([
        fetch('http://127.0.0.1:3000/api/scholarships'),
        fetch('http://127.0.0.1:3000/api/researcher/saved')
      ]);
      const dataAll = await resAll.json();
      const dataSaved = await resSaved.json();
      setScholarships(dataAll);
      setSaved(dataSaved);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = scholarships.filter(s =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.fieldsOfStudy?.some(f => f.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Barra superior */}
      <header className="bg-white border-b border-slate-200 py-6 px-8 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-indigo-600">
              <BookOpen className="w-7 h-7" />
              Scholarship Research Platform
            </h1>
            <p className="text-sm text-slate-500">Node.js MCP Server + MongoDB Atlas + React UI</p>
          </div>
          <button
            onClick={fetchData}
            className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition"
          >
            <Sparkles className="w-4 h-4" />
            Sincronizar con IA
          </button>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Catálogo de becas */}
        <div className="lg:col-span-2 space-y-6">
          <input
            type="text"
            placeholder="Filtrar por carrera, título o campo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />

          {loading ? (
            <p className="text-slate-500">Cargando becas...</p>
          ) : (
            <div className="grid gap-4">
              {filtered.map((s) => (
                <div key={s._id} className="bg-white p-5 rounded-xl border border-slate-200 hover:shadow-md transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800">{s.title}</h3>
                      <p className="text-sm text-slate-500">{s.provider}</p>
                    </div>
                    <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                      ${s.amountMin?.toLocaleString()} - ${s.amountMax?.toLocaleString()} {s.currency}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-2">{s.description}</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {s.fieldsOfStudy?.map((f) => (
                      <span key={f} className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Panel del Asistente IA (Becas guardadas y notas) */}
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 sticky top-28 shadow-sm">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-slate-800">
              <Bookmark className="w-5 h-5 text-indigo-500" />
              Seguimiento por IA ({saved.length})
            </h2>

            {saved.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Pídele a Cline que guarde o analice becas para verlas aquí.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                {saved.map((item) => (
                  <div key={item._id} className="p-4 rounded-lg border border-indigo-100 bg-indigo-50/30">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-semibold text-slate-900 text-sm">{item.scholarship?.title}</h4>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-rose-100 text-rose-700">
                        {item.priority}
                      </span>
                    </div>
                    {item.notes?.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-indigo-100/60 space-y-1.5">
                        <span className="text-xs font-semibold text-indigo-900">Notas de investigación:</span>
                        {item.notes.map((note) => (
                          <p key={note._id} className="text-xs text-slate-600 bg-white p-2 rounded border border-slate-200/60">
                            {note.body}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}