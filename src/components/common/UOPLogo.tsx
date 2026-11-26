import React from 'react';

interface UOPLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark' | 'white';
  showSisText?: boolean;
}

export const UOPLogo: React.FC<UOPLogoProps> = ({
  size = 'md',
  variant = 'white',
  showSisText = true
}) => {
  const sizeMap = {
    sm: { img: 'w-11 h-12', title: 'text-xs', sub: 'text-[9px]' },
    md: { img: 'w-14 h-16', title: 'text-sm', sub: 'text-[10px]' },
    lg: { img: 'w-18 h-20', title: 'text-base', sub: 'text-xs' },
    xl: { img: 'w-22 h-24', title: 'text-lg', sub: 'text-sm' },
  };

  const current = sizeMap[size];
  const isDark = variant === 'dark';
  const titleColor = isDark ? 'text-[#1E2E47]' : 'text-white';
  const goldColor = isDark ? 'text-[#9F6E23]' : 'text-[#DDAD65]';

  return (
    <div className="flex items-center gap-3 select-none group">
      {/* Official University of Potohar Crest downloaded from official website */}
      <div className="relative shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-0.5">
        <div className={`p-1 rounded-xl ${isDark ? 'bg-[#1E2E47] shadow-md' : 'bg-white/10 backdrop-blur-sm border border-[#DDAD65]/35 shadow-[0_8px_20px_rgba(0,0,0,0.35)]'}`}>
          <img
            src="/uop-logo.png"
            alt="University of Potohar Official Crest"
            className={`${current.img} object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)]`}
          />
        </div>
      </div>

      {/* Official Website Typography: Montserrat + Royal Gold #DDAD65 */}
      <div className="flex flex-col leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display font-extrabold uppercase tracking-wide ${
              size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
            } ${titleColor}`}
          >
            University of Potohar
          </span>
        </div>

        {showSisText ? (
          <>
            <span className={`font-display font-bold uppercase tracking-[0.18em] text-[10px] mt-0.5 ${goldColor}`}>
              Student Information System
            </span>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="px-1.5 py-0.2 rounded text-[9px] font-black tracking-widest bg-[#DDAD65] text-[#1E2E47] shadow-xs">
                UOP
              </span>
              <span className={`text-[9px] font-sans font-semibold tracking-wide ${isDark ? 'text-slate-500' : 'text-slate-300'}`}>
                Tariq Sharif Smart City
              </span>
            </div>
          </>
        ) : (
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="px-1.5 py-0.2 rounded text-[9px] font-black tracking-widest bg-[#DDAD65] text-[#1E2E47]">
              UOP ERP
            </span>
            <span className={`text-[10px] font-sans font-semibold ${goldColor}`}>
              Excellence &bull; Innovation
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
