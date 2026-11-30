import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Check, Terminal, Radio } from 'lucide-react';

export default function DiagnosticsDrawer({ details }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!details || Object.keys(details).length === 0) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(details, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="hud-panel hud-corner rounded-2xl overflow-hidden mt-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between text-left text-xs font-mono font-semibold text-gray-300 hover:text-white hover:bg-abyss-900/40 transition-colors"
      >
        <div className="flex items-center space-x-2.5">
          <Terminal className="w-4 h-4 text-sonar-cyan" />
          <span className="uppercase tracking-wider">RAW ACOUSTIC TELEMETRY & DIAGNOSTICS STREAM</span>
        </div>
        <div className="flex items-center space-x-2 text-gray-400">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-abyss-950 border border-abyss-border text-sonar-cyan">
            JSON_PAYLOAD
          </span>
          {isOpen ? <ChevronDown className="w-4 h-4 text-sonar-cyan" /> : <ChevronRight className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-abyss-border bg-abyss-950/90 p-4 relative">
          <button
            onClick={handleCopy}
            className="absolute top-4 right-4 flex items-center space-x-1.5 px-3 py-1 rounded-md bg-abyss-800 border border-abyss-border hover:border-sonar-cyan text-gray-300 hover:text-white text-[11px] font-mono transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-sonar-emerald" /> : <Copy className="w-3.5 h-3.5 text-sonar-cyan" />}
            <span>{copied ? 'COPIED' : 'COPY_RAW'}</span>
          </button>

          <pre className="text-xs text-sonar-cyan/90 font-mono overflow-x-auto max-h-72 p-3 rounded-lg bg-abyss-900/60 border border-abyss-border leading-relaxed">
            {JSON.stringify(details, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
