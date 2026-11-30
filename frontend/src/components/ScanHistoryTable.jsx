import React from 'react';
import { ShieldCheck, Flame, AlertTriangle, ExternalLink, MessageSquareQuote, Compass, Anchor } from 'lucide-react';

export default function ScanHistoryTable({ history, onSelectScan, onOpenFeedback }) {
  if (!history || history.length === 0) {
    return (
      <div className="hud-panel hud-corner rounded-2xl p-8 text-center text-xs font-mono text-gray-400 mt-8">
        <Anchor className="w-8 h-8 text-sonar-cyan/40 mx-auto mb-2 animate-bounce" />
        <div>NO HYDROGRAPHIC LOG RECORDS REGISTERED YET.</div>
        <div className="text-[10px] text-gray-500 mt-1">Transmit your initial radar ping above to archive acoustic telemetry.</div>
      </div>
    );
  }

  const getBadge = (verdict) => {
    if (verdict === 'PHISHING') {
      return (
        <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/10 text-sonar-crimson border border-rose-500/30">
          <Flame className="w-3 h-3" />
          <span>PHISHING</span>
        </span>
      );
    }
    if (verdict === 'SUSPICIOUS') {
      return (
        <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-sonar-amber border border-amber-500/30">
          <AlertTriangle className="w-3 h-3" />
          <span>SUSPICIOUS</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-sonar-emerald border border-emerald-500/30">
        <ShieldCheck className="w-3 h-3" />
        <span>SAFE</span>
      </span>
    );
  };

  return (
    <div className="hud-panel hud-corner rounded-2xl overflow-hidden mt-8">
      
      {/* Header bar */}
      <div className="px-6 py-4 border-b border-abyss-border flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <Compass className="w-4 h-4 text-sonar-cyan" />
          <h3 className="text-xs font-mono font-bold tracking-widest text-white uppercase">
            HYDROGRAPHIC SCAN LOGBOOK & ARCHIVE
          </h3>
        </div>
        <span className="text-[10px] text-gray-400 font-mono tracking-wider">
          SQLITE TELEMETRY VAULT
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-abyss-900/80 text-gray-400 uppercase text-[9px] font-bold tracking-widest border-b border-abyss-border">
            <tr>
              <th className="px-6 py-3">ENTRY_ID</th>
              <th className="px-6 py-3">TARGET CARRIER / SUBJECT</th>
              <th className="px-6 py-3">SENSOR</th>
              <th className="px-6 py-3">VERDICT</th>
              <th className="px-6 py-3">DEPTH / SCORE</th>
              <th className="px-6 py-3">TIMESTAMP</th>
              <th className="px-6 py-3 text-right">TELEMETRY</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-abyss-border/60">
            {history.map((row) => (
              <tr key={row.id} className="hover:bg-abyss-800/40 transition-colors group">
                <td className="px-6 py-3.5 font-bold text-gray-300">
                  <span className="text-sonar-cyan">#{String(row.id).padStart(3, '0')}</span>
                </td>
                <td className="px-6 py-3.5 max-w-xs truncate text-gray-200">
                  <span title={row.target} className="hover:text-sonar-cyan transition-colors">
                    {row.target}
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-abyss-950 border border-abyss-border text-gray-300 uppercase">
                    {row.scan_type}
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  {getBadge(row.verdict)}
                </td>
                <td className="px-6 py-3.5">
                  <span className="font-bold text-white">
                    {Math.round((row.final_score || 0) * 100)}%
                  </span>
                </td>
                <td className="px-6 py-3.5 text-gray-400 text-[10px]">
                  {new Date(row.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </td>
                <td className="px-6 py-3.5 text-right space-x-2">
                  <button
                    onClick={() => onSelectScan(row)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-abyss-900 border border-abyss-border hover:border-sonar-cyan/40 text-[10px] text-gray-300 hover:text-sonar-cyan transition-all"
                  >
                    <span>INSPECT</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => onOpenFeedback(row)}
                    className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-abyss-900 border border-abyss-border hover:border-sonar-emerald/40 text-[10px] text-gray-400 hover:text-sonar-emerald transition-all"
                    title="Provide Ground-Truth Feedback"
                  >
                    <MessageSquareQuote className="w-3 h-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
