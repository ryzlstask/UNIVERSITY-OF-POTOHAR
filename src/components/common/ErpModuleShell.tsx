import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';

export interface ErpTab {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

interface ErpModuleShellProps {
  domainNumber: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  accentColor?: string;
  tabs: ErpTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const ErpModuleShell: React.FC<ErpModuleShellProps> = ({
  domainNumber,
  title,
  subtitle,
  icon: Icon,
  accentColor = '#102B46',
  tabs,
  activeTab,
  onTabChange,
  actions,
  children
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && tabs.some(t => t.id === tabParam)) {
      onTabChange(tabParam);
    }
  }, [searchParams, tabs, onTabChange]);

  const handleSelectTab = (id: string) => {
    onTabChange(id);
    setSearchParams({ tab: id });
  };

  return (
    <div className="space-y-5 font-sans animate-fade-in">
      {/* 3D Enterprise Domain Banner matching UOP Website Palette (#1E2E47 + #13408B + #DDAD65) */}
      <div
        className="rounded-2xl p-5 sm:p-6 text-white relative overflow-hidden shadow-[0_18px_38px_-10px_rgba(30,46,71,0.45)] border border-[#DDAD65]/35"
        style={{
          background: `linear-gradient(120deg, #1E2E47 0%, ${accentColor} 55%, #13408B 100%)`
        }}
      >
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#DDAD65]/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md border border-[#DDAD65]/40 flex items-center justify-center shrink-0 shadow-inner">
              <Icon className="w-6 h-6 text-[#DDAD65]" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-[#DDAD65] text-[#1E2E47]">
                  ERP Domain {domainNumber}
                </span>
                <span className="text-[11px] text-[#DDAD65] font-semibold">University of Potohar</span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight drop-shadow-sm">
                {title}
              </h1>
              <p className="text-xs text-slate-200/90 mt-0.5 max-w-2xl">{subtitle}</p>
            </div>
          </div>

          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>

        {/* Sub-module Pill Tabs */}
        <div role="tablist" className="relative z-10 mt-5 pt-3 border-t border-white/15 flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-[0_6px_16px_rgba(0,0,0,0.25)] -translate-y-0.5'
                    : 'bg-white/10 text-white/85 hover:bg-white/20 hover:text-white border border-white/10'
                }`}
              >
                <TabIcon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-700' : 'text-amber-300'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold ${
                      isActive ? 'bg-teal-100 text-teal-800' : 'bg-amber-400/25 text-amber-200'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Sub-module Content */}
      <div>{children}</div>
    </div>
  );
};
