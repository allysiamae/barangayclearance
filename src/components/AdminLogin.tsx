/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, User, ShieldCheck, AlertCircle, ArrowLeft, Building, HelpCircle } from 'lucide-react';
import { AdminCredentials, BarangaySettings } from '../types';

interface AdminLoginProps {
  settings: BarangaySettings;
  onLoginSuccess: (admin: AdminCredentials) => void;
  onGoBack: () => void;
}

export default function AdminLogin({ settings, onLoginSuccess, onGoBack }: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all security fields.');
      return;
    }

    setIsLoading(true);

    // Simulated secure check
    setTimeout(() => {
      setIsLoading(false);
      // Admin username: admin, password: barangay2026
      if (username.toLowerCase() === 'admin' && password === 'barangay2026') {
        onLoginSuccess({
          username: 'Corazon Tecson',
          id: 'SEC-2026-02',
          role: 'Secretary'
        });
      } else if (username.toLowerCase() === 'captain' && password === 'captain2026') {
        onLoginSuccess({
          username: settings.barangayCaptain,
          id: 'CAPT-2026-01',
          role: 'Captain'
        });
      } else {
        setError('Invalid Security Username or Key Code. Please check the credentials below.');
      }
    }, 800);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      {/* Blue Header Section */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 p-8 text-center text-white relative">
        <div className="absolute top-4 left-4">
          <button 
            type="button"
            onClick={onGoBack}
            className="text-blue-200 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            title="Go Back to Main Page"
          >
            <ArrowLeft size={18} />
          </button>
        </div>
        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3">
          <Lock className="text-amber-400" size={24} />
        </div>
        <h2 className="text-xl font-bold tracking-tight">Barangay Admin Portal</h2>
        <p className="text-xs text-blue-200 mt-1 uppercase font-semibold tracking-wider font-mono">Barangay {settings.barangayName}</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-900 rounded-xl text-xs font-semibold flex items-start gap-2.5">
            <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
            <div>{error}</div>
          </div>
        )}

        {/* Username Field */}
        <div>
          <label htmlFor="adminUsername" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Officer Username
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
            <input
              type="text"
              id="adminUsername"
              placeholder="e.g. admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 focus:border-blue-800 rounded-xl outline-hidden text-sm focus:ring-1 focus:ring-blue-600/20 disabled:bg-slate-50 transition-colors"
              autoFocus
            />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <label htmlFor="adminPassword" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Security Passcode
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
            <input
              type="password"
              id="adminPassword"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 focus:border-blue-800 rounded-xl outline-hidden text-sm focus:ring-1 focus:ring-blue-600/20 disabled:bg-slate-50 transition-colors"
            />
          </div>
        </div>

        {/* Action button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-800 hover:bg-blue-900 disabled:bg-blue-300 text-white font-bold py-3 px-4 rounded-xl shadow-xs transition-colors cursor-pointer text-sm flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <span>Securing Connection...</span>
          ) : (
            <>
              <ShieldCheck size={18} /> Authenticate Session
            </>
          )}
        </button>

        {/* Info Badge with Sandbox Credentials */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <div className="flex gap-2 text-slate-500 font-medium text-xs justify-center items-center">
            <HelpCircle size={14} className="text-blue-800" />
            <span>Sandbox Demonstration Access:</span>
          </div>
          {/* <div className="grid grid-cols-2 gap-2 text-[11px] text-center bg-slate-50 border border-slate-100 p-3 rounded-xl select-all font-mono">
            <div className="border-r border-slate-200">
              <span className="text-slate-400 block pb-0.5">Secretary role</span>
              <p className="font-bold text-slate-700">User: <span className="text-blue-800">admin</span></p>
              <p className="font-bold text-slate-700">Pass: <span className="text-blue-800">barangay2026</span></p>
            </div>
            <div>
              <span className="text-slate-400 block pb-0.5">Captain role</span>
              <p className="font-bold text-slate-700">User: <span className="text-blue-800">captain</span></p>
              <p className="font-bold text-slate-700">Pass: <span className="text-blue-800">captain2026</span></p>
            </div>
          </div> */}
        </div>
      </form>
    </div>
  );
}
