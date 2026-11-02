import React, { useState } from 'react';
import { X, ThumbsUp, ThumbsDown, Check, Loader2, Compass } from 'lucide-react';
import { submitFeedback } from '../api/client';
import { saveUserFeedback } from '../lib/supabase';

export default function FeedbackModal({ scan, user, onClose, onSuccess }) {
  const [isCorrect, setIsCorrect] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!scan) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (user) {
        await saveUserFeedback(user.id, scan.id, isCorrect, comment);
      } else {
        await submitFeedback(scan.id, isCorrect, comment);
      }
      setSubmitted(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1200);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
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
          <Compass className="w-4 h-4" />
          <span className="font-bold tracking-wider uppercase">GROUND TRUTH VERIFICATION</span>
        </div>
        <p className="text-[11px] font-mono text-gray-400 mb-4">
          LOG #{scan.id} — <span className="text-gray-300">{scan.target?.slice(0, 38)}...</span>
        </p>

        {submitted ? (
          <div className="py-8 text-center text-sonar-emerald flex flex-col items-center space-y-2 font-mono">
            <Check className="w-8 h-8 p-1.5 bg-sonar-emerald/10 border border-sonar-emerald/30 rounded-full" />
            <p className="text-xs font-bold tracking-wider">VERIFICATION LOGGED TO NEURAL STORE!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-gray-300 mb-2">
                WAS SONAR VERDICT ({scan.verdict}) ACCURATE?
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsCorrect(true)}
                  className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl border text-xs font-mono transition-all ${
                    isCorrect
                      ? 'bg-sonar-emerald/15 border-sonar-emerald text-sonar-emerald shadow-[0_0_12px_rgba(0,245,160,0.2)]'
                      : 'border-abyss-border bg-abyss-950/60 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>VERIFIED TRUE</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCorrect(false)}
                  className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl border text-xs font-mono transition-all ${
                    !isCorrect
                      ? 'bg-rose-500/15 border-rose-500 text-sonar-crimson shadow-[0_0_12px_rgba(255,42,95,0.2)]'
                      : 'border-abyss-border bg-abyss-950/60 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                  <span>ANOMALY / FALSE</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1.5">
                ANALYST RECONNAISSANCE OBSERVATIONS
              </label>
              <textarea
                rows={3}
                placeholder="E.g. Legitimate internal password reset, brand whitelist requested..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full bg-abyss-950 border border-abyss-border rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-gray-600 focus:outline-none focus:border-sonar-cyan resize-none"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-mono text-gray-400 hover:text-white hover:bg-abyss-800 transition-colors"
              >
                ABORT
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center space-x-2 bg-gradient-to-r from-sonar-cyan to-teal-400 text-abyss-950 font-mono font-bold text-xs uppercase px-4 py-2 rounded-xl transition-all shadow-[0_0_15px_rgba(0,242,254,0.3)] disabled:opacity-50 cursor-pointer"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>LOG TO DATABASE</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
