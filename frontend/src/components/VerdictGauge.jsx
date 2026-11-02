import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';

export default function VerdictGauge({ verdict, score, visionScore, nlpScore }) {
  const isPhish = verdict === 'PHISHING';
  const isSusp = verdict === 'SUSPICIOUS';

  const badgeColor = isPhish
    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
    : isSusp
    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';

  const strokeColor = isPhish
    ? '#EF4444'
    : isSusp
    ? '#F59E0B'
    : '#10B981';

  const percentage = Math.round((score || 0) * 100);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Circular Gauge */}
      <div className="relative w-36 h-36 flex items-center justify-center my-2">
        <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#1F2937"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke={strokeColor}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        <div className="absolute flex flex-col items-center">
          <span className="text-3xl font-bold font-mono text-white tracking-tighter">
            {percentage}%
          </span>
          <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">
            Risk Score
          </span>
        </div>
      </div>

      {/* Verdict Pill */}
      <div className={`mt-3 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border text-xs font-semibold uppercase tracking-wider ${badgeColor}`}>
        {isPhish ? (
          <ShieldAlert className="w-4 h-4" />
        ) : isSusp ? (
          <AlertTriangle className="w-4 h-4" />
        ) : (
          <ShieldCheck className="w-4 h-4" />
        )}
        <span>{verdict || 'UNSCANNED'}</span>
      </div>

      {/* Multi-modal breakdown chips */}
      <div className="w-full mt-6 pt-4 border-t border-gray-800/80 grid grid-cols-2 gap-2 text-center text-xs">
        <div className="p-2 rounded-lg bg-gray-900/50 border border-gray-800">
          <div className="text-gray-400 text-[10px]">Vision Modality</div>
          <div className="font-mono font-medium text-white mt-0.5">
            {visionScore !== null && visionScore !== undefined
              ? `${Math.round(visionScore * 100)}%`
              : 'N/A'}
          </div>
        </div>
        <div className="p-2 rounded-lg bg-gray-900/50 border border-gray-800">
          <div className="text-gray-400 text-[10px]">NLP Modality</div>
          <div className="font-mono font-medium text-white mt-0.5">
            {nlpScore !== null && nlpScore !== undefined
              ? `${Math.round(nlpScore * 100)}%`
              : 'N/A'}
          </div>
        </div>
      </div>
    </div>
  );
}
