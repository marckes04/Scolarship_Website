import { useState } from 'react';
import { X } from 'lucide-react';

const INITIAL_FORM = {
  title: '',
  provider: '',
  description: '',
  amountMin: '',
  amountMax: '',
  currency: 'USD',
  deadline: '',
  educationLevel: 'undergraduate',
  gpaMinimum: '',
  fieldsOfStudy: '',
  applicationUrl: 'https://example.com/apply',
};

export default function CreateScholarshipModal({ isOpen, onClose, onCreate, darkMode }) {
  const [form, setForm] = useState(INITIAL_FORM);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      provider: form.provider,
      description: form.description,
      amountMin: Number(form.amountMin) || 0,
      amountMax: Number(form.amountMax) || 0,
      currency: form.currency,
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      educationLevels: [form.educationLevel],
      gpaMinimum: form.gpaMinimum ? Number(form.gpaMinimum) : null,
      fieldsOfStudy: form.fieldsOfStudy
        ? form.fieldsOfStudy.split(',').map((f) => f.trim()).filter(Boolean)
        : ['any'],
      applicationUrl: form.applicationUrl,
    };

    const success = await onCreate(payload);
    if (success) {
      setForm(INITIAL_FORM);
      onClose();
    }
  };

  const inputClass = `w-full mt-1 px-3 py-2 text-sm border rounded-lg ${
    darkMode
      ? 'bg-slate-800 border-slate-700 text-slate-100'
      : 'bg-white border-slate-300 text-slate-900'
  }`;

  return (
    <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
      <div
        className={`rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border max-h-[90vh] overflow-y-auto ${
          darkMode
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold">Register New Scholarship</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-500 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-semibold opacity-80">Scholarship Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-semibold opacity-80">Institution / Provider *</label>
            <input
              required
              type="text"
              value={form.provider}
              onChange={(e) => setForm({ ...form, provider: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-semibold opacity-80">Description *</label>
            <textarea
              required
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold opacity-80">Minimum Amount (USD)</label>
              <input
                type="number"
                value={form.amountMin}
                onChange={(e) => setForm({ ...form, amountMin: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs font-semibold opacity-80">Maximum Amount (USD)</label>
              <input
                type="number"
                value={form.amountMax}
                onChange={(e) => setForm({ ...form, amountMax: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold opacity-80">Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs font-semibold opacity-80">Education Level</label>
              <select
                value={form.educationLevel}
                onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
                className={inputClass}
              >
                <option value="undergraduate">Undergraduate</option>
                <option value="master">Master's</option>
                <option value="phd">PhD</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold opacity-80">Min GPA</label>
              <input
                type="number"
                step="0.1"
                max="4.0"
                placeholder="3.5"
                value={form.gpaMinimum}
                onChange={(e) => setForm({ ...form, gpaMinimum: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold opacity-80">
              Fields of Study (comma-separated)
            </label>
            <input
              type="text"
              placeholder="computer science, engineering, AI"
              value={form.fieldsOfStudy}
              onChange={(e) => setForm({ ...form, fieldsOfStudy: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-semibold opacity-80">Application URL *</label>
            <input
              required
              type="url"
              value={form.applicationUrl}
              onChange={(e) => setForm({ ...form, applicationUrl: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 text-sm rounded-lg cursor-pointer ${
                darkMode ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer"
            >
              Save to MongoDB
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}