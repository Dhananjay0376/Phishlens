import React from 'react';
import { AlertCircle, CheckCircle2, Radio, Compass } from 'lucide-react';

export default function ThreatSignalsList({ signals, verdict }) {
  const isSafe = verdict === 'SAFE';

  return (
    <div className="hud-panel hud-corner rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-abyss-border">
        <div className="flex items-center space-x-2.5">
          <Radio className="w-4 h-4 text-sonar-cyan animate-pulse" />
          <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-white">
            SUBSURFACE ANOMALIES & SIGNALS
          </h3>
          <span className="text-[10px] px-2 py-0.5 bg-sonar-cyan/10 text-sonar-cyan border border-sonar-cyan/30 rounded-full font-mono">
            {signals?.length || 0} DETECTED
          </span>
        </div>
        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
          EXPLAINABLE AI ENGINE
        </span>
      </div>

      {!signals || signals.length === 0 ? (
        <div className="p-4 rounded-xl bg-sonar-emerald/5 border border-sonar-emerald/20 text-sonar-emerald flex items-start space-x-3.5 text-xs">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-sonar-emerald" />
          <div>
            <p className="font-mono font-bold tracking-wide text-white">
              WATERS TRANQUIL — ZERO ANOMALOUS VECTORS
            </p>
            <p className="text-gray-400 mt-1 font-sans text-xs leading-relaxed">
              Target exhibits natural domain age, organic visual DOM hierarchy, and authentic cryptographic signature parameters.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {signals.map((sig, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-abyss-900/70 border border-abyss-border flex items-start space-x-3 text-xs hover:border-sonar-cyan/30 transition-colors group"
            >
              <div className="p-1 rounded bg-rose-500/10 border border-rose-500/20 text-sonar-crimson mt-0.5 group-hover:scale-105 transition-transform">
                <AlertCircle className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[10px] font-mono text-sonar-cyan tracking-wider">
                    VECTOR_SIG_#{String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[9px] font-mono text-gray-500 uppercase">
                    HIGH CONFIDENCE
                  </span>
                </div>
                <div className="text-gray-200 font-mono text-[11px] leading-relaxed">
                  {sig}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
