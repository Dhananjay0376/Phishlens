import React from 'react';
import { Compass, Radio, Activity, ExternalLink, ShieldCheck } from 'lucide-react';

export default function Navbar({ backendOnline }) {
  return (
    <header className="border-b border-abyss-border bg-abyss-950/85 backdrop-blur-md sticky top-0 z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between">
        
        {/* Brand identity */}
        <div className="flex items-center space-x-3.5">
          <div className="relative p-2.5 bg-sonar-cyan/10 border border-sonar-cyan/30 rounded-lg text-sonar-cyan shadow-[0_0_15px_rgba(0,242,254,0.15)]">
            <Compass className="w-5 h-5 animate-spin-slow" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-sonar-emerald animate-ping" />
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <span className="font-display font-bold text-lg tracking-[0.2em] text-white">
                PHISHLENS
              </span>
              <span className="text-[10px] px-2 py-0.5 bg-sonar-cyan/10 text-sonar-cyan border border-sonar-cyan/30 rounded font-mono font-bold tracking-widest uppercase">
                OBSERVATORY 1.0
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-mono tracking-wider">
              ABYSSAL RADAR & DEEP-SEA MULTI-MODAL THREAT TELEMETRY
            </p>
          </div>
        </div>

        {/* Tactical coordinates & telemetry status */}
        <div className="flex items-center space-x-6">
          <div className="hidden lg:flex flex-col text-right font-mono text-[10px] text-gray-400 tracking-wider">
            <span className="text-gray-300">GRID_REF: 28.6139° N, 77.2090° E</span>
            <span className="text-gray-500">BANDWIDTH: 10 Gbps // SONAR PULSE: ACTIVE</span>
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono px-3 py-1.5 rounded-md border border-abyss-border bg-abyss-900/60">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${backendOnline ? 'bg-sonar-emerald' : 'bg-sonar-crimson'}`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${backendOnline ? 'bg-sonar-emerald' : 'bg-sonar-crimson'}`} />
            </span>
            <span className={`text-[11px] uppercase tracking-wider ${backendOnline ? 'text-sonar-emerald' : 'text-sonar-crimson'}`}>
              {backendOnline ? 'SONAR ONLINE' : 'SONAR OFFLINE'}
            </span>
          </div>

          <a
            href="https://github.com/Dhananjay0376/Phishlens"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center space-x-2 text-[11px] font-mono tracking-wide text-gray-300 hover:text-sonar-cyan transition-colors py-1.5 px-3 rounded-md bg-abyss-800/60 border border-abyss-border hover:border-sonar-cyan/40"
          >
            <span>GITHUB_SRC</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </header>
  );
}
