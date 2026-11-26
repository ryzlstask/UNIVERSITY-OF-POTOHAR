import React from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { formatDate } from '../../utils/formatters';
import { Clock, Calendar, MapPin, User } from 'lucide-react';

export const StudentTimetable: React.FC = () => {
  const { timetable, examSchedule } = useUniversityData();

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Class Timetable &amp; Exam Schedule</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Weekly classroom lecture slots, designated labs, and upcoming semester midterm datesheet.
        </p>
      </div>

      {/* Weekly Schedule Grid */}
      <div className="space-y-4">
        <h2 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-teal-700" /> Weekly Lecture Timetable (Section BCS-5A)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {days.map(day => {
            const slots = timetable.filter(t => t.day === day);
            return (
              <div key={day} className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col">
                <div className="bg-slate-100/80 px-3 py-2 border-b border-slate-200 text-center font-bold text-xs text-slate-800">
                  {day}
                </div>
                <div className="p-2 space-y-2 flex-1">
                  {slots.length > 0 ? (
                    slots.map(s => (
                      <div key={s.id} className="p-2.5 rounded-lg bg-teal-50/70 border border-teal-100 text-xs space-y-1">
                        <span className="font-mono font-bold text-teal-900 text-[11px] block">{s.courseCode}</span>
                        <p className="font-bold text-slate-900 leading-tight line-clamp-1">{s.courseTitle}</p>
                        <p className="text-[10px] text-teal-800 font-semibold">{s.time}</p>
                        <div className="text-[10px] text-slate-500 pt-1 border-t border-teal-100/60 flex items-center justify-between">
                          <span>{s.room}</span>
                          <span>{s.facultyName.split(' ')[1] || s.facultyName}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="h-28 flex items-center justify-center text-xs text-slate-400 italic">
                      No Scheduled Classes
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Examination Schedule Datesheet */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-rose-700" /> Midterm Datesheet — Spring 2026
            </h3>
            <p className="text-xs text-slate-500">Hall ticket &amp; invigilator allocations</p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
            Mandatory Smart ID Entry
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 uppercase font-bold text-[11px] text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">Course</th>
                <th className="p-3">Title</th>
                <th className="p-3">Date</th>
                <th className="p-3">Time</th>
                <th className="p-3">Venue</th>
                <th className="p-3">Seat Range</th>
                <th className="p-3">Invigilator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {examSchedule.map(ex => (
                <tr key={ex.id} className="hover:bg-slate-50/70">
                  <td className="p-3 font-mono font-bold text-teal-800">{ex.courseCode}</td>
                  <td className="p-3 font-semibold text-slate-900">{ex.courseTitle}</td>
                  <td className="p-3 font-bold text-slate-800">{formatDate(ex.date)}</td>
                  <td className="p-3 text-slate-600">{ex.time}</td>
                  <td className="p-3 text-slate-800 font-medium">{ex.hall}</td>
                  <td className="p-3 font-mono text-[11px] text-slate-600">{ex.seatRange}</td>
                  <td className="p-3 text-slate-600">{ex.invigilator}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
