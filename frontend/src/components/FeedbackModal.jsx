import React, { useState } from 'react';
import { X, ThumbsUp, ThumbsDown, Check, Loader2 } from 'lucide-react';
import { submitFeedback } from '../api/client';

export default function FeedbackModal({ scan, onClose, onSuccess }) {
  const [isCorrect, setIsCorrect] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!scan) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitFeedback(scan.id, isCorrect, comment);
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
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-sm font-semibold text-white mb-1">
          Analyst Verification & Feedback
        </h3>
        <p className="text-xs text-gray-400 mb-4">
          Scan ID #{scan.id} — <span className="font-mono text-gray-300">{scan.target?.slice(0, 40)}...</span>
        </p>

        {submitted ? (
          <div className="py-8 text-center text-emerald-400 flex flex-col items-center space-y-2">
            <Check className="w-8 h-8 p-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full" />
            <p className="text-xs font-semibold">Feedback submitted successfully!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-2">
                Was the platform verdict ({scan.verdict}) accurate?
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsCorrect(true)}
                  className={`flex items-center justify-center space-x-2 py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                    isCorrect
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                      : 'border-gray-800 text-gray-400 hover:border-gray-700'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>Accurate Verdict</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCorrect(false)}
                  className={`flex items-center justify-center space-x-2 py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                    !isCorrect
                      ? 'bg-rose-500/10 border-rose-500/40 text-rose-400'
                      : 'border-gray-800 text-gray-400 hover:border-gray-700'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                  <span>False Positive/Negative</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Analyst Notes / Observations
              </label>
              <textarea
                rows={3}
                placeholder="E.g. Legitimate internal password reset, brand whitelist requested..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs px-4 py-2 rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Feedback</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
