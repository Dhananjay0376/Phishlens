import React, { useState } from 'react';
import { Globe, Mail, Layers, Inbox, ArrowRight, Loader2, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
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
  const [gmailStatus, setGmailStatus] = useState(null); // { success: bool, message: str }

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
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl">
      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-5 flex-wrap gap-2">
        <div className="flex flex-wrap gap-2">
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

          <button
            type="button"
            onClick={() => setActiveTab('gmail')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'gmail'
                ? 'bg-red-600/10 text-red-400 border border-red-500/30'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Inbox className="w-3.5 h-3.5 text-red-400" />
            <span>Live Gmail Inbox</span>
          </button>
        </div>

        {/* Demo Quick-Fills */}
        {activeTab !== 'gmail' && (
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
        )}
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

        {/* Live Gmail Inbox Tab */}
        {activeTab === 'gmail' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Gmail Account
                </label>
                <input
                  type="email"
                  value={gmailAddress}
                  onChange={(e) => setGmailAddress(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full bg-gray-900/80 border border-gray-800 rounded-xl px-4 py-2 text-sm font-mono text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Google App Password (16 characters)
                </label>
                <input
                  type="password"
                  value={appPassword}
                  onChange={(e) => setAppPassword(e.target.value)}
                  placeholder="xxxx xxxx xxxx xxxx"
                  className="w-full bg-gray-900/80 border border-gray-800 rounded-xl px-4 py-2 text-sm font-mono text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <p className="text-[11px] text-gray-400">
              💡 Generate an App Password in your Google Account: <strong className="text-gray-300">Security &gt; 2-Step Verification &gt; App passwords</strong>.
            </p>

            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <label className="text-xs text-gray-300">Max emails:</label>
                <select
                  value={maxEmails}
                  onChange={(e) => setMaxEmails(e.target.value)}
                  className="bg-gray-900 border border-gray-800 text-xs text-white rounded-lg px-2 py-1 focus:outline-none"
                >
                  <option value={3}>3 emails</option>
                  <option value={5}>5 emails</option>
                  <option value={10}>10 emails</option>
                </select>
              </div>

              <label className="flex items-center space-x-2 text-xs text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={unreadOnly}
                  onChange={(e) => setUnreadOnly(e.target.checked)}
                  className="rounded border-gray-700 bg-gray-900 text-blue-600 focus:ring-0"
                />
                <span>Unread emails only</span>
              </label>
            </div>

            {gmailStatus && (
              <div className={`p-3 rounded-xl text-xs flex items-center space-x-2 ${
                gmailStatus.success
                  ? 'bg-emerald-950/40 border border-emerald-800 text-emerald-300'
                  : 'bg-rose-950/40 border border-rose-800 text-rose-300'
              }`}>
                {gmailStatus.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{gmailStatus.message}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          {activeTab === 'gmail' ? (
            <button
              type="button"
              onClick={handleTestGmail}
              disabled={testingGmail || !gmailAddress || !appPassword}
              className="text-xs px-3.5 py-2 rounded-xl border border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50 transition-all"
            >
              {testingGmail ? 'Testing...' : 'Test Connection'}
            </button>
          ) : <div />}

          <button
            type="submit"
            disabled={loading}
            className={`flex items-center space-x-2 font-medium text-xs px-5 py-2.5 rounded-xl transition-all shadow-lg disabled:opacity-50 text-white ${
              activeTab === 'gmail'
                ? 'bg-red-600 hover:bg-red-500 shadow-red-600/20'
                : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/20'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{activeTab === 'gmail' ? 'Fetching & Scanning Inbox...' : 'Running Multi-Modal Inference...'}</span>
              </>
            ) : (
              <>
                <span>{activeTab === 'gmail' ? 'Scan Live Gmail Inbox' : 'Analyze Threat Signals'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

