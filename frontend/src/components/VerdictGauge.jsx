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
        border: 'border-red-500/60',
        text: 'text-sonar-crimson',
        bg: 'bg-red-950/60',
        stroke: '#FF5555',
        blockFill: 'bg-[#FF5555]',
        glow: 'rgba(255, 85, 85, 0.3)',
        label: 'ABYSSAL DECEPTION DETECTED',
        depthClass: 'HADAL ZONE // CRITICAL',
        artThumb: '/art/ocean-abyss.jpg'
      }
    : isSusp
    ? {
        border: 'border-amber-500/60',
        text: 'text-sonar-amber',
        bg: 'bg-amber-950/60',
        stroke: '#FFAA00',
        blockFill: 'bg-[#FFAA00]',
        glow: 'rgba(255, 170, 0, 0.3)',
        label: 'TURBULENT ANOMALY DETECTED',
        depthClass: 'BATHYAL ZONE // SUSPICIOUS',
        artThumb: '/art/solitude-reflection.jpg'
      }
    : {
        border: 'border-emerald-500/60',
        text: 'text-sonar-emerald',
        bg: 'bg-emerald-950/60',
        stroke: '#55FF55',
        blockFill: 'bg-[#55FF55]',
        glow: 'rgba(85, 255, 85, 0.3)',
        label: 'SURFACE SANCTUARY CONFIRMED',
        depthClass: 'EPIPELAGIC ZONE // CLEAR WATER',
        artThumb: '/art/floating-island.jpg'
      };

  const totalSegments = 20;
  const filledSegments = Math.round((percentage / 100) * totalSegments);

  return (
    <div className="hud-panel hud-corner p-6 relative overflow-hidden flex flex-col items-center">
      
      {/* Background Art Watermark */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <img
          src={themeColor.artThumb}
          alt="Periscope horizon"
          className="w-full h-full object-cover filter saturate-150 scale-110"
        />
        <div className="absolute inset-0 bg-[#0E0E12]/80" />
      </div>

      {/* Header bar */}
      <div className="w-full flex items-center justify-between pb-3 border-b-2 border-black/60 font-mono text-[10px] text-gray-300 relative z-10">
        <span className="flex items-center space-x-1.5">
          <Compass className="w-3.5 h-3.5 text-sonar-cyan" />
          <span>ACOUSTIC VERDICT GAUGE</span>
        </span>
        <span className="text-gray-400 tracking-wider">DEPTH: {depthMeters}m</span>
      </div>

      {/* Central Blocky Risk Readout & Segmented Minecraft XP-Style Meter */}
      <div className="relative w-full flex flex-col items-center justify-center my-5 z-10">
        <div className="px-6 py-4 bg-[#121218] border-2 border-black shadow-[inset_2px_2px_0_rgba(255,255,255,0.12),inset_-2px_-2px_0_rgba(0,0,0,0.7)] flex flex-col items-center text-center mb-4 w-full">
          <span className={`text-4xl font-bold font-display tracking-tight ${themeColor.text}`} style={{ textShadow: '3px 3px 0 #000' }}>
            {percentage}%
          </span>
          <span className="text-[10px] uppercase font-mono tracking-widest text-gray-300 mt-2">
            THREAT RISK
          </span>
          <span className="text-[9px] font-mono text-sonar-cyan mt-1">
            -{depthMeters} METERS
          </span>
        </div>

        {/* 20-Segment Minecraft XP / Health Bar */}
        <div className="w-full p-1.5 bg-[#09090C] border-2 border-[#3C3C4A] grid grid-cols-20 gap-1" style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}>
          {Array.from({ length: totalSegments }).map((_, idx) => {
            const active = idx < filledSegments;
            return (
              <div
                key={idx}
                className={`h-4 border border-black transition-all duration-300 ${
                  active
                    ? `${themeColor.blockFill} shadow-[inset_1px_1px_0_rgba(255,255,255,0.45),inset_-1px_-1px_0_rgba(0,0,0,0.4)]`
                    : 'bg-[#1A1A22]'
                }`}
              />
            );
          })}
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
