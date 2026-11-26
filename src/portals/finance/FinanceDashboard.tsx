import React from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { StatsCard } from '../../components/common/StatsCard';
import { formatPKR, formatDate } from '../../utils/formatters';
import { DollarSign, CheckCircle2, Clock, AlertTriangle, TrendingUp, Receipt, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';

export const FinanceDashboard: React.FC = () => {
  const { feeVouchers, students } = useUniversityData();

  // Compute metrics in PKR
  const totalRevenue = feeVouchers.reduce((acc, v) => acc + v.totalAmount, 0);
  const collectedRevenue = feeVouchers.filter(v => v.status === 'paid').reduce((acc, v) => acc + v.totalAmount, 0);
  const outstandingRevenue = feeVouchers.filter(v => v.status === 'unpaid' || v.status === 'overdue').reduce((acc, v) => acc + v.totalAmount, 0);
  const pendingVerification = feeVouchers.filter(v => v.status === 'pending_verification').length;

  // Monthly collection mock
  const monthlyRevenueData = [
    { month: 'Sep', collected: 24500000, target: 26000000 },
    { month: 'Oct', collected: 18200000, target: 19000000 },
    { month: 'Nov', collected: 15400000, target: 16000000 },
    { month: 'Dec', collected: 12100000, target: 14000000 },
    { month: 'Jan', collected: 28900000, target: 30000000 },
    { month: 'Feb', collected: 21500000, target: 22000000 }
  ];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#0f766e] text-white p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">
              Treasury &amp; Financial Directorate &bull; Fiscal Year 2025–2026
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight">
              Finance &amp; Fee Management
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 font-light">
              Automated 1Link bank voucher generation, tuition collections, and endowment disbursements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/finance/generate-vouchers"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#C8A66A] hover:bg-[#d9be8b] text-slate-900 transition-all shadow-sm"
            >
              + Generate Fee Voucher
            </Link>
            <Link
              to="/finance/collections"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all backdrop-blur"
            >
              Verify Transactions ({pendingVerification})
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards in PKR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Billed Revenue"
          value={formatPKR(totalRevenue)}
          subtitle="Spring 2026 Invoiced Sum"
          icon={Receipt}
          accentColor="#047857"
        />
        <StatsCard
          title="Collected Fees"
          value={formatPKR(collectedRevenue)}
          subtitle="Deposited in HBL Master Account"
          icon={CheckCircle2}
          accentColor="#0f766e"
          trend={{ value: '+14.2%', isPositive: true }}
        />
        <StatsCard
          title="Outstanding Dues"
          value={formatPKR(outstandingRevenue)}
          subtitle="Pending student payments"
          icon={AlertTriangle}
          accentColor="#b91c1c"
          badge="Action Required"
        />
        <StatsCard
          title="Scholarship Aid"
          value="PKR 8.5M"
          subtitle="HEC &amp; UOP Merit Endowment"
          icon={Award}
          accentColor="#C8A66A"
        />
      </div>

      {/* Monthly Collections Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif font-bold text-base text-slate-900">Monthly Tuition Fee Collections (PKR)</h3>
            <p className="text-xs text-slate-500">Actual collections vs budgeted fiscal targets</p>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            HBL 1Link Gateway
          </span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis
                tickFormatter={(val) => `${(val / 1000000).toFixed(0)}M`}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <Tooltip
                formatter={(val: any) => [formatPKR(val), 'Amount']}
                contentStyle={{ backgroundColor: '#064e3b', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
              />
              <Bar dataKey="collected" fill="#047857" radius={[4, 4, 0, 0]} name="Collected" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transaction Activity */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-serif font-bold text-base text-slate-900">Recent Voucher Transactions</h3>
          <Link to="/finance/collections" className="text-xs font-semibold text-emerald-700 hover:underline">
            All Vouchers
          </Link>
        </div>

        <div className="space-y-3">
          {feeVouchers.slice(0, 4).map(v => (
            <div key={v.id} className="p-3 rounded-lg border border-slate-100 hover:bg-slate-50 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded">
                  {v.voucherNo}
                </span>
                <h4 className="font-bold text-xs text-slate-900 mt-1">{v.studentName} ({v.studentRollNo})</h4>
                <p className="text-[11px] text-slate-500">Semester {v.semester} &bull; Due: {formatDate(v.dueDate)}</p>
              </div>
              <div className="text-right space-y-1">
                <span className="font-bold text-sm text-slate-900 block">{formatPKR(v.totalAmount)}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  v.status === 'paid' ? 'bg-emerald-100 text-emerald-800' :
                  v.status === 'overdue' ? 'bg-rose-100 text-rose-800' :
                  'bg-amber-100 text-amber-800'
                }`}>
                  {v.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
