import React from 'react';
import { Waves, AlertOctagon, Flame, Anchor } from 'lucide-react';

export default function StatsSummaryCards({ stats }) {
  if (!stats) return null;

  const cards = [
    {
      code: 'LOG_01',
      label: 'SURFACE PINGS ANALYZED',
      val: stats.total_scans,
      icon: Waves,
      accent: 'border-cyan-500/30 text-sonar-cyan bg-cyan-500/10',
      glow: 'shadow-[0_0_20px_rgba(0,242,254,0.06)]'
    },
    {
      code: 'THREAT_02',
      label: 'ABYSSAL DECEPTIONS',
      val: stats.phishing_count,
      icon: Flame,
      accent: 'border-rose-500/30 text-sonar-crimson bg-rose-500/10',
      glow: 'shadow-[0_0_20px_rgba(255,42,95,0.08)]'
    },
    {
      code: 'ANOMALY_03',
      label: 'TURBULENT / SUSPICIOUS',
      val: stats.suspicious_count,
      icon: AlertOctagon,
      accent: 'border-amber-500/30 text-sonar-amber bg-amber-500/10',
      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.08)]'
    },
    {
      code: 'CLEAR_04',
      label: 'VERIFIED HAVENS (SAFE)',
      val: stats.safe_count,
      icon: Anchor,
      accent: 'border-emerald-500/30 text-sonar-emerald bg-emerald-500/10',
      glow: 'shadow-[0_0_20px_rgba(0,245,160,0.08)]'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={i}
            className={`hud-panel hud-corner rounded-xl p-4 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${card.glow}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[10px] text-gray-500 tracking-wider">
                [{card.code}]
              </span>
              <div className={`p-1.5 rounded-md border ${card.accent}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div>
              <div className="text-2xl font-bold font-mono tracking-tight text-white mb-0.5">
                {card.val}
              </div>
              <div className="text-[10px] uppercase font-mono tracking-wider text-gray-400">
                {card.label}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
