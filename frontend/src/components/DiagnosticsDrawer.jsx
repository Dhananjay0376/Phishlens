import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Check, Terminal } from 'lucide-react';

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
    <div className="bg-[#111827] border border-gray-800 rounded-2xl overflow-hidden mt-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between text-left text-xs font-semibold text-gray-300 hover:text-white hover:bg-gray-900/40 transition-colors"
      >
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-blue-400" />
          <span>Raw Diagnostics & Telemetry Inspector</span>
        </div>
        <div className="flex items-center space-x-2 text-gray-400">
          <span className="text-[11px] font-mono">JSON</span>
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-gray-800 bg-[#0B0F19] p-4 relative">
          <button
            onClick={handleCopy}
            className="absolute top-4 right-4 flex items-center space-x-1.5 px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 text-[11px] font-mono transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <pre className="text-xs text-blue-300 font-mono overflow-x-auto max-h-72 p-2 rounded">
            {JSON.stringify(details, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
