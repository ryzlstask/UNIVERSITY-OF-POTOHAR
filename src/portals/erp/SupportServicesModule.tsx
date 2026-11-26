import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { initialLibraryBooks, initialTickets, LibraryBook, HelpdeskTicket } from '../../data/erpData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Library,
  LifeBuoy,
  Users,
  Search,
  Plus,
  CheckCircle2
} from 'lucide-react';

export const SupportServicesModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('library');
  const { user } = useAuth();
  const { success } = useToast();

  const [books, setBooks] = useState<LibraryBook[]>(initialLibraryBooks);
  const [bookQuery, setBookQuery] = useState('');

  const [tickets, setTickets] = useState<HelpdeskTicket[]>(initialTickets);
  const [ticketSubj, setTicketSubj] = useState('');
  const [ticketCat, setTicketCat] = useState<HelpdeskTicket['category']>('IT & LMS');

  const tabs: ErpTab[] = [
    { id: 'library', label: 'Central Library (OPAC)', icon: Library },
    { id: 'helpdesk', label: 'Campus Helpdesk & SLA', icon: LifeBuoy, badge: `${tickets.filter(t => t.status !== 'Resolved').length} Open` },
    { id: 'alumni', label: 'Alumni Network & Placements', icon: Users }
  ];

  const handleIssueBook = (id: string) => {
    setBooks(prev =>
      prev.map(b => (b.id === id && b.availableCopies > 0 ? { ...b, availableCopies: b.availableCopies - 1 } : b))
    );
    success('Book Issued (14 Days)', 'Digital Library Slip recorded against your UOP Smart ID.');
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubj.trim()) return;
    setTickets([
      {
        id: `tk_${Date.now()}`,
        ticketNo: `UOP-HD-2026-${Math.floor(500 + Math.random() * 400)}`,
        subject: ticketSubj,
        category: ticketCat,
        submittedBy: `${user?.name || 'User'} (${user?.identifier || 'UOP'})`,
        priority: 'High',
        status: 'Open',
        createdDate: new Date().toISOString().split('T')[0],
        assignedTo: `${ticketCat} Support Desk`
      },
      ...tickets
    ]);
    setTicketSubj('');
    success('Helpdesk Ticket Logged', 'Assigned to support engineer with 24-hour SLA.');
  };

  const filteredBooks = books.filter(
    b => b.title.toLowerCase().includes(bookQuery.toLowerCase()) || b.author.toLowerCase().includes(bookQuery.toLowerCase())
  );

  return (
    <ErpModuleShell
      domainNumber="12"
      title="Support & Extended University Services"
      subtitle="Central Library OPAC & IEEE/Springer digital repositories, multi-desk IT/Finance Helpdesk ticketing, and UOP Alumni global placement network."
      icon={LifeBuoy}
      accentColor="#0369a1"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'library' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={bookQuery}
              onChange={(e) => setBookQuery(e.target.value)}
              placeholder="Search OPAC catalog by book title, author, or ISBN..."
              className="flex-1 text-xs focus:outline-none font-medium"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-50 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Call No</th>
                  <th className="py-2.5 px-3">Book Title &amp; Author</th>
                  <th className="py-2.5 px-3">Shelf</th>
                  <th className="py-2.5 px-3 text-center">Available Copies</th>
                  <th className="py-2.5 px-3 text-right">Circulation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredBooks.map(b => (
                  <tr key={b.id}>
                    <td className="py-2.5 px-3 font-mono font-bold text-sky-800">{b.callNo}</td>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-slate-900 block">{b.title}</span>
                      <span className="text-[11px] text-slate-500">{b.author} &bull; ISBN {b.isbn}</span>
                    </td>
                    <td className="py-2.5 px-3 font-mono">{b.shelf}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold">{b.availableCopies} / {b.totalCopies}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        disabled={b.availableCopies === 0}
                        onClick={() => handleIssueBook(b.id)}
                        className="px-3 py-1 rounded bg-sky-700 text-white font-bold hover:bg-sky-800 disabled:opacity-40 cursor-pointer"
                      >
                        Reserve / Issue
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'helpdesk' && (
        <div className="space-y-5">
          <form onSubmit={handleCreateTicket} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row gap-3 items-end text-xs">
            <div className="flex-1 w-full">
              <label className="font-bold text-slate-700 block mb-1">Issue Subject</label>
              <input type="text" required value={ticketSubj} onChange={(e) => setTicketSubj(e.target.value)} placeholder="Describe IT, LMS, Exam, or Fee issue..." className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50" />
            </div>
            <div className="w-full sm:w-48">
              <label className="font-bold text-slate-700 block mb-1">Support Queue</label>
              <select value={ticketCat} onChange={(e) => setTicketCat(e.target.value as HelpdeskTicket['category'])} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                <option>IT &amp; LMS</option>
                <option>Examination</option>
                <option>Finance &amp; Fee</option>
                <option>Hostel &amp; Transport</option>
              </select>
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-sky-700 text-white font-bold flex items-center gap-1.5 cursor-pointer shrink-0">
              <Plus className="w-4 h-4" /> Submit Ticket
            </button>
          </form>

          <div className="space-y-3">
            {tickets.map(t => (
              <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sky-800">{t.ticketNo}</span>
                    <span className="px-2 py-0.2 rounded bg-slate-100 font-bold">{t.category}</span>
                    <span className="text-slate-400">{t.createdDate}</span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 mt-1">{t.subject}</h4>
                  <p className="text-slate-500">By: {t.submittedBy} &bull; Assigned: {t.assignedTo}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full font-bold ${t.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {t.status}
                  </span>
                  {t.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => {
                        setTickets(prev => prev.map(x => x.id === t.id ? { ...x, status: 'Resolved' } : x));
                        success('Ticket Resolved', `${t.ticketNo} closed.`);
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-700 text-white font-bold cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'alumni' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {[
            { name: 'Engr. Omar Farooq', batch: 'BSSE 2019', role: 'Senior Cloud Architect @ Systems Ltd', city: 'Islamabad' },
            { name: 'Dr. Hina Bashir', batch: 'BSCS 2018', role: 'AI Research Scientist @ NUST / ETH', city: 'Zurich / Rawalpindi' },
            { name: 'Hamza Javed', batch: 'BBA 2021', role: 'Corporate Finance Lead @ HBL HQ', city: 'Karachi' }
          ].map(a => (
            <div key={a.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-1.5">
              <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-bold text-[10px]">Verified Alumni &bull; {a.batch}</span>
              <h4 className="font-bold text-sm text-slate-900 pt-1">{a.name}</h4>
              <p className="text-slate-700 font-medium">{a.role}</p>
              <p className="text-slate-500">{a.city}</p>
            </div>
          ))}
        </div>
      )}
    </ErpModuleShell>
  );
};
