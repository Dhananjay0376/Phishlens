import React from 'react';
import { AlertTriangle, ShieldCheck, Flame, Compass, Radio, Waves } from 'lucide-react';

export default function VerdictGauge({ verdict, score, visionScore, nlpScore }) {
  const isPhish = verdict === 'PHISHING';
  const isSusp = verdict === 'SUSPICIOUS';
  const isSafe = verdict === 'SAFE';

  const percentage = Math.round((score || 0) * 100);
  
  // Calculate simulated depth in meters: 0% = 12m (surface), 100% = 4800m (abyssal trench)
  const depthMeters = Math.round(12 + (percentage / 100) * 4788);

  const themeColor = isPhish
    ? {
        border: 'border-rose-500/40',
        text: 'text-sonar-crimson',
        bg: 'bg-rose-500/10',
        stroke: '#FF2A5F',
        glow: 'rgba(255, 42, 95, 0.25)',
        label: 'ABYSSAL DECEPTION DETECTED',
        depthClass: 'HADAL ZONE // CRITICAL',
        artThumb: '/art/ocean-abyss.jpg'
      }
    : isSusp
    ? {
        border: 'border-amber-500/40',
        text: 'text-sonar-amber',
        bg: 'bg-amber-500/10',
        stroke: '#F59E0B',
        glow: 'rgba(245, 158, 11, 0.25)',
        label: 'TURBULENT ANOMALY DETECTED',
        depthClass: 'BATHYAL ZONE // SUSPICIOUS',
        artThumb: '/art/solitude-reflection.jpg'
      }
    : {
        border: 'border-emerald-500/40',
        text: 'text-sonar-emerald',
        bg: 'bg-emerald-500/10',
        stroke: '#00F5A0',
        glow: 'rgba(0, 245, 160, 0.25)',
        label: 'SURFACE SANCTUARY CONFIRMED',
        depthClass: 'EPIPELAGIC ZONE // CLEAR WATER',
        artThumb: '/art/floating-island.jpg'
      };

  const circumference = 2 * Math.PI * 46;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="hud-panel hud-corner rounded-2xl p-6 relative overflow-hidden flex flex-col items-center">
      
      {/* Background Periscope Art Watermark */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <img
          src={themeColor.artThumb}
          alt="Periscope horizon"
          className="w-full h-full object-cover filter saturate-150 blur-sm scale-110"
        />
        <div className="absolute inset-0 bg-[#04070F]/70" />
      </div>

      {/* Background Sonar Rings */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
        <div className="w-64 h-64 border border-sonar-cyan rounded-full animate-ping" style={{ animationDuration: '6s' }} />
        <div className="w-48 h-48 border border-sonar-cyan rounded-full absolute" />
        <div className="w-32 h-32 border border-sonar-cyan rounded-full absolute" />
      </div>

      {/* Header bar */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-abyss-border font-mono text-[10px] text-gray-400 relative z-10">
        <span className="flex items-center space-x-1">
          <Compass className="w-3 h-3 text-sonar-cyan" />
          <span>ACOUSTIC VERDICT GAUGE</span>
        </span>
        <span className="text-gray-500 tracking-wider">DEPTH: {depthMeters}m</span>
      </div>

      {/* Central Sonar & Gauge Display */}
      <div className="relative w-44 h-44 flex items-center justify-center my-4 z-10">
        {/* Radar cross lines */}
        <div className="absolute w-full h-[1px] bg-cyan-500/15 pointer-events-none" />
        <div className="absolute h-full w-[1px] bg-cyan-500/15 pointer-events-none" />

        {/* Circular Periscope Reticle image cutout */}
        <div className="absolute w-32 h-32 rounded-full overflow-hidden opacity-25 border border-sonar-cyan/30 pointer-events-none">
          <img src={themeColor.artThumb} alt="Reticle target" className="w-full h-full object-cover" />
        </div>

        <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 110 110">
          <circle
            cx="55"
            cy="55"
            r="46"
            stroke="rgba(30, 48, 77, 0.5)"
            strokeWidth="6"
            fill="transparent"
          />
          <circle
            cx="55"
            cy="55"
            r="46"
            stroke={themeColor.stroke}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
            style={{ filter: `drop-shadow(0 0 8px ${themeColor.glow})` }}
          />
        </svg>

        <div className="absolute flex flex-col items-center text-center">
          <span className="text-4xl font-bold font-mono tracking-tighter text-white">
            {percentage}%
          </span>
          <span className="text-[10px] uppercase font-mono tracking-widest text-gray-400 mt-0.5">
            THREAT RISK
          </span>
          <span className="text-[9px] font-mono text-sonar-cyan/80 mt-1">
            -{depthMeters} METERS
          </span>
        </div>
      </div>

      {/* Verdict Pill Badge */}
      <div className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold tracking-widest uppercase relative z-10 ${themeColor.border} ${themeColor.text} ${themeColor.bg}`}>
        {isPhish ? (
          <Flame className="w-4 h-4 animate-bounce" />
        ) : isSusp ? (
          <AlertTriangle className="w-4 h-4" />
        ) : (
          <ShieldCheck className="w-4 h-4" />
        )}
        <span>{verdict || 'CALIBRATING'}</span>
      </div>

      <div className="font-mono text-[10px] text-gray-400 tracking-wider mt-2 relative z-10">
        {themeColor.depthClass}
      </div>

      {/* Hydrophone Dual Modality Sensors */}
      <div className="w-full mt-5 pt-4 border-t border-abyss-border grid grid-cols-2 gap-3 text-center text-xs relative z-10">
        
        {/* Vision Hydrophone */}
        <div className="p-2.5 rounded-lg bg-abyss-900/80 border border-abyss-border">
          <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-1">
            <span>VISION SENSOR</span>
            <span className="text-gray-500">OPTICAL</span>
          </div>
          <div className="font-mono font-bold text-sm text-white">
            {visionScore !== null && visionScore !== undefined
              ? `${Math.round(visionScore * 100)}%`
              : 'OFFLINE'}
          </div>
          <div className="w-full bg-abyss-800 h-1 rounded-full mt-1.5 overflow-hidden">
            <div
              className="h-full bg-sonar-cyan transition-all duration-700"
              style={{ width: `${Math.round((visionScore || 0) * 100)}%` }}
            />
          </div>
        </div>

        {/* NLP Hydrophone */}
        <div className="p-2.5 rounded-lg bg-abyss-900/80 border border-abyss-border">
          <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-1">
            <span>NLP SENSOR</span>
            <span className="text-gray-500">ACOUSTIC</span>
          </div>
          <div className="font-mono font-bold text-sm text-white">
            {nlpScore !== null && nlpScore !== undefined
              ? `${Math.round(nlpScore * 100)}%`
              : 'OFFLINE'}
          </div>
          <div className="w-full bg-abyss-800 h-1 rounded-full mt-1.5 overflow-hidden">
            <div
              className="h-full bg-sonar-emerald transition-all duration-700"
              style={{ width: `${Math.round((nlpScore || 0) * 100)}%` }}
            />
          </div>
        </div>

      </div>

    </div>
  );
}
