import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { Announcement } from '../../types';
import { formatDate } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { Bell, PlusCircle } from 'lucide-react';

export const AdminAnnouncements: React.FC = () => {
  const { user } = useAuth();
  const { announcements, createAnnouncement } = useUniversityData();
  const { success, warning } = useToast();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Announcement['category']>('Academic');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState<Announcement['audience']>('all');
  const [priority, setPriority] = useState<Announcement['priority']>('normal');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      warning('Fields Required', 'Please provide title and content.');
      return;
    }

    createAnnouncement({
      title,
      category,
      content,
      author: user?.name || 'Registrar Office',
      audience,
      priority
    });

    setIsAddOpen(false);
    setTitle('');
    setContent('');
    success('Announcement Dispatched', 'Published across all student, faculty, and departmental portals.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">University Notices &amp; Circulars</h1>
          <p className="text-xs text-slate-500 mt-0.5">Author and broadcast official university communications and datesheets.</p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-900 bg-[#C8A66A] hover:bg-[#d9be8b] rounded-lg shadow-xs"
        >
          <PlusCircle className="w-4 h-4" /> Issue New Circular
        </button>
      </div>

      <div className="space-y-4">
        {announcements.map(ann => (
          <div key={ann.id} className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-800">
                  {ann.category}
                </span>
                <span className="text-xs text-slate-400">By {ann.author}</span>
              </div>
              <span className="text-xs text-slate-400">{formatDate(ann.date)}</span>
            </div>
            <h3 className="font-serif text-base font-bold text-slate-900">{ann.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
          </div>
        ))}
      </div>

      {isAddOpen && (
        <Modal
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          title="Issue Official Circular"
          subtitle="Dispatched to portals and email notification lists"
          maxWidth="md"
        >
          <form onSubmit={handleCreate} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Notice Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Schedule for Course Add/Drop Period"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  <option value="Academic">Academic</option>
                  <option value="Exams">Exams</option>
                  <option value="Events">Events</option>
                  <option value="Finance">Finance</option>
                  <option value="Administrative">Administrative</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  <option value="normal">Normal</option>
                  <option value="important">Important</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Content Body</label>
              <textarea
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write official directive..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 font-semibold text-slate-900 bg-[#C8A66A] hover:bg-[#d9be8b] rounded-lg"
              >
                Publish Notice
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
