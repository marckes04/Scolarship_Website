import { Bookmark, AlertCircle, Trash2 } from 'lucide-react';
import ResearchNotes from './ResearchNotes';

export default function ResearcherSidebar({
  saved,
  onUpdateSaved,
  onRemoveSaved,
  onAddNote,
  onDeleteNote,
  darkMode = false,
}) {
  return (
    <div className="space-y-4">
      <div
        className={`p-5 rounded-xl border sticky top-28 shadow-sm transition-colors ${
          darkMode
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <h2
          className={`text-lg font-bold flex items-center gap-2 mb-4 ${
            darkMode ? 'text-slate-100' : 'text-slate-800'
          }`}
        >
          <Bookmark className="w-5 h-5 text-indigo-500" />
          Records and Notes ({saved.length})
        </h2>

        {saved.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">
              Register a scholarship from the catalog or ask Cline to analyze them.
            </p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[72vh] overflow-y-auto pr-1">
            {saved.map((item) => {
              const schId = item.scholarship?._id;
              return (
                <div
                  key={item._id}
                  className={`p-4 rounded-lg border space-y-3 ${
                    darkMode
                      ? 'border-slate-700 bg-slate-800/60'
                      : 'border-indigo-100 bg-indigo-50/30'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <h4
                      className={`font-semibold text-sm ${
                        darkMode ? 'text-slate-100' : 'text-slate-900'
                      }`}
                    >
                      {item.scholarship?.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(item._id)}
                      title="Remove from tracking"
                      className="text-slate-400 hover:text-rose-500 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Priority and Status Selectors */}
                  <div className="flex gap-2">
                    <select
                      value={item.priority}
                      onChange={(e) => onUpdateSaved(item._id, { priority: e.target.value })}
                      className={`text-xs font-semibold uppercase px-2 py-1 rounded border ${
                        darkMode
                          ? 'border-slate-700 bg-slate-800 text-slate-200'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <option value="low">Priority: Low</option>
                      <option value="medium">Priority: Medium</option>
                      <option value="high">Priority: High</option>
                    </select>

                    <select
                      value={item.status}
                      onChange={(e) => onUpdateSaved(item._id, { status: e.target.value })}
                      className={`text-xs font-medium px-2 py-1 rounded border ${
                        darkMode
                          ? 'border-slate-700 bg-slate-800 text-slate-200'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <option value="saved">Saved</option>
                      <option value="applying">Applying</option>
                      <option value="submitted">Submitted</option>
                      <option value="won">Won</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>

                  {/* Embedded Notes Component */}
                  <ResearchNotes
                    scholarshipId={schId}
                    notes={item.notes}
                    onAddNote={onAddNote}
                    onDeleteNote={onDeleteNote}
                    darkMode={darkMode}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}