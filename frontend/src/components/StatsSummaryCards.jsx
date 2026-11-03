import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, Activity } from 'lucide-react';

export default function StatsSummaryCards({ stats }) {
  if (!stats) return null;

  const cards = [
    {
      label: 'Total Analyzed',
      val: stats.total_scans,
      icon: Activity,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
    },
    {
      label: 'Phishing Identified',
      val: stats.phishing_count,
      icon: ShieldAlert,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
    },
    {
      label: 'Suspicious Flagged',
      val: stats.suspicious_count,
      icon: AlertTriangle,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    },
    {
      label: 'Safe Verified',
      val: stats.safe_count,
      icon: ShieldCheck,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={i}
            className="bg-[#111827] border border-gray-800 rounded-2xl p-4 flex items-center space-x-3.5"
          >
            <div className={`p-2.5 rounded-xl border ${card.color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-white font-mono">{card.val}</div>
              <div className="text-xs text-gray-400">{card.label}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
