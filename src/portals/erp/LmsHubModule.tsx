import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Video,
  FileText,
  MessageSquare,
  CheckSquare,
  BarChart,
  MonitorPlay,
  Send,
  PlayCircle,
  Download,
  Award
} from 'lucide-react';

export const LmsHubModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('materials');
  const { user } = useAuth();
  const { success } = useToast();

  // Discussion Forum state
  const [posts, setPosts] = useState([
    { id: 'p1', author: 'Dr. Saif Ullah Khan', role: 'Faculty', course: 'CS-401 Artificial Intelligence', time: '2 hours ago', text: 'Reminder: Please review Week 8 slides on A* Search Heuristics before Thursday quiz.' },
    { id: 'p2', author: 'Talha Khan (S24-0151)', role: 'Student', course: 'CS-301 Database System', time: '45 mins ago', text: 'Ma\'am Rabia, will normalization up to BCNF be included in the Midterm syllabus?' }
  ]);
  const [newPost, setNewPost] = useState('');

  // Interactive Quiz Engine state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const quizQuestions = [
    { q: 'Which normal form eliminates transitive functional dependencies?', options: ['1NF', '2NF', '3NF', 'Unnormalized'], answer: 2 },
    { q: 'Which search algorithm guarantees optimality when heuristic is admissible?', options: ['DFS', 'A* Search', 'Greedy Best-First', 'Hill Climbing'], answer: 1 },
    { q: 'In Automata Theory, a DFA differs from an NFA primarily because:', options: ['DFA allows epsilon transitions', 'DFA has deterministic single transition per symbol', 'NFA cannot accept regular languages', 'DFA requires stack memory'], answer: 1 }
  ];

  const quizScore = quizQuestions.reduce((acc, q, i) => (quizAnswers[i] === q.answer ? acc + 1 : acc), 0);

  const tabs: ErpTab[] = [
    { id: 'materials', label: 'Course Materials & Video Lectures', icon: Video },
    { id: 'assessments', label: 'Online Assessments & Quizzes', icon: CheckSquare, badge: 'LIVE' },
    { id: 'forums', label: 'Discussion Forums', icon: MessageSquare },
    { id: 'gradebook', label: 'LMS Gradebook', icon: BarChart },
    { id: 'virtual', label: 'Virtual Classroom', icon: MonitorPlay }
  ];

  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    setPosts([
      {
        id: `p_${Date.now()}`,
        author: user?.name || 'UOP Member',
        role: user?.role || 'Student',
        course: 'CS-301 Database System',
        time: 'Just now',
        text: newPost
      },
      ...posts
    ]);
    setNewPost('');
    success('Forum Reply Posted', 'Your question/announcement is live in the course thread.');
  };

  return (
    <ErpModuleShell
      domainNumber="07"
      title="Learning Management System (LMS)"
      subtitle="Unified digital classroom: lecture repositories, HD recorded sessions, timed online MCQ assessments, threaded Q&A forums, and formative gradebooks."
      icon={MonitorPlay}
      accentColor="#1e40af"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'materials' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { code: 'CS-301', title: 'Database System — Week 7: Relational Algebra & SQL Joins', teacher: 'Rabia Khan', duration: '48 min HD Video + PDF', type: 'Lecture Recording' },
            { code: 'CS-401', title: 'Artificial Intelligence — Week 8: Adversarial Search & Alpha-Beta Pruning', teacher: 'Saif Ullah Khan', duration: '54 min HD Video + Code', type: 'Lecture Recording' },
            { code: 'CS-304', title: 'Theory of Automata — Pumping Lemma & Context-Free Grammars', teacher: 'Hamza Gul Shad', duration: '38 Slides (PDF)', type: 'Reading Pack' },
            { code: 'SE-306', title: 'Software Design & Architecture — Microservices & Clean Architecture', teacher: 'Muhammad Waris', duration: '62 min Lab Walkthrough', type: 'Lab Tutorial' }
          ].map((m) => (
            <div key={m.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-mono font-bold text-xs">{m.code}</span>
                  <span className="text-[11px] font-semibold text-slate-500">{m.duration}</span>
                </div>
                <h4 className="font-bold text-sm text-slate-900">{m.title}</h4>
                <p className="text-xs text-slate-500 mt-1">Instructor: {m.teacher}</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => success('Streaming HD Lecture', `Opened ${m.title} in UOP Media Player.`)}
                  className="flex-1 py-2 rounded-lg bg-blue-700 text-white text-xs font-bold hover:bg-blue-800 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" /> Watch Lecture
                </button>
                <button
                  type="button"
                  onClick={() => success('Slides Downloaded', `Saved ${m.code}_Week_Material.pdf`)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Slides
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'assessments' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 max-w-3xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Live Online Quiz — Mid-Semester Readiness Check</h3>
              <p className="text-xs text-slate-500">Auto-graded MCQ evaluation synchronized with LMS Gradebook</p>
            </div>
            {quizSubmitted && (
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs flex items-center gap-1">
                <Award className="w-4 h-4" /> Score: {quizScore} / {quizQuestions.length}
              </span>
            )}
          </div>

          <div className="space-y-4">
            {quizQuestions.map((item, qIdx) => (
              <div key={qIdx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <p className="font-bold text-xs text-slate-900">Q{qIdx + 1}. {item.q}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.options.map((opt, oIdx) => {
                    const selected = quizAnswers[qIdx] === oIdx;
                    const isCorrect = quizSubmitted && oIdx === item.answer;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => setQuizAnswers({ ...quizAnswers, [qIdx]: oIdx })}
                        className={`p-2.5 rounded-lg text-left text-xs font-medium border transition-all cursor-pointer ${
                          isCorrect
                            ? 'bg-emerald-100 border-emerald-500 text-emerald-900 font-bold'
                            : selected
                            ? 'bg-blue-700 text-white border-blue-700 font-bold'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setQuizSubmitted(true);
                success('Quiz Auto-Graded', `You scored ${quizScore}/${quizQuestions.length}. Recorded in LMS Gradebook.`);
              }}
              className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-bold hover:bg-blue-800 cursor-pointer"
            >
              Submit Assessment
            </button>
            {quizSubmitted && (
              <button
                type="button"
                onClick={() => { setQuizAnswers({}); setQuizSubmitted(false); }}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-bold cursor-pointer"
              >
                Retake Practice Quiz
              </button>
            )}
          </div>
        </div>
      )}

      {activeTab === 'forums' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900">Course Discussion Forums</h3>
          <form onSubmit={handleAddPost} className="flex gap-2">
            <input
              type="text"
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Ask a question or post a course discussion note..."
              className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 text-xs bg-slate-50 focus:outline-none focus:border-blue-600"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <Send className="w-3.5 h-3.5" /> Post
            </button>
          </form>

          <div className="space-y-3">
            {posts.map((p) => (
              <div key={p.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{p.author}</span>
                    <span className="px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">{p.role}</span>
                    <span className="text-slate-400">&bull; {p.course}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{p.time}</span>
                </div>
                <p className="text-slate-700">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'gradebook' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">Formative LMS Gradebook (Assignments, Quizzes &amp; Labs)</h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Course</th>
                <th className="py-3 px-3 text-center">Quiz 1 (10)</th>
                <th className="py-3 px-3 text-center">Assignment 1 (10)</th>
                <th className="py-3 px-3 text-center">Lab Evaluation (10)</th>
                <th className="py-3 px-3 text-center">Midterm (30)</th>
                <th className="py-3 px-3 text-center">Running Sessional</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-3 px-3 font-bold">CS-401 Artificial Intelligence</td>
                <td className="py-3 px-3 text-center font-mono">8.5</td>
                <td className="py-3 px-3 text-center font-mono">9.0</td>
                <td className="py-3 px-3 text-center font-mono">9.5</td>
                <td className="py-3 px-3 text-center font-mono font-bold text-blue-700">21.0</td>
                <td className="py-3 px-3 text-center font-mono font-black text-emerald-700">48 / 60</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold">CS-304 Theory of Automata</td>
                <td className="py-3 px-3 text-center font-mono">7.0</td>
                <td className="py-3 px-3 text-center font-mono">8.0</td>
                <td className="py-3 px-3 text-center font-mono">—</td>
                <td className="py-3 px-3 text-center font-mono font-bold text-blue-700">Pending</td>
                <td className="py-3 px-3 text-center font-mono font-black text-slate-700">15 / 30</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'virtual' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {[
            { title: 'CS-301 Database System Live Lecture', host: 'Rabia Khan', platform: 'UOP Virtual Meet / MS Teams', time: 'Mon & Wed • 10:00 AM', live: true },
            { title: 'CS-401 AI Neural Network Lab Session', host: 'Saif Ullah Khan', platform: 'Zoom Edu Enterprise', time: 'Tue & Thu • 02:00 PM', live: false }
          ].map((v) => (
            <div key={v.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between gap-3">
              <div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${v.live ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
                  {v.live ? '● LIVE NOW' : 'SCHEDULED'}
                </span>
                <h4 className="font-bold text-sm text-slate-900 mt-2">{v.title}</h4>
                <p className="text-slate-500 mt-0.5">{v.host} &bull; {v.platform}</p>
                <p className="font-mono text-blue-700 mt-1">{v.time}</p>
              </div>
              <button
                type="button"
                onClick={() => success('Joining Virtual Classroom', `Connected to ${v.platform} with auto-attendance tracking.`)}
                className="px-4 py-2 rounded-lg bg-blue-700 text-white font-bold hover:bg-blue-800 shrink-0 cursor-pointer"
              >
                Join Session
              </button>
            </div>
          ))}
        </div>
      )}
    </ErpModuleShell>
  );
};
