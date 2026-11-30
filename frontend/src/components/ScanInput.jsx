import React, { useState } from 'react';
import { Globe, Mail, Layers, Inbox, ArrowRight, Loader2, Sparkles, CheckCircle2, AlertCircle, Radio, Compass, Anchor } from 'lucide-react';
import { testGmailConnection } from '../api/client';

export default function ScanInput({ onScan, loading }) {
  const [activeTab, setActiveTab] = useState('url'); // 'url' | 'email' | 'combined' | 'gmail'
  const [url, setUrl] = useState('');
  const [emailText, setEmailText] = useState('');

  // Gmail states
  const [gmailAddress, setGmailAddress] = useState('dhananjay0376@gmail.com');
  const [appPassword, setAppPassword] = useState('');
  const [maxEmails, setMaxEmails] = useState(5);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [testingGmail, setTestingGmail] = useState(false);
  const [gmailStatus, setGmailStatus] = useState(null);

  const handleTestGmail = async () => {
    if (!gmailAddress || !appPassword) {
      setGmailStatus({ success: false, message: 'Please enter both Gmail address and 16-character App Password.' });
      return;
    }
    setTestingGmail(true);
    setGmailStatus(null);
    try {
      const res = await testGmailConnection({ email: gmailAddress, app_password: appPassword });
      setGmailStatus({ success: true, message: res.message || 'Connection verified successfully!' });
    } catch (err) {
      setGmailStatus({ success: false, message: err.message });
    } finally {
      setTestingGmail(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === 'url' && url.trim()) {
      onScan({ type: 'url', url: url.trim() });
    } else if (activeTab === 'email' && emailText.trim()) {
      onScan({ type: 'email', text: emailText.trim() });
    } else if (activeTab === 'combined') {
      onScan({ type: 'combined', email_text: emailText.trim(), url: url.trim() || null });
    } else if (activeTab === 'gmail') {
      if (!gmailAddress || !appPassword) {
        setGmailStatus({ success: false, message: 'Please provide Gmail address and App Password.' });
        return;
      }
      onScan({
        type: 'gmail',
        gmail: {
          email: gmailAddress.trim(),
          app_password: appPassword.trim(),
          max_emails: Number(maxEmails),
          unread_only: unreadOnly
        }
      });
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
    <div className="hud-panel hud-corner rounded-2xl p-6 lg:p-7 relative overflow-hidden">
      
      {/* Decorative top coordinate ticker */}
      <div className="flex items-center justify-between pb-3 mb-5 border-b border-abyss-border font-mono text-[10px] text-gray-400">
        <div className="flex items-center space-x-2">
          <Radio className="w-3.5 h-3.5 text-sonar-cyan animate-pulse" />
          <span className="text-gray-300">OBSERVATORY_TX // FREQUENCY: 434.80 MHz</span>
        </div>
        <div className="flex items-center space-x-3">
          <span>LAT: 25.2048° N</span>
          <span className="text-gray-600">•</span>
          <span>DEPTH: BENTHIC TRENCH</span>
        </div>
      </div>

      {/* Tabs / Sensor Selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: 'url', label: 'URL Hydrophone', icon: Globe, tag: 'MOD_01' },
          { id: 'email', label: 'Email Acoustic', icon: Mail, tag: 'MOD_02' },
          { id: 'combined', label: 'Dual Vector Tether', icon: Layers, tag: 'MOD_03' },
          { id: 'gmail', label: 'Gmail Live Sonar', icon: Inbox, tag: 'MOD_04' }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2.5 px-3.5 py-2 rounded-lg text-xs font-mono transition-all duration-200 border ${
                isActive
                  ? 'bg-sonar-cyan/15 border-sonar-cyan text-sonar-cyan shadow-[0_0_15px_rgba(0,242,254,0.15)] font-bold'
                  : 'bg-abyss-900/60 border-abyss-border text-gray-400 hover:text-gray-200 hover:border-gray-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded ${isActive ? 'bg-sonar-cyan/20 text-sonar-cyan' : 'bg-gray-800 text-gray-500'}`}>
                {tab.tag}
              </span>
            </button>
          );
        })}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* URL Input */}
        {(activeTab === 'url' || activeTab === 'combined') && (
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-gray-300 mb-1.5">
              <label className="flex items-center space-x-2">
                <Globe className="w-3.5 h-3.5 text-sonar-cyan" />
                <span>TARGET RECONNAISSANCE URL</span>
              </label>
              <span className="text-[10px] text-gray-500 font-mono">[HTTP/HTTPS]</span>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="https://example.com/login or http://suspicious-target.xyz/auth"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full bg-abyss-900/80 border border-abyss-border rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-sonar-cyan focus:ring-1 focus:ring-sonar-cyan transition-all font-mono"
              />
            </div>
          </div>
        )}

        {/* Email Text Input */}
        {(activeTab === 'email' || activeTab === 'combined') && (
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-gray-300 mb-1.5">
              <label className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-sonar-emerald" />
                <span>INCOMING PAYLOAD / EMAIL BODY (RFC 822)</span>
              </label>
              <span className="text-[10px] text-gray-500 font-mono">[NLP HEURISTICS]</span>
            </div>
            <textarea
              rows={activeTab === 'combined' ? 4 : 6}
              placeholder="Paste raw email headers, message body, or urgency phrasing here..."
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              className="w-full bg-abyss-900/80 border border-abyss-border rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-sonar-emerald focus:ring-1 focus:ring-sonar-emerald transition-all font-mono leading-relaxed"
            />
          </div>
        )}

        {/* Gmail Live Feed Controls */}
        {activeTab === 'gmail' && (
          <div className="p-4 rounded-xl bg-abyss-900/90 border border-abyss-border space-y-4">
            <div className="flex items-center space-x-2 text-xs font-mono text-sonar-cyan">
              <Inbox className="w-4 h-4" />
              <span className="font-bold tracking-wide">SECURE IMAP / GMAIL INBOX FEED</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1">Gmail Address</label>
                <input
                  type="email"
                  value={gmailAddress}
                  onChange={(e) => setGmailAddress(e.target.value)}
                  className="w-full bg-abyss-950 border border-abyss-border rounded-lg px-3 py-2 text-xs text-gray-200 font-mono focus:border-sonar-cyan outline-none"
                  placeholder="name@gmail.com"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1">16-Char App Password</label>
                <input
                  type="password"
                  value={appPassword}
                  onChange={(e) => setAppPassword(e.target.value)}
                  className="w-full bg-abyss-950 border border-abyss-border rounded-lg px-3 py-2 text-xs text-gray-200 font-mono focus:border-sonar-cyan outline-none"
                  placeholder="xxxx xxxx xxxx xxxx"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-abyss-border/60">
              <div className="flex items-center space-x-4">
                <label className="text-[11px] font-mono text-gray-400 flex items-center space-x-2">
                  <span>Batch limit:</span>
                  <select
                    value={maxEmails}
                    onChange={(e) => setMaxEmails(e.target.value)}
                    className="bg-abyss-950 border border-abyss-border rounded px-2 py-1 text-xs text-gray-200 font-mono"
                  >
                    <option value={3}>3 Pings</option>
                    <option value={5}>5 Pings</option>
                    <option value={10}>10 Pings</option>
                  </select>
                </label>

                <label className="flex items-center space-x-1.5 text-[11px] font-mono text-gray-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={unreadOnly}
                    onChange={(e) => setUnreadOnly(e.target.checked)}
                    className="rounded bg-abyss-950 border-abyss-border text-sonar-cyan focus:ring-0"
                  />
                  <span>Unread Messages Only</span>
                </label>
              </div>

              <button
                type="button"
                onClick={handleTestGmail}
                disabled={testingGmail}
                className="px-3 py-1.5 rounded-lg border border-abyss-border hover:border-sonar-cyan/40 bg-abyss-800 text-[11px] font-mono text-gray-300 hover:text-white transition-all"
              >
                {testingGmail ? 'Testing Handshake...' : 'Verify IMAP Handshake'}
              </button>
            </div>

            {gmailStatus && (
              <div className={`p-3 rounded-lg border text-xs font-mono flex items-center space-x-2 ${
                gmailStatus.success ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              }`}>
                {gmailStatus.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{gmailStatus.message}</span>
              </div>
            )}
          </div>
        )}

        {/* Transmit Ping Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Quick Demo Probes */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mr-1">
              PROBE PRESETS:
            </span>
            <button
              type="button"
              onClick={() => handleLoadDemo('phish_url')}
              className="px-2.5 py-1 rounded border border-rose-500/30 bg-rose-500/10 text-[10px] font-mono text-rose-300 hover:bg-rose-500/20 transition-all"
            >
              [PAYPAL SPOOF]
            </button>
            <button
              type="button"
              onClick={() => handleLoadDemo('phish_email')}
              className="px-2.5 py-1 rounded border border-amber-500/30 bg-amber-500/10 text-[10px] font-mono text-amber-300 hover:bg-amber-500/20 transition-all"
            >
              [URGENT WIRE]
            </button>
            <button
              type="button"
              onClick={() => handleLoadDemo('safe_url')}
              className="px-2.5 py-1 rounded border border-emerald-500/30 bg-emerald-500/10 text-[10px] font-mono text-emerald-300 hover:bg-emerald-500/20 transition-all"
            >
              [SAFE GITHUB]
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-sonar-cyan to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-abyss-950 font-mono font-bold text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(0,242,254,0.35)] transition-all flex items-center justify-center space-x-2.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>RADAR SWEEP IN PROGRESS...</span>
              </>
            ) : (
              <>
                <span>TRANSMIT SONAR PING</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

        </div>

      </form>
    </div>
  );
}
