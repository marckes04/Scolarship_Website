import { useState } from 'react';
import { Send, X } from 'lucide-react';

export default function ResearchNotes({
  scholarshipId,
  notes = [],
  onAddNote,
  onDeleteNote,
  darkMode = false,
}) {
  const [noteText, setNoteText] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed || !scholarshipId) return;

    await onAddNote(scholarshipId, trimmed);
    setNoteText('');
  };

  return (
    <div
      className={`pt-2 border-t space-y-2 ${
        darkMode ? 'border-slate-700' : 'border-indigo-100/60'
      }`}
    >
      <span
        className={`text-xs font-semibold block ${
          darkMode ? 'text-indigo-300' : 'text-indigo-900'
        }`}
      >
        Investigation Notes ({notes.length}):
      </span>

      {notes.map((note) => (
        <div
          key={note._id}
          className={`flex justify-between items-start gap-2 text-xs p-2 rounded border ${
            darkMode
              ? 'bg-slate-800 text-slate-200 border-slate-700'
              : 'bg-white text-slate-600 border-slate-200/60'
          }`}
        >
          <span>{note.body}</span>
          <button
            type="button"
            onClick={() => onDeleteNote(note._id)}
            title="Delete note"
            className={`shrink-0 cursor-pointer ${
              darkMode
                ? 'text-slate-500 hover:text-rose-400'
                : 'text-slate-300 hover:text-rose-500'
            }`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}

      {scholarshipId && (
        <form onSubmit={handleSubmit} className="flex gap-1.5 pt-1">
          <input
            type="text"
            placeholder="Add note..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className={`flex-1 text-xs px-2.5 py-1.5 rounded border focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-400'
                : 'bg-white border-slate-300 text-slate-900'
            }`}
          />
          <button
            type="submit"
            title="Save note"
            className="bg-indigo-600 text-white p-1.5 rounded hover:bg-indigo-700 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      )}
    </div>
  );
}