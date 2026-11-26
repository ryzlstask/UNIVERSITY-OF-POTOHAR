import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Shield, KeyRound, Lock, User, Phone, Mail } from 'lucide-react';

export const StudentSettings: React.FC = () => {
  const { user, changeOwnPassword } = useAuth();
  const { success, error } = useToast();

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass || !newPass) {
      error('Fields Required', 'Please enter your current and new passwords.');
      return;
    }
    if (newPass.length < 6) {
      error('Password Too Short', 'New password must be at least 6 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      error('Password Mismatch', 'New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    const res = await changeOwnPassword(currentPass, newPass);
    setSubmitting(false);

    if (!res.ok) {
      error('Password Update Failed', res.error || 'Current password is incorrect.');
      return;
    }

    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    success('Password Changed Successfully', 'Your account credentials have been updated in SQLite.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Account Security &amp; Settings</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your student portal login credentials, active sessions, and communication preferences.
        </p>
      </div>

      {/* Account Info Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
          <User className="w-4 h-4 text-uop-blue" /> University Authentication Profile
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400">Full Name</span>
            <p className="font-bold text-slate-800 mt-0.5">{user?.name}</p>
          </div>
          <div>
            <span className="text-slate-400">Official Email</span>
            <p className="font-bold text-slate-800 mt-0.5">{user?.email}</p>
          </div>
          <div>
            <span className="text-slate-400">Identifier</span>
            <p className="font-mono font-bold text-teal-800 mt-0.5">{user?.identifier}</p>
          </div>
          <div>
            <span className="text-slate-400">Role Authority</span>
            <p className="font-bold text-slate-800 mt-0.5 capitalize">{user?.role} Access</p>
          </div>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-uop-gold-dark" /> Change University Password
        </h3>
        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">New Password</label>
            <input
              type="password"
              required
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 font-semibold text-white bg-uop-navy hover:bg-uop-blue disabled:opacity-60 rounded-lg transition-colors shadow-xs cursor-pointer"
          >
            {submitting ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};
