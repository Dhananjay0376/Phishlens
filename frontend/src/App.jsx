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
          // Sort by threat score descending to display the highest risk email first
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
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col font-sans">
      <Navbar backendOnline={backendOnline} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Summary Cards */}
        <StatsSummaryCards stats={stats} />

        {/* Top Scan Section: Input + Verdict Display */}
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

        {/* Explainability Signals & Raw JSON Drawer */}
        {currentScan && (
          <div className="mt-6">
            <ThreatSignalsList
              signals={currentScan.triggered_signals}
              verdict={currentScan.verdict}
            />
            <DiagnosticsDrawer details={currentScan.details} />
          </div>
        )}

        {/* Audit Log Table */}
        <ScanHistoryTable
          history={history}
          onSelectScan={(scan) => setCurrentScan(scan)}
          onOpenFeedback={(scan) => setFeedbackScan(scan)}
        />
      </main>

      {/* Feedback Dialog */}
      {feedbackScan && (
        <FeedbackModal
          scan={feedbackScan}
          onClose={() => setFeedbackScan(null)}
          onSuccess={refreshData}
        />
      )}

      <footer className="border-t border-gray-800/80 py-6 text-center text-xs text-gray-400">
        <p>PhishLens — Multi-Modal Computer Vision & NLP Phishing Detection System</p>
        <p className="mt-1 font-mono text-gray-400">Academic Mini Project • Final Year Engineering</p>
      </footer>
    </div>
  );
}
