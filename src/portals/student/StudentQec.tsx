import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { CheckCircle2, Send, RotateCcw } from 'lucide-react';

export const StudentQec: React.FC = () => {
  const { success } = useToast();
  const qecCourses = [
    { name: 'Database system', teacher: 'Rabia Khan' },
    { name: 'Theory of Automata', teacher: 'Hamza Gul Shad' },
    { name: 'Artificial Intelligence', teacher: 'Saif Ullah Khan' },
    { name: 'Mobile Application Development', teacher: 'Farah Shaheen' }
  ];

  const [selectedCourse, setSelectedCourse] = useState(qecCourses[0].name);
  const [rating1, setRating1] = useState(5);
  const [rating2, setRating2] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [evaluatedMap, setEvaluatedMap] = useState<Record<string, { r1: number; r2: number; date: string }>>(() => {
    try {
      return JSON.parse(localStorage.getItem('uop_student_qec_v1') || '{}');
    } catch {
      return {};
    }
  });
  const [justSubmitted, setJustSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = {
      ...evaluatedMap,
      [selectedCourse]: { r1: rating1, r2: rating2, date: new Date().toISOString().slice(0, 10) }
    };
    setEvaluatedMap(next);
    localStorage.setItem('uop_student_qec_v1', JSON.stringify(next));
    setJustSubmitted(true);
    setFeedback('');
    success('QEC Evaluation Recorded', `Your anonymous teacher evaluation for ${selectedCourse} has been submitted.`);
  };

  const completedCount = Object.keys(evaluatedMap).length;

  return (
    <div className="space-y-4 max-w-7xl mx-auto font-sans select-none animate-fade-in">
      <div className="rounded-sm border border-slate-300 bg-white shadow-xs overflow-hidden">
        <div
          className="py-2.5 px-4 text-white font-bold text-sm tracking-wide flex items-center justify-between"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          <span>Quality Enhancement Cell (QEC) — Teacher &amp; Course Evaluation</span>
          <span className="text-[11px] bg-[#DDAD65] text-[#1E2E47] px-2.5 py-0.5 rounded font-extrabold">
            {completedCount} / {qecCourses.length} Completed
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-xs text-slate-800">
          <p className="text-slate-600">
            Mandatory HEC Quality Enhancement Cell (QEC) evaluation survey. All ratings and feedback are 100% anonymous and stored securely.
          </p>

          {justSubmitted ? (
            <div className="p-6 text-center space-y-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-base text-emerald-900">Evaluation Submitted for {selectedCourse}</h3>
              <p className="text-emerald-700">Thank you for contributing to University of Potohar continuous academic improvement.</p>
              <button
                type="button"
                onClick={() => setJustSubmitted(false)}
                className="px-4 py-2 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Evaluate Another Course
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Course &amp; Faculty</label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-800 font-semibold"
                >
                  {qecCourses.map(c => (
                    <option key={c.name} value={c.name}>
                      {c.name} — {c.teacher} {evaluatedMap[c.name] ? '✓ (Evaluated)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded">
                <div>
                  <label className="block font-medium mb-1">The instructor demonstrated mastery of the subject matter:</label>
                  <div className="flex gap-4">
                    {[1, 2, 3, 4, 5].map(v => (
                      <label key={v} className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="q1"
                          checked={rating1 === v}
                          onChange={() => setRating1(v)}
                        />
                        <span>{v} Stars</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-medium mb-1">Course learning outcomes and grading criteria were clearly explained:</label>
                  <div className="flex gap-4">
                    {[1, 2, 3, 4, 5].map(v => (
                      <label key={v} className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="q2"
                          checked={rating2 === v}
                          onChange={() => setRating2(v)}
                        />
                        <span>{v} Stars</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Constructive Comments &amp; Suggestions</label>
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Share constructive feedback on lectures, lab practicals, or teaching pace..."
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2"
                />
              </div>

              <button
                type="submit"
                className="py-2.5 px-5 rounded-lg text-[#DDAD65] font-bold text-xs bg-[#1E2E47] hover:bg-[#13408B] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Submit QEC Evaluation
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
