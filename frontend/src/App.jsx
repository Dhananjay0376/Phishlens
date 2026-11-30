import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import StatsSummaryCards from './components/StatsSummaryCards';
import ScanInput from './components/ScanInput';
import VerdictGauge from './components/VerdictGauge';
import ThreatSignalsList from './components/ThreatSignalsList';
import DiagnosticsDrawer from './components/DiagnosticsDrawer';
import ScanHistoryTable from './components/ScanHistoryTable';
import FeedbackModal from './components/FeedbackModal';
import {
  checkHealth,
  scanURL,
  scanEmail,
  scanCombined,
  scanGmailInbox,
  fetchHistory,
  fetchStats
} from './api/client';
import { Waves, Compass, Radio, Sparkles, Anchor, Volume2 } from 'lucide-react';

export default function App() {
  const [backendOnline, setBackendOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentScan, setCurrentScan] = useState(null);
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [feedbackScan, setFeedbackScan] = useState(null);

  // Initial load: check health, fetch stats & history
  useEffect(() => {
    async function init() {
      try {
        await checkHealth();
        setBackendOnline(true);
        refreshData();
      } catch (err) {
        setBackendOnline(false);
      }
    }
    init();
  }, []);

  const refreshData = async () => {
    try {
      const [s, h] = await Promise.all([fetchStats(), fetchHistory(0, 15)]);
      setStats(s);
      setHistory(h);
    } catch (err) {
      console.error('Failed refreshing data:', err);
    }
  };

  const handleScan = async ({ type, url, text, email_text, gmail }) => {
    setLoading(true);
    try {
      let result;
      if (type === 'url') {
        result = await scanURL(url);
        setCurrentScan(result);
      } else if (type === 'email') {
        result = await scanEmail(text);
        setCurrentScan(result);
      } else if (type === 'combined') {
        result = await scanCombined(email_text, url);
        setCurrentScan(result);
      } else if (type === 'gmail') {
        const gmailData = await scanGmailInbox(gmail);
        if (gmailData.emails && gmailData.emails.length > 0) {
          const sorted = [...gmailData.emails].sort((a, b) => b.final_score - a.final_score);
          const top = sorted[0];
          result = {
            id: top.scan_id,
            target: `[${top.sender}] ${top.subject}`,
            scan_type: 'gmail',
            verdict: top.verdict,
            final_score: top.final_score,
            vision_score: top.details?.vision?.visual_phishing_score ?? null,
            nlp_score: top.details?.nlp?.nlp_phishing_score ?? top.final_score,
            triggered_signals: top.triggered_signals,
            details: top.details
          };
          setCurrentScan(result);
          alert(`Gmail Scan Complete: Scanned ${gmailData.scanned_count} emails. Found ${gmailData.phishing_count} Phishing, ${gmailData.suspicious_count} Suspicious, ${gmailData.safe_count} Safe.`);
        } else {
          alert('No emails found matching criteria in your Gmail INBOX.');
        }
      }
      await refreshData();
    } catch (err) {
      alert(`Scan failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#04070F] text-gray-100 flex flex-col font-sans abyss-grid relative selection:bg-sonar-cyan/30 selection:text-white">
      
      {/* Ambient glowing radial orbs in background */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-sonar-cyan/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-sonar-emerald/5 rounded-full blur-[160px] pointer-events-none" />

      <Navbar backendOnline={backendOnline} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        {/* Editorial Atmospheric Hero Banner */}
        <section className="mb-10 pt-4 pb-8 border-b border-abyss-border/70 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center space-x-3 mb-3">
                <span className="font-mono text-[10px] text-sonar-cyan px-2.5 py-0.5 rounded-full border border-sonar-cyan/30 bg-sonar-cyan/10 uppercase tracking-widest flex items-center space-x-1.5">
                  <Radio className="w-3 h-3 animate-pulse" />
                  <span>DEEP-WATER ACOUSTIC INTELLIGENCE</span>
                </span>
                <span className="text-[11px] font-mono text-gray-500 tracking-wider">
                  COORD // 25.2048° N • 55.2708° E
                </span>
              </div>
              
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] mb-3">
                Small Signals. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sonar-cyan via-teal-200 to-sonar-emerald">
                  Vast Deceptions.
                </span>
              </h1>
              
              <p className="font-mono text-xs sm:text-sm text-gray-400 max-w-xl leading-relaxed">
                Beneath the surface of legitimate communication lies a larger kind of counterfeit. 
                Dual-vector computer vision & acoustic NLP telemetry to isolate deceptive leviathans in real time.
              </p>
            </div>

            {/* Depth & Telemetry Badge */}
            <div className="hidden lg:flex flex-col items-end text-right font-mono text-xs space-y-1.5 p-4 rounded-xl bg-abyss-card border border-abyss-border backdrop-blur-md">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest">OBSERVATORY HORIZON</div>
              <div className="text-sm font-bold text-sonar-cyan tracking-wider flex items-center space-x-2">
                <span>DEPTH: 0m — 5,000m</span>
                <Compass className="w-4 h-4 text-sonar-cyan animate-spin-slow" />
              </div>
              <div className="text-[10px] text-gray-400">ACOUSTIC SAMPLING: DUAL HYDROPHONE</div>
              <div className="text-[10px] text-sonar-emerald flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-sonar-emerald animate-ping" />
                <span>MULTIMODAL NEURAL CLASSIFIER READY</span>
              </div>
            </div>
          </div>
        </section>

        {/* KPI Telemetry Cards */}
        <StatsSummaryCards stats={stats} />

        {/* Main Grid: Scan Console + Verdict Gauge */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2">
            <ScanInput onScan={handleScan} loading={loading} />
          </div>

          <div className="lg:col-span-1">
            <VerdictGauge
              verdict={currentScan?.verdict}
              score={currentScan?.final_score}
              visionScore={currentScan?.vision_score}
              nlpScore={currentScan?.nlp_score}
            />
          </div>
        </div>

        {/* Explainability Threat Signals & Diagnostics */}
        {currentScan && (
          <div className="mt-6">
            <ThreatSignalsList
              signals={currentScan.triggered_signals}
              verdict={currentScan.verdict}
            />
            <DiagnosticsDrawer details={currentScan.details} />
          </div>
        )}

        {/* Hydrographic Scan Logbook History */}
        <ScanHistoryTable
          history={history}
          onSelectScan={(scan) => setCurrentScan(scan)}
          onOpenFeedback={(scan) => setFeedbackScan(scan)}
        />
      </main>

      {/* Ground-Truth Verification Feedback Modal */}
      {feedbackScan && (
        <FeedbackModal
          scan={feedbackScan}
          onClose={() => setFeedbackScan(null)}
          onSuccess={refreshData}
        />
      )}

      {/* Atmospheric Footer */}
      <footer className="border-t border-abyss-border/80 py-8 mt-12 bg-abyss-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-gray-500 gap-4">
          <div className="flex items-center space-x-2">
            <Anchor className="w-4 h-4 text-sonar-cyan" />
            <span className="text-gray-300 font-bold tracking-wider">PHISHLENS OBSERVATORY</span>
            <span>// DEEP-WATER COUNTERMEASURES</span>
          </div>
          <div className="text-[11px] text-gray-500 tracking-wider">
            SMART INDIA HACKATHON (SIH) • MULTI-MODAL RECONNAISSANCE PLATFORM
          </div>
        </div>
      </footer>
    </div>
  );
}
