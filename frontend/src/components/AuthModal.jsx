import React, { useState } from 'react';
import { X, Mail, Lock, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'magic'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === 'magic') {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: window.location.origin },
        });
        if (otpError) throw otpError;
        setMessage('Magic link sent! Check your email inbox to sign in and sync.');
      } else if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;
        if (data?.session) {
          onAuthSuccess?.(data.session.user);
          onClose();
        } else {
          setMessage('Account created! Check your email to confirm, then sign in.');
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        onAuthSuccess?.(data.user);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="hud-panel hud-corner rounded-2xl w-full max-w-md p-6 relative shadow-2xl border border-abyss-border">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-abyss-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-2 text-sonar-cyan mb-1 font-mono text-xs">
          <ShieldCheck className="w-4 h-4" />
          <span className="font-bold tracking-wider uppercase">CLOUD SYNC AUTHENTICATION</span>
        </div>
        <p className="text-[11px] font-mono text-gray-400 mb-4">
          Sign in with your email ID to store and sync scan logs across all your devices.
        </p>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1.5 mb-5 p-1 rounded-xl bg-abyss-950 border border-abyss-border font-mono text-[11px]">
          {[
            { id: 'signin', label: 'SIGN IN' },
            { id: 'signup', label: 'SIGN UP' },
            { id: 'magic', label: 'MAGIC LINK' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setError(null);
                setMessage(null);
              }}
              className={`py-1.5 rounded-lg transition-all ${
                mode === tab.id
                  ? 'bg-sonar-cyan/20 text-sonar-cyan border border-sonar-cyan/40 font-bold'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 font-mono">
          <div>
            <label className="block text-[11px] text-gray-300 mb-1.5 uppercase tracking-wider">
              EMAIL ADDRESS
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@example.com"
                className="w-full bg-abyss-950 border border-abyss-border rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-sonar-cyan"
              />
            </div>
          </div>

          {mode !== 'magic' && (
            <div>
              <label className="block text-[11px] text-gray-300 mb-1.5 uppercase tracking-wider">
                PASSWORD
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-abyss-950 border border-abyss-border rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-sonar-cyan"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px]">
              {error}
            </div>
          )}

          {message && (
            <div className="p-2.5 rounded-xl bg-sonar-emerald/15 border border-sonar-emerald/40 text-sonar-emerald text-[11px]">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-sonar-cyan to-teal-400 text-abyss-950 font-bold text-xs uppercase py-2.5 px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(0,242,254,0.3)] disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {mode === 'magic'
                ? 'SEND MAGIC LINK'
                : mode === 'signup'
                ? 'CREATE SYNC ACCOUNT'
                : 'SIGN IN & SYNC LOGS'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
