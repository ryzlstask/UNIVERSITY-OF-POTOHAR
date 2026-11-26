import React, { useState } from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { Bell, Tag, Download, Calendar } from 'lucide-react';

export const StudentAnnouncements: React.FC = () => {
  const { announcements } = useUniversityData();
  const { success } = useToast();
  const [filter, setFilter] = useState<string>('all');

  const handleDownloadCircular = (title: string, content: string, author: string, date: string, attachmentName: string) => {
    const body = `UNIVERSITY OF POTOHAR (UOP)\nOFFICIAL NOTICE / CIRCULAR\n==========================================\nAttachment: ${attachmentName}\nTitle: ${title}\nIssued By: ${author}\nDate: ${date}\n\n${content}\n`;
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = attachmentName.replace(/\.[^.]+$/, '') + '.txt';
    a.click();
    URL.revokeObjectURL(url);
    success('Circular Downloaded', `${attachmentName} saved to your device.`);
  };

  const filteredAnnouncements = filter === 'all'
    ? announcements
    : announcements.filter(a => a.category.toLowerCase() === filter.toLowerCase());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">University Announcements &amp; Notices</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Official administrative notices, datesheets, events, and scholarships from UOP Directorate.
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'Academic', 'Exams', 'Finance', 'Events'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                filter.toLowerCase() === cat.toLowerCase()
                  ? 'bg-uop-navy text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.map(ann => (
          <div
            key={ann.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 transition-all hover:border-slate-300"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  ann.priority === 'urgent' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-800'
                }`}>
                  {ann.category}
                </span>
                <span className="text-xs text-slate-500 font-medium">Issued by: {ann.author}</span>
              </div>
              <span className="text-xs text-slate-400 font-semibold">{formatDate(ann.date)}</span>
            </div>

            <h3 className="font-serif text-base font-bold text-slate-900">{ann.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>

            {ann.attachmentName && (
              <div className="pt-2 flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1 font-mono text-[11px]">
                  📎 {ann.attachmentName}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadCircular(
                      ann.title,
                      ann.content,
                      ann.author,
                      formatDate(ann.date),
                      ann.attachmentName || 'UOP_Circular'
                    )
                  }
                  className="flex items-center gap-1 text-teal-700 hover:underline font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download Circular
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
