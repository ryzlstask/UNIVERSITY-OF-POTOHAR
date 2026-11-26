import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { initialHostelRooms, HostelRoom } from '../../data/erpData';
import { useToast } from '../../context/ToastContext';
import { formatPKR } from '../../utils/formatters';
import {
  ShoppingCart,
  Building,
  BedDouble,
  Bus,
  Plus,
  CheckCircle2
} from 'lucide-react';

export const CampusOpsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('hostel');
  const { success } = useToast();

  const [hostelRooms, setHostelRooms] = useState<HostelRoom[]>(initialHostelRooms);
  const [poList, setPoList] = useState([
    { poNo: 'PO-2026-312', item: 'HP LaserJet Pro Enterprise Printers (x6)', dept: 'Controller Exams', vendor: 'TechLink Islamabad', amount: 780000, status: 'Approved' },
    { poNo: 'PO-2026-319', item: 'Cisco Catalyst 9200 Core Network Switches', dept: 'IT NOC Directorate', vendor: 'NetSol Systems', amount: 2150000, status: 'Pending Tender' }
  ]);
  const [newPoItem, setNewPoItem] = useState('');
  const [newPoAmt, setNewPoAmt] = useState(150000);

  const tabs: ErpTab[] = [
    { id: 'procurement', label: 'Procurement & Inventory', icon: ShoppingCart },
    { id: 'facilities', label: 'Assets & Facilities Booking', icon: Building },
    { id: 'hostel', label: 'Hostel Management', icon: BedDouble },
    { id: 'transport', label: 'Campus Transport Fleet', icon: Bus }
  ];

  const handleAllocateBed = (id: string) => {
    setHostelRooms(prev =>
      prev.map(r => {
        if (r.id === id && r.occupied < r.capacity) {
          const nextOcc = r.occupied + 1;
          return { ...r, occupied: nextOcc, status: nextOcc >= r.capacity ? 'Full' : 'Available' };
        }
        return r;
      })
    );
    success('Hostel Bed Allocated', 'Student room assignment and monthly hostel challan generated.');
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPoItem.trim()) return;
    setPoList([
      {
        poNo: `PO-2026-${Math.floor(400 + Math.random() * 500)}`,
        item: newPoItem,
        dept: 'Central Procurement',
        vendor: 'Approved Vendor Panel',
        amount: newPoAmt,
        status: 'Pending Tender'
      },
      ...poList
    ]);
    setNewPoItem('');
    success('Requisition Submitted', 'Purchase Requisition forwarded to Finance Budget Control.');
  };

  return (
    <ErpModuleShell
      domainNumber="10"
      title="Campus Operations & Facilities"
      subtitle="Integrated campus logistics: central procurement & stock inventory, hall reservations, boys/girls hostel allocation, and shuttle fleet management."
      icon={Building}
      accentColor="#0f766e"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'procurement' && (
        <div className="space-y-5">
          <form onSubmit={handleCreatePO} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row gap-3 items-end text-xs">
            <div className="flex-1 w-full">
              <label className="font-bold text-slate-700 block mb-1">Procurement Item / Lab Equipment</label>
              <input type="text" required value={newPoItem} onChange={(e) => setNewPoItem(e.target.value)} placeholder="e.g. 20x Dell OptiPlex Lab Workstations" className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50" />
            </div>
            <div className="w-full sm:w-44">
              <label className="font-bold text-slate-700 block mb-1">Estimated Cost (PKR)</label>
              <input type="number" min={1000} value={newPoAmt} onChange={(e) => setNewPoAmt(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono font-bold" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-teal-700 text-white font-bold flex items-center gap-1.5 cursor-pointer shrink-0">
              <Plus className="w-4 h-4" /> Create Requisition
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-50 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">PO Number</th>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Vendor</th>
                  <th className="py-2.5 px-3 text-right">Amount (PKR)</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {poList.map(po => (
                  <tr key={po.poNo}>
                    <td className="py-2.5 px-3 font-mono font-bold text-teal-800">{po.poNo}</td>
                    <td className="py-2.5 px-3 font-bold">{po.item}</td>
                    <td className="py-2.5 px-3">{po.dept}</td>
                    <td className="py-2.5 px-3">{po.vendor}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold">{formatPKR(po.amount)}</td>
                    <td className="py-2.5 px-3"><span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">{po.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'facilities' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {[
            { room: 'Jinnah Main Auditorium', cap: '450 Seats', equip: '4K Laser Projector, Dolby PA', status: 'Available for Convocation' },
            { room: 'AI & High-Performance Computing Lab', cap: '40 Workstations', equip: 'NVIDIA RTX/DGX Node Access', status: 'Booked (CS-401)' },
            { room: 'Senate & Academic Council Room', cap: '36 Executive Seats', equip: 'Video Conferencing Array', status: 'Available' }
          ].map(f => (
            <div key={f.room} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
              <h4 className="font-bold text-sm text-slate-900">{f.room}</h4>
              <p className="text-slate-600">Capacity: <strong>{f.cap}</strong></p>
              <p className="text-slate-500">{f.equip}</p>
              <div className="pt-2 flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 font-bold">{f.status}</span>
                <button type="button" onClick={() => success('Facility Reserved', `${f.room} booking confirmed.`)} className="text-teal-700 font-bold hover:underline cursor-pointer">
                  Reserve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'hostel' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">University Residential Hostels &amp; Room Allocation</h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Hostel Block</th>
                <th className="py-2.5 px-3">Room #</th>
                <th className="py-2.5 px-3 text-center">Occupancy</th>
                <th className="py-2.5 px-3">Warden</th>
                <th className="py-2.5 px-3 text-right">Monthly Fee (PKR)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {hostelRooms.map(r => (
                <tr key={r.id}>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{r.hostelName}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-teal-800">{r.roomNo} ({r.floor})</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">{r.occupied} / {r.capacity} Beds</td>
                  <td className="py-2.5 px-3">{r.warden}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold">{formatPKR(r.monthlyFeePKR)}</td>
                  <td className="py-2.5 px-3 text-right">
                    {r.occupied < r.capacity ? (
                      <button type="button" onClick={() => handleAllocateBed(r.id)} className="px-2.5 py-1 rounded bg-teal-700 text-white font-bold cursor-pointer">
                        Allocate Bed
                      </button>
                    ) : (
                      <span className="text-slate-400 font-bold inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Full</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'transport' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {[
            { route: 'Route R-01: Rawalpindi Saddar / Mall Road → Main Campus', bus: 'UOP-BUS-04 (Hino Coaster)', driver: 'Mr. Amjad Ali', time: '07:15 AM' },
            { route: 'Route R-02: Islamabad Zero Point / G-10 → Main Campus', bus: 'UOP-BUS-07 (Yutong Coach)', driver: 'Mr. Khalid Mehmood', time: '07:20 AM' },
            { route: 'Route R-03: Taxila / Wah Cantt → Main Campus', bus: 'UOP-BUS-11 (Hino Coaster)', driver: 'Mr. Waheed Khan', time: '07:10 AM' },
            { route: 'Route R-04: Chakri / Bahria Town → Main Campus', bus: 'UOP-BUS-14 (Executive Shuttle)', driver: 'Mr. Nasir Iqbal', time: '07:25 AM' }
          ].map(t => (
            <div key={t.route} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-1.5">
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">GPS Active &bull; On Schedule</span>
              <h4 className="font-bold text-sm text-slate-900 pt-1">{t.route}</h4>
              <p className="text-slate-600">Vehicle: <strong className="font-mono">{t.bus}</strong></p>
              <p className="text-slate-500">Captain: {t.driver} &bull; Departure: <strong>{t.time}</strong></p>
            </div>
          ))}
        </div>
      )}
    </ErpModuleShell>
  );
};
