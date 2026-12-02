import { Bookmark, BookmarkCheck, ExternalLink, Calendar, Award } from 'lucide-react';

export function getDaysUntilDeadline(deadline) {
  if (!deadline) return null;
  const diffMs = new Date(deadline).getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export default function ScholarshipCard({ scholarship, isSaved, onToggleSave, darkMode }) {
  const daysLeft = getDaysUntilDeadline(scholarship.deadline);
  const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 30;
  const isExpired = daysLeft !== null && daysLeft < 0;

  return (
    <div
      className={`p-5 rounded-xl border hover:shadow-md transition-colors ${
        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}
    >
      <div className="flex justify-between items-start gap-4">
        <div>
          <h3 className={`text-lg font-semibold ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
            {scholarship.title}
          </h3>
          <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {scholarship.provider}
          </p>
        </div>
        <span
          className={`shrink-0 text-sm font-bold px-2.5 py-1 rounded-md ${
            darkMode ? 'text-emerald-400 bg-emerald-950/70' : 'text-emerald-600 bg-emerald-50'
          }`}
        >
          ${scholarship.amountMin?.toLocaleString()} - ${scholarship.amountMax?.toLocaleString()}{' '}
          {scholarship.currency}
        </span>
      </div>

      {/* Metadata Badges: Deadline & GPA */}
      <div className="flex flex-wrap gap-2 mt-2.5">
        {scholarship.deadline ? (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded ${
              isExpired
                ? 'bg-rose-500/15 text-rose-500'
                : isUrgent
                ? 'bg-amber-500/15 text-amber-500 font-semibold'
                : darkMode
                ? 'bg-slate-800 text-slate-300'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Calendar className="w-3 h-3" />
            {isExpired
              ? 'Expired'
              : isUrgent
              ? `Closes in ${daysLeft}d (${new Date(scholarship.deadline).toLocaleDateString()})`
              : `Deadline: ${new Date(scholarship.deadline).toLocaleDateString()}`}
          </span>
        ) : (
          scholarship.rolling && (
            <span
              className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded ${
                darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Calendar className="w-3 h-3" /> Rolling Basis
            </span>
          )
        )}

        {scholarship.gpaMinimum && (
          <span
            className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded ${
              darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Award className="w-3 h-3" /> Min GPA: {scholarship.gpaMinimum}
          </span>
        )}
      </div>

      <p className={`text-sm mt-2.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
        {scholarship.description}
      </p>

      <div
        className={`flex flex-wrap justify-between items-center gap-3 mt-4 pt-3 border-t ${
          darkMode ? 'border-slate-800' : 'border-slate-100'
        }`}
      >
        <div className="flex flex-wrap gap-2">
          {scholarship.fieldsOfStudy?.map((f) => (
            <span
              key={f}
              className={`text-xs font-medium px-2.5 py-1 rounded-md ${
                darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {f}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {scholarship.applicationUrl && (
            <a
              href={scholarship.applicationUrl}
              target="_blank"
              rel="noreferrer"
              className={`text-xs flex items-center gap-1 px-2 py-1.5 ${
                darkMode
                  ? 'text-slate-400 hover:text-indigo-400'
                  : 'text-slate-500 hover:text-indigo-600'
              }`}
            >
              Link <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            onClick={() => onToggleSave(scholarship._id)}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
              isSaved
                ? darkMode
                  ? 'bg-indigo-950 text-indigo-300 hover:bg-indigo-900'
                  : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                : darkMode
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-indigo-500" />
                Saved
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                Save
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}