import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export default function ThreatSignalsList({ signals, verdict }) {
  const isSafe = verdict === 'SAFE';

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white flex items-center space-x-2">
          <span>Triggered Threat Signals</span>
          <span className="text-xs px-2 py-0.5 bg-gray-800 text-gray-400 rounded-full font-mono">
            {signals?.length || 0}
          </span>
        </h3>
        <span className="text-[11px] text-gray-400">Explainable AI</span>
      </div>

      {!signals || signals.length === 0 ? (
        <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-400 flex items-start space-x-3 text-xs">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">No Critical Threat Indicators Triggered</p>
            <p className="text-gray-400 mt-0.5">
              Target exhibits standard structural characteristics without high-confidence brand impersonation or urgency patterns.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {signals.map((sig, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 flex items-start space-x-3 text-xs hover:border-gray-700 transition-colors"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="text-gray-200 font-mono text-[11px] leading-relaxed">
                {sig}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
