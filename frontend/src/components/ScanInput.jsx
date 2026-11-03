import React, { useState } from 'react';
import { Globe, Mail, Layers, ArrowRight, Loader2, Sparkles } from 'lucide-react';

export default function ScanInput({ onScan, loading }) {
  const [activeTab, setActiveTab] = useState('url'); // 'url' | 'email' | 'combined'
  const [url, setUrl] = useState('');
  const [emailText, setEmailText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === 'url' && url.trim()) {
      onScan({ type: 'url', url: url.trim() });
    } else if (activeTab === 'email' && emailText.trim()) {
      onScan({ type: 'email', text: emailText.trim() });
    } else if (activeTab === 'combined') {
      onScan({ type: 'combined', email_text: emailText.trim(), url: url.trim() || null });
    }
  };

  const handleLoadDemo = (scenario) => {
    if (scenario === 'phish_url') {
      setActiveTab('url');
      setUrl('http://paypa1-update.tk/login/auth.php');
    } else if (scenario === 'phish_email') {
      setActiveTab('email');
      setEmailText(
        "From: security-alerts@paypa1-update.com\n" +
        "Subject: URGENT: Verify your PayPal account immediately!\n\n" +
        "Dear Customer, unusual activity was detected. Your account will be suspended within 24 hours. " +
        "Click here immediately: http://paypa1-verify.tk/login"
      );
    } else if (scenario === 'safe_url') {
      setActiveTab('url');
      setUrl('https://github.com/Dhananjay0376/Phishlens');
    }
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl">
      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-5">
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'url'
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/30'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>URL Scan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('email')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'email'
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/30'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email Text</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('combined')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'combined'
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/30'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Multi-Modal (Both)</span>
          </button>
        </div>

        {/* Demo Quick-Fills */}
        <div className="hidden sm:flex items-center space-x-2 text-xs">
          <span className="text-gray-400 flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Quick Demos:</span>
          </span>
          <button
            type="button"
            onClick={() => handleLoadDemo('phish_url')}
            className="text-[11px] text-gray-400 hover:text-rose-400 bg-gray-900 px-2 py-1 rounded border border-gray-800"
          >
            Phish URL
          </button>
          <button
            type="button"
            onClick={() => handleLoadDemo('phish_email')}
            className="text-[11px] text-gray-400 hover:text-amber-400 bg-gray-900 px-2 py-1 rounded border border-gray-800"
          >
            Urgent Email
          </button>
          <button
            type="button"
            onClick={() => handleLoadDemo('safe_url')}
            className="text-[11px] text-gray-400 hover:text-emerald-400 bg-gray-900 px-2 py-1 rounded border border-gray-800"
          >
            Safe URL
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* URL Input */}
        {(activeTab === 'url' || activeTab === 'combined') && (
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Target URL {activeTab === 'combined' && <span className="text-gray-400 font-normal">(Optional, will auto-extract from email if left blank)</span>}
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="https://example.com/login"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full bg-gray-900/80 border border-gray-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {/* Email Body Input */}
        {(activeTab === 'email' || activeTab === 'combined') && (
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Email / Message Content (Plain text or RFC 2822 headers)
            </label>
            <textarea
              rows={4}
              placeholder="Paste raw email content, headers, or suspicious SMS text here..."
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              className="w-full bg-gray-900/80 border border-gray-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
            />
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Running Multi-Modal Inference...</span>
              </>
            ) : (
              <>
                <span>Analyze Threat Signals</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
