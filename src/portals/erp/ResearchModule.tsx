import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { initialPublications, initialResearchGrants, ResearchPublication } from '../../data/erpData';
import { useToast } from '../../context/ToastContext';
import { formatPKR } from '../../utils/formatters';
import {
  FlaskConical,
  BookOpen,
  Coins,
  GraduationCap,
  Plus
} from 'lucide-react';

export const ResearchModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('publications');
  const { success } = useToast();

  const [publications, setPublications] = useState<ResearchPublication[]>(initialPublications);
  const [grants] = useState(initialResearchGrants);

  const [pubTitle, setPubTitle] = useState('');
  const [pubJournal, setPubJournal] = useState('');
  const [pubCat, setPubCat] = useState<'W' | 'X' | 'Y'>('W');

  const tabs: ErpTab[] = [
    { id: 'supervision', label: 'Research Supervision (MS/PhD)', icon: GraduationCap },
    { id: 'publications', label: 'Publications & Conferences', icon: BookOpen, badge: `${publications.length}` },
    { id: 'grants', label: 'Research Grants (ORIC)', icon: Coins }
  ];

  const handleAddPub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTitle.trim() || !pubJournal.trim()) return;
    setPublications([
      {
        id: `pub_${Date.now()}`,
        title: pubTitle,
        authors: 'UOP Research Faculty',
        department: 'Computer Science',
        journalName: pubJournal,
        hecCategory: pubCat,
        impactFactor: pubCat === 'W' ? 5.2 : 2.1,
        year: 2026,
        doi: `10.1109/UOP.2026.${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'Published'
      },
      ...publications
    ]);
    setPubTitle('');
    setPubJournal('');
    success('Publication Indexed', 'Added to UOP ORIC Research Repository.');
  };

  return (
    <ErpModuleShell
      domainNumber="11"
      title="Research, Innovation & ORIC Publications"
      subtitle="Office of Research, Innovation & Commercialization (ORIC): MS/PhD thesis supervision, HEC W/X/Y journals, and funded grant utilization."
      icon={FlaskConical}
      accentColor="#4c1d95"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'supervision' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">Active MS &amp; PhD Thesis Supervision Registry</h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Scholar</th>
                <th className="py-2.5 px-3">Degree</th>
                <th className="py-2.5 px-3">Thesis Title</th>
                <th className="py-2.5 px-3">HEC Approved Supervisor</th>
                <th className="py-2.5 px-3">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-2.5 px-3 font-bold">Usman Tariq (PHD-CS-24-02)</td>
                <td className="py-2.5 px-3">PhD Computer Science</td>
                <td className="py-2.5 px-3">Zero-Trust Quantum-Safe Federated Learning for Healthcare</td>
                <td className="py-2.5 px-3">Dr. Saif Ullah Khan</td>
                <td className="py-2.5 px-3"><span className="px-2 py-0.5 rounded bg-violet-100 text-violet-800 font-bold">BASR Synopsis Approved</span></td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold">Sanaullah Qureshi (MS-SE-25-09)</td>
                <td className="py-2.5 px-3">MS Software Engineering</td>
                <td className="py-2.5 px-3">Automated LLM-Assisted Requirements Smell Detection</td>
                <td className="py-2.5 px-3">Dr. Gullelala Jadoon</td>
                <td className="py-2.5 px-3"><span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Final Defense Ready</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'publications' && (
        <div className="space-y-5">
          <form onSubmit={handleAddPub} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row gap-3 items-end text-xs">
            <div className="flex-1 w-full">
              <label className="font-bold text-slate-700 block mb-1">Paper / Conference Title</label>
              <input type="text" required value={pubTitle} onChange={(e) => setPubTitle(e.target.value)} placeholder="Enter IEEE / Springer / Elsevier paper title..." className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50" />
            </div>
            <div className="w-full sm:w-52">
              <label className="font-bold text-slate-700 block mb-1">Journal / Venue</label>
              <input type="text" required value={pubJournal} onChange={(e) => setPubJournal(e.target.value)} placeholder="e.g. IEEE Access" className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50" />
            </div>
            <div className="w-full sm:w-28">
              <label className="font-bold text-slate-700 block mb-1">HEC Category</label>
              <select value={pubCat} onChange={(e) => setPubCat(e.target.value as 'W' | 'X' | 'Y')} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-bold">
                <option value="W">W-Cat</option>
                <option value="X">X-Cat</option>
                <option value="Y">Y-Cat</option>
              </select>
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-violet-800 text-white font-bold flex items-center gap-1.5 cursor-pointer shrink-0">
              <Plus className="w-4 h-4" /> Log Paper
            </button>
          </form>

          <div className="space-y-3">
            {publications.map(p => (
              <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded bg-violet-100 text-violet-900 font-black">HEC {p.hecCategory}-Category &bull; IF: {p.impactFactor}</span>
                  <span className="font-mono text-slate-500">DOI: {p.doi}</span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 pt-1">{p.title}</h4>
                <p className="text-slate-600">Authors: <strong>{p.authors}</strong> &bull; {p.journalName} ({p.year})</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'grants' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {grants.map(g => {
            const pct = Math.round((g.utilizedPKR / g.totalAmountPKR) * 100);
            return (
              <div key={g.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">{g.fundingAgency}</span>
                  <span className="font-mono font-bold text-slate-600">{g.grantCode}</span>
                </div>
                <h4 className="font-bold text-sm text-slate-900">{g.title}</h4>
                <p className="text-slate-600">Principal Investigator: <strong>{g.piName}</strong> &bull; {g.duration}</p>
                <div>
                  <div className="flex justify-between font-mono font-bold mb-1">
                    <span>Utilized: {formatPKR(g.utilizedPKR)}</span>
                    <span>Award: {formatPKR(g.totalAmountPKR)} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-violet-700 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ErpModuleShell>
  );
};
