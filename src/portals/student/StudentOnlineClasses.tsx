import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Video, Clock, CheckCircle2, X, Users, Mic, MonitorPlay, Download } from 'lucide-react';

export const StudentOnlineClasses: React.FC = () => {
  const { user } = useAuth();
  const { success } = useToast();
  const [joinedRoom, setJoinedRoom] = useState<null | {
    course: string;
    teacher: string;
    time: string;
    platform: string;
    topic: string;
  }>(null);

  const classes = [
    {
      course: 'Database system',
      teacher: 'Rabia Khan',
      time: '09:00 - 10:30 AM',
      day: 'Monday & Wednesday',
      platform: 'UOP Virtual Classroom',
      topic: 'Normalization (3NF & BCNF) and Query Optimization',
      status: 'Live Now'
    },
    {
      course: 'Artificial Intelligence',
      teacher: 'Saif Ullah Khan',
      time: '11:00 - 12:30 PM',
      day: 'Tuesday & Thursday',
      platform: 'Zoom Edu Enterprise',
      topic: 'Heuristic Search, A* & Adversarial Game Trees',
      status: 'Upcoming'
    },
    {
      course: 'Software Design and architecture',
      teacher: 'Muhammad Waris',
      time: '02:00 - 03:30 PM',
      day: 'Friday',
      platform: 'Microsoft Teams',
      topic: 'Microservices Patterns & Layered Architecture',
      status: 'Scheduled'
    }
  ];

  const handleJoin = (c: typeof classes[0]) => {
    setJoinedRoom(c);
    success('Attendance Logged & Joined', `Connected to ${c.course} with ${c.teacher}. Auto-attendance recorded.`);
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto font-sans select-none animate-fade-in">
      <div className="rounded-sm border border-slate-300 bg-white shadow-xs overflow-hidden">
        <div
          className="py-2.5 px-4 text-white font-bold text-sm tracking-wide"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          Online Classes &amp; Virtual Lecture Rooms
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <p className="text-xs text-slate-600 mb-4">
            Official virtual lecture rooms hosted on University of Potohar educational servers. Clicking <strong>Join Lecture</strong> launches the interactive classroom and logs session attendance.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {classes.map(c => (
              <div key={c.course} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white transition-colors space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase bg-[#1E2E47] text-[#DDAD65]">
                      {c.platform}
                    </span>
                    <span className={`text-xs font-bold ${c.status === 'Live Now' ? 'text-emerald-700' : 'text-slate-600'}`}>
                      {c.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 mt-2">{c.course}</h4>
                  <p className="text-xs text-slate-600">Instructor: {c.teacher}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{c.topic}</p>
                  <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> {c.time} ({c.day})
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleJoin(c)}
                    className="flex-1 py-2 px-3 rounded-lg text-xs font-bold text-[#DDAD65] bg-[#1E2E47] hover:bg-[#13408B] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" /> Join Lecture
                  </button>
                  <button
                    type="button"
                    onClick={() => success('Lecture Handout Downloaded', `${c.course}_Slides.pdf saved.`)}
                    className="px-2.5 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                    title="Download Lecture Slides"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Virtual Lecture Room Modal */}
      {joinedRoom && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-[#1E2E47] text-white border border-[#DDAD65]/40 overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-white/15 flex items-center justify-between bg-black/25">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                <div>
                  <h3 className="font-display font-bold text-sm">{joinedRoom.course} — Live Session</h3>
                  <p className="text-[11px] text-[#DDAD65]">Host: {joinedRoom.teacher} &bull; {joinedRoom.platform}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setJoinedRoom(null)}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <X className="w-4 h-4" /> Leave Room
              </button>
            </div>

            <div className="p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4 bg-gradient-to-b from-[#1E2E47] to-[#0f172a] min-h-[260px]">
              <div className="w-16 h-16 rounded-2xl bg-[#13408B] border border-[#DDAD65]/50 flex items-center justify-center shadow-lg">
                <MonitorPlay className="w-8 h-8 text-[#DDAD65]" />
              </div>
              <div>
                <h4 className="font-display font-bold text-lg">{joinedRoom.topic}</h4>
                <p className="text-xs text-slate-300 mt-1">
                  Connected as <strong>{user?.name || 'Talha Khan'}</strong> ({user?.identifier || 'S24-0151'})
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs">
                <span className="px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Live Attendance Marked
                </span>
                <span className="px-3 py-1.5 rounded-full bg-white/10 text-slate-200 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#DDAD65]" /> 42 Students Online
                </span>
                <span className="px-3 py-1.5 rounded-full bg-white/10 text-slate-200 flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-[#DDAD65]" /> Audio Muted
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
