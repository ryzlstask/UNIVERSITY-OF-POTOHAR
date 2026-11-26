import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { useToast } from '../../context/ToastContext';
import {
  CreditCard,
  MessageSquare,
  Fingerprint,
  Plug,
  CheckCircle2,
  RefreshCw,
  Send
} from 'lucide-react';

export const IntegrationsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('payment');
  const { success } = useToast();

  const [gateways, setGateways] = useState([
    { id: 'gw_1', name: '1Link / KuickPay Bill Aggregator', merchantId: 'UOP-1LNK-99412', mode: 'Production', active: true, latency: '112ms' },
    { id: 'gw_2', name: 'HBL Pay & IBFT Settlement API', merchantId: 'HBL-POTOHAR-01', mode: 'Production', active: true, latency: '148ms' },
    { id: 'gw_3', name: 'JazzCash / Easypaisa Mobile Wallet', merchantId: 'JC-UOP-2026', mode: 'Sandbox Ready', active: false, latency: '210ms' }
  ]);

  const [testSmsPhone, setTestSmsPhone] = useState('+92 300 1234567');
  const [biometrics, setBiometrics] = useState([
    { id: 'bio_1', terminal: 'Main Gate Turnstile 01 (ZKTeco FaceID)', ip: '10.14.2.101', logsToday: 1842, status: 'Online' },
    { id: 'bio_2', terminal: 'CS Block Attendance Terminal 04', ip: '10.14.8.44', logsToday: 615, status: 'Online' },
    { id: 'bio_3', terminal: 'Admin & HR Biometric Kiosk', ip: '10.14.1.12', logsToday: 234, status: 'Online' }
  ]);

  const tabs: ErpTab[] = [
    { id: 'payment', label: 'Payment & Banking Gateways', icon: CreditCard, badge: '1Link' },
    { id: 'messaging', label: 'SMS & Email Gateways', icon: MessageSquare },
    { id: 'biometric', label: 'Biometric Integration', icon: Fingerprint, badge: 'Synced' }
  ];

  const toggleGateway = (id: string) => {
    setGateways(prev => prev.map(g => g.id === id ? { ...g, active: !g.active } : g));
    success('Gateway Config Updated', 'Payment provider connection state toggled.');
  };

  return (
    <ErpModuleShell
      domainNumber="13"
      title="Enterprise Integrations & Gateway Setup"
      subtitle="Configure Pakistani banking/1Link fee challan APIs, PTA branded SMS & SMTP mail relays, and campus biometric attendance terminals."
      icon={Plug}
      accentColor="#0284c7"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'payment' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {gateways.map(g => (
            <div key={g.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${g.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                    {g.active ? 'Connected' : 'Standby'}
                  </span>
                  <span className="font-mono text-slate-400">{g.latency}</span>
                </div>
                <h4 className="font-serif font-bold text-sm text-slate-900">{g.name}</h4>
                <p className="font-mono text-slate-500 mt-1">Merchant ID: {g.merchantId}</p>
                <p className="text-slate-600 mt-1">Environment: <strong>{g.mode}</strong></p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => toggleGateway(g.id)} className={`flex-1 py-2 rounded-lg font-bold text-white cursor-pointer ${g.active ? 'bg-slate-700' : 'bg-sky-700'}`}>
                  {g.active ? 'Disable' : 'Enable'}
                </button>
                <button type="button" onClick={() => success('Webhook Ping 200 OK', `${g.name} responded in ${g.latency}.`)} className="px-3 py-2 rounded-lg border border-slate-200 font-bold hover:bg-slate-50 cursor-pointer">
                  Ping
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'messaging' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="font-serif font-bold text-base text-slate-900">PTA Branded SMS Gateway (`UOP-EDU`)</h3>
            <p className="text-slate-600">Dispatches instant fee challan alerts, attendance warnings (&lt;75%), and exam result notifications.</p>
            <div className="flex gap-2">
              <input type="text" value={testSmsPhone} onChange={(e) => setTestSmsPhone(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-slate-300 font-mono" />
              <button type="button" onClick={() => success('Test SMS Dispatched', `Branded alert sent to ${testSmsPhone} via UOP-EDU.`)} className="px-4 py-2 rounded-lg bg-sky-700 text-white font-bold flex items-center gap-1.5 cursor-pointer">
                <Send className="w-3.5 h-3.5" /> Send Test
              </button>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
            <h3 className="font-serif font-bold text-base text-slate-900">Official University SMTP Mail Server</h3>
            <p className="font-mono text-slate-600">Host: smtp.uop.edu.pk &bull; Port: 587 (STARTTLS)</p>
            <p className="font-mono text-slate-600">Sender: noreply@uop.edu.pk (DKIM &amp; SPF Verified)</p>
            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold pt-2">
              <CheckCircle2 className="w-4 h-4" /> Daily Quota: 4,120 / 50,000 Transactional Emails
            </span>
          </div>
        </div>
      )}

      {activeTab === 'biometric' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-base text-slate-900">Biometric &amp; RFID Campus Terminal Sync</h3>
            <button type="button" onClick={() => {
              setBiometrics(prev => prev.map(b => ({ ...b, logsToday: b.logsToday + 12 })));
              success('Biometric Sync Complete', 'All campus ZKTeco & RFID terminals synchronized.');
            }} className="px-3 py-1.5 rounded-lg bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <RefreshCw className="w-3.5 h-3.5" /> Force Sync Now
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {biometrics.map(b => (
              <div key={b.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">{b.status}</span>
                <h4 className="font-bold text-slate-900">{b.terminal}</h4>
                <p className="font-mono text-slate-500">IP: {b.ip}</p>
                <p className="font-mono font-bold text-sky-800">{b.logsToday.toLocaleString()} punches synced today</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </ErpModuleShell>
  );
};
