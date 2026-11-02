import React from 'react';
import { Shield, ShieldAlert, Cpu, Activity, ExternalLink } from 'lucide-react';

export default function Navbar({ backendOnline }) {
  return (
    <header className="border-b border-gray-800 bg-[#0B0F19]/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-600/10 border border-blue-500/30 rounded-xl text-blue-400">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg tracking-tight text-white">PhishLens</span>
              <span className="text-xs px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full font-mono font-medium">
                v1.0
              </span>
            </div>
            <p className="text-xs text-gray-400">Multi-Modal Threat Intelligence Engine</p>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2 text-xs">
            <div className={`w-2 h-2 rounded-full animate-pulse ${backendOnline ? 'bg-emerald-400' : 'bg-rose-500'}`} />
            <span className={backendOnline ? 'text-gray-300' : 'text-rose-400 font-medium'}>
              {backendOnline ? 'API Engine Active' : 'API Engine Offline'}
            </span>
          </div>

          <a
            href="https://github.com/Dhananjay0376/Phishlens"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 text-xs text-gray-400 hover:text-white transition-colors py-1.5 px-3 rounded-lg bg-gray-900 border border-gray-800 hover:border-gray-700"
          >
            <span>GitHub Repository</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}
