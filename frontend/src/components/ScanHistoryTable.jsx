import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, ExternalLink, MessageSquareQuote } from 'lucide-react';

export default function ScanHistoryTable({ history, onSelectScan, onOpenFeedback }) {
  if (!history || history.length === 0) {
    return (
      <div className="bg-[#111827] border border-gray-800 rounded-2xl p-8 text-center text-xs text-gray-400">
        No scan records found in database telemetry yet. Run your first analysis above!
      </div>
    );
  }

  const getBadge = (verdict) => {
    if (verdict === 'PHISHING') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
          <ShieldAlert className="w-3 h-3" />
          <span>PHISHING</span>
        </span>
      );
    }
    if (verdict === 'SUSPICIOUS') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <AlertTriangle className="w-3 h-3" />
          <span>SUSPICIOUS</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <ShieldCheck className="w-3 h-3" />
        <span>SAFE</span>
      </span>
    );
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl overflow-hidden mt-8 shadow-xl">
      <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Recent Security Audit Logs</h3>
        <span className="text-xs text-gray-400 font-mono">SQLite Persistent Store</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-gray-900/60 text-gray-400 uppercase text-[10px] font-semibold border-b border-gray-800">
            <tr>
              <th className="px-6 py-3">Scan ID</th>
              <th className="px-6 py-3">Target / Subject</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Verdict</th>
              <th className="px-6 py-3">Score</th>
              <th className="px-6 py-3">Timestamp</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60">
            {history.map((row) => (
              <tr key={row.id} className="hover:bg-gray-900/40 transition-colors">
                <td className="px-6 py-3.5 font-mono text-gray-400">#{row.id}</td>
                <td className="px-6 py-3.5 max-w-xs truncate font-mono text-gray-200" title={row.target}>
                  {row.target}
                </td>
                <td className="px-6 py-3.5">
                  <span className="uppercase text-[10px] font-semibold px-2 py-0.5 bg-gray-800 text-gray-300 rounded">
                    {row.scan_type}
                  </span>
                </td>
                <td className="px-6 py-3.5">{getBadge(row.verdict)}</td>
                <td className="px-6 py-3.5 font-mono font-medium text-white">
                  {Math.round(row.final_score * 100)}%
                </td>
                <td className="px-6 py-3.5 text-gray-400 whitespace-nowrap">
                  {row.created_at ? new Date(row.created_at).toLocaleTimeString() : 'Just now'}
                </td>
                <td className="px-6 py-3.5 text-right space-x-2">
                  <button
                    onClick={() => onSelectScan(row)}
                    className="text-blue-400 hover:text-blue-300 font-medium inline-flex items-center space-x-1"
                  >
                    <span>Inspect</span>
                  </button>
                  <button
                    onClick={() => onOpenFeedback(row)}
                    className="text-gray-400 hover:text-white p-1 hover:bg-gray-800 rounded transition-colors"
                    title="Analyst Feedback / False Positive Report"
                  >
                    <MessageSquareQuote className="w-3.5 h-3.5" />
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
