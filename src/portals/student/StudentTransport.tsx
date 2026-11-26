import React from 'react';
import { Car, Clock, MapPin, Phone, CheckCircle2 } from 'lucide-react';

export const StudentTransport: React.FC = () => {
  const routes = [
    { route: 'Route 1: Rawalpindi Saddar • Faizabad', busNo: 'UOP-BUS-04', driver: 'Muhammad Aslam', phone: '0301-5544112', morning: '07:00 AM', return: '04:15 PM', status: 'Active' },
    { route: 'Route 2: Islamabad Zero Point • G-9', busNo: 'UOP-BUS-07', driver: 'Tariq Mehmood', phone: '0333-8877221', morning: '07:15 AM', return: '04:15 PM', status: 'Active' },
    { route: 'Route 3: Taxila • Wah Cantt • Hassan Abdal', busNo: 'UOP-BUS-02', driver: 'Javed Iqbal', phone: '0345-9911003', morning: '07:30 AM', return: '04:15 PM', status: 'Active' },
    { route: 'Route 4: Gujar Khan • Mandra • Potohar Campus', busNo: 'UOP-BUS-09', driver: 'Nadeem Khan', phone: '0312-4466889', morning: '07:20 AM', return: '04:15 PM', status: 'Active' },
  ];

  return (
    <div className="space-y-4 max-w-7xl mx-auto font-sans select-none animate-fade-in">
      <div className="rounded-sm border border-slate-300 bg-white shadow-xs overflow-hidden">
        <div
          className="py-2.5 px-4 text-white font-bold text-sm tracking-wide"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          University Transport Routes &amp; Bus Schedules
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="p-3 bg-teal-50 border border-teal-200 rounded text-xs text-teal-900 flex items-center justify-between">
            <span>Student Transport Card Standing: <strong>Active Shuttle Pass (Spring 2026)</strong></span>
            <span className="font-bold text-emerald-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Validated
            </span>
          </div>

          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 border-r border-slate-200">Designated Route</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Bus Identifier</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Morning Pickup</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Afternoon Return</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Driver Contact</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {routes.map(r => (
                <tr key={r.busNo} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-3 border-r border-slate-200 font-bold text-slate-900">{r.route}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200 font-mono text-teal-800">{r.busNo}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200">{r.morning}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200">{r.return}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200 font-mono">{r.driver} ({r.phone})</td>
                  <td className="py-2.5 px-3 text-emerald-700 font-bold">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
