import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UOPLogo } from '../components/common/UOPLogo';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  RotateCw,
  Info,
  KeyRound,
  ShieldCheck,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, error, clearError, user } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('S24-0151');
  const [password, setPassword] = useState('Student123');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDemoPills, setShowDemoPills] = useState(false);

  // 3D Card Interactive Tilt State
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });

  // Handle 3D perspective mouse movement
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Subtle 3D tilt (max 7 degrees)
    const rotateY = ((x - centerX) / centerX) * 6;
    const rotateX = -((y - centerY) / centerY) * 6;
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setTilt({ rotateX, rotateY, glareX, glareY, active: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  };

  // If already authenticated, redirect
  React.useEffect(() => {
    if (user) {
      navigate(`/${user.role}/dashboard`, { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      toastError('Missing Fields', 'Please enter your student roll number or email.');
      return;
    }

    setIsSubmitting(true);
    const ok = await login(username, password, true);
    setIsSubmitting(false);

    if (ok) {
      success('Welcome to UOP Portal', 'Authentication successful.');
    }
  };

  const fillCredentials = (userVal: string, passVal: string) => {
    setUsername(userVal);
    setPassword(passVal);
    clearError();
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans select-none"
      style={{
        background: 'linear-gradient(135deg, #142033 0%, #1E2E47 45%, #13408B 100%)'
      }}
    >
      {/* Official Campus Backdrop Overlay */}
      <img
        src="/uop-campus.webp"
        alt="University of Potohar Campus"
        className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
      />
      {/* 3D Atmospheric Glowing Ambient Orbs matching #DDAD65 Gold & #13408B Royal Blue */}
      <div className="absolute top-[-10%] left-[-10%] w-[550px] h-[550px] bg-[#DDAD65]/15 rounded-full blur-[140px] pointer-events-none animate-float-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[550px] h-[550px] bg-[#13408B]/25 rounded-full blur-[140px] pointer-events-none animate-float-reverse" />
      <div className="absolute top-[40%] right-[20%] w-[350px] h-[350px] bg-[#DDAD65]/10 rounded-full blur-[110px] pointer-events-none" />

      {/* Subtle Geometric 3D Dot Matrix Overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage: 'radial-gradient(rgba(221, 173, 101, 0.22) 1px, transparent 1px)',
          backgroundSize: '28px 28px'
        }}
      />

      {/* Top Institutional Badge */}
      <div className="mb-4 flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1E2E47]/80 backdrop-blur-md border border-[#DDAD65]/40 text-[11px] font-bold text-[#DDAD65] shadow-sm animate-fade-in">
        <Sparkles className="w-3.5 h-3.5 text-[#DDAD65]" />
        <span className="tracking-wider font-display">UNIVERSITY OF POTOHAR &bull; UNIFIED ERP &amp; SIS</span>
      </div>

      {/* Top University Branding Logo with 3D Crest */}
      <div className="mb-6 flex flex-col items-center animate-fade-in">
        <UOPLogo size="lg" variant="white" showSisText={true} />
      </div>

      {/* 3D Perspective Card Wrapper */}
      <div
        className="w-full max-w-[400px] perspective-1000 z-10"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          ref={cardRef}
          className="w-full rounded-2xl bg-white overflow-hidden border border-white/40 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.65),0_15px_30px_-10px_rgba(16,76,56,0.35),0_0_0_1px_rgba(255,255,255,0.3)] transition-transform duration-200 ease-out relative"
          style={{
            transform: tilt.active
              ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(1.02, 1.02, 1.02)`
              : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
          }}
        >
          {/* Dynamic 3D Glare Lighting Sheen */}
          <div
            className="absolute inset-0 pointer-events-none z-20 opacity-0 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 0.35 : 0,
              background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 65%)`
            }}
          />

          {/* 3D Header Bar matching Website Primary Navy (#1E2E47) -> Royal Blue (#13408B) + Royal Gold (#DDAD65) */}
          <div
            className="py-4 px-6 text-center text-white relative overflow-hidden border-b-2 border-[#DDAD65]"
            style={{
              background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
            }}
          >
            {/* Top Gloss Highlight Line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#DDAD65] to-transparent" />

            <h2 className="text-2xl font-extrabold tracking-wide font-display text-[#DDAD65] drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
              Portal Sign In
            </h2>
            <p className="text-[11px] text-slate-200 font-medium tracking-wider mt-0.5 uppercase">
              University of Potohar &bull; Academic &amp; ERP Gateway
            </p>
          </div>

          {/* Card Body */}
          <div className="p-6 sm:p-7 space-y-4.5 bg-gradient-to-b from-white to-slate-50/70">
            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 shadow-xs animate-shake">
                <Info className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username / Roll Number Input with 3D Inset Depth */}
              <div>
                <div className="flex items-stretch rounded-lg border border-slate-300/90 focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-500/20 focus-within:shadow-[0_4px_16px_rgba(20,184,166,0.15)] overflow-hidden transition-all bg-[#edf4fc] shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)]">
                  <div className="bg-gradient-to-b from-slate-100 to-slate-200/90 px-3.5 flex items-center justify-center border-r border-slate-300 text-slate-600 shrink-0 shadow-xs">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) clearError();
                    }}
                    placeholder="S24-0151"
                    className="w-full bg-transparent px-3.5 py-2.5 text-sm text-slate-800 font-semibold placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-between mt-1 px-1">
                  <p className="text-[11px] text-slate-500 font-mono font-medium">
                    Format: <span className="text-teal-700 font-bold">S23-1234</span> / <span className="text-slate-600">F26-2345</span>
                  </p>
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                    Roll No
                  </span>
                </div>
              </div>

              {/* Password Input with 3D Inset Depth */}
              <div>
                <div className="flex items-stretch rounded-lg border border-slate-300/90 focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-500/20 focus-within:shadow-[0_4px_16px_rgba(20,184,166,0.15)] overflow-hidden transition-all bg-[#edf4fc] shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)]">
                  <div className="bg-gradient-to-b from-slate-100 to-slate-200/90 px-3.5 flex items-center justify-center border-r border-slate-300 text-slate-600 shrink-0 shadow-xs">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) clearError();
                    }}
                    placeholder="••••••"
                    className="w-full bg-transparent px-3.5 py-2.5 text-sm text-slate-800 font-semibold placeholder-slate-400 focus:outline-none tracking-wider"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="px-3.5 flex items-center justify-center text-slate-400 hover:text-slate-700 focus:outline-none transition-colors"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* 3D Push Button matching Website Button Tokens (#1E2E47 bg + #DDAD65 Gold text, hover #13408B) */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-lg text-[#DDAD65] font-display font-extrabold text-sm tracking-wider uppercase transition-all shadow-[inset_0_1px_0_rgba(221,173,101,0.35),0_8px_22px_-4px_rgba(30,46,71,0.5)] hover:shadow-[inset_0_1px_0_rgba(221,173,101,0.55),0_10px_28px_-4px_rgba(19,64,139,0.55)] hover:brightness-110 active:translate-y-0.5 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 group border border-[#DDAD65]/40"
                style={{
                  background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
                }}
              >
                <span>{isSubmitting ? 'Authenticating...' : 'Login'}</span>
                {!isSubmitting && (
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Quick Demo Credentials Toggle & Public Apply Button */}
      <div className="mt-5 text-center z-10 space-y-2.5">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            to="/apply"
            className="text-xs text-[#1E2E47] bg-[#DDAD65] hover:bg-[#eac68d] font-extrabold px-4 py-1.5 rounded-full shadow-md transition-all inline-flex items-center gap-1.5"
          >
            Online Admission Form (/apply) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setShowDemoPills(!showDemoPills)}
            className="text-xs text-teal-200 hover:text-white flex items-center justify-center gap-1.5 font-medium transition-colors bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-full border border-white/20 shadow-xs"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-300" />
            {showDemoPills ? 'Hide Demo Role Credentials' : 'Click here for Demo Role Logins (All 8 Portals)'}
          </button>
        </div>

        {showDemoPills && (
          <div className="mt-3 p-3.5 bg-slate-900/80 backdrop-blur-md rounded-2xl border border-white/20 max-w-xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] animate-scale-up shadow-2xl">
            <button
              type="button"
              onClick={() => fillCredentials('S24-0151', 'Student123')}
              className="p-2 bg-gradient-to-r from-teal-900/60 to-slate-800 text-teal-100 rounded-lg border border-teal-500/30 font-semibold hover:border-teal-400 text-left transition-all hover:scale-105"
            >
              🎓 Student <span className="block text-[10px] text-teal-300 font-mono">S24-0151</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('faculty@uop.edu.pk', 'Faculty123')}
              className="p-2 bg-gradient-to-r from-indigo-900/60 to-slate-800 text-indigo-100 rounded-lg border border-indigo-500/30 font-semibold hover:border-indigo-400 text-left transition-all hover:scale-105"
            >
              👨‍🏫 Faculty <span className="block text-[10px] text-indigo-300 font-mono">faculty@uop</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('clerk@uop.edu.pk', 'Clerk123')}
              className="p-2 bg-gradient-to-r from-amber-900/70 to-slate-800 text-amber-100 rounded-lg border border-amber-400/40 font-semibold hover:border-amber-300 text-left transition-all hover:scale-105"
            >
              🗂️ Dept Clerk <span className="block text-[10px] text-amber-300 font-mono">clerk@uop</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('dean@uop.edu.pk', 'Dean123')}
              className="p-2 bg-gradient-to-r from-[#9F6E23]/70 to-[#1E2E47] text-amber-100 rounded-lg border border-[#DDAD65]/50 font-semibold hover:border-[#DDAD65] text-left transition-all hover:scale-105"
            >
              👑 Faculty Dean <span className="block text-[10px] text-[#DDAD65] font-mono">dean@uop</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('hod@uop.edu.pk', 'Hod123')}
              className="p-2 bg-gradient-to-r from-rose-900/60 to-slate-800 text-rose-100 rounded-lg border border-rose-500/30 font-semibold hover:border-rose-400 text-left transition-all hover:scale-105"
            >
              🏛️ HOD (CS) <span className="block text-[10px] text-rose-300 font-mono">hod@uop</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('finance@uop.edu.pk', 'Finance123')}
              className="p-2 bg-gradient-to-r from-emerald-900/60 to-slate-800 text-emerald-100 rounded-lg border border-emerald-500/30 font-semibold hover:border-emerald-400 text-left transition-all hover:scale-105"
            >
              💼 Finance <span className="block text-[10px] text-emerald-300 font-mono">finance@uop</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('admin@uop.edu.pk', 'Admin123')}
              className="p-2 bg-gradient-to-r from-slate-700/80 to-slate-800 text-slate-100 rounded-lg border border-slate-500/30 font-semibold hover:border-slate-400 text-left transition-all hover:scale-105"
            >
              📋 Registrar <span className="block text-[10px] text-slate-300 font-mono">admin@uop</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('superadmin@uop.edu.pk', 'Admin123')}
              className="p-2 bg-gradient-to-r from-sky-900/60 to-slate-800 text-sky-100 rounded-lg border border-sky-500/30 font-semibold hover:border-sky-400 text-left transition-all hover:scale-105"
            >
              ⚡ Super Admin <span className="block text-[10px] text-sky-300 font-mono">superadmin@uop</span>
            </button>
          </div>
        )}
      </div>

      {/* Floating 3D Security Sync Badge matching bottom-right of Image 1 */}
      <div className="fixed bottom-4 right-4 bg-white/90 backdrop-blur-md py-1.5 px-3 rounded-full shadow-[0_8px_20px_rgba(0,0,0,0.25)] border border-white/60 flex items-center gap-2 text-xs font-semibold text-slate-700 hover:scale-105 transition-transform cursor-pointer group">
        <RotateCw className="w-4 h-4 text-blue-600 animate-spin-slow group-hover:rotate-180 transition-transform" />
        <span className="text-[11px] font-sans font-bold text-slate-800">TLS 256-Bit SSL</span>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
      </div>
    </div>
  );
};
