import React, { useState, useEffect } from 'react';
import {
  checkHealth,
  scanURL,
  scanEmail,
  scanCombined,
  scanImage,
  scanGmailInbox,
  testGmailConnection,
  scanBatch,
  scanBatchCsv,
  fetchBrands,
  registerBrand,
  fetchHistory,
  fetchStats
} from './api/client';
import {
  Globe,
  Mail,
  Layers,
  Inbox,
  ArrowRight,
  Loader2,
  Compass,
  Radio,
  Flame,
  AlertTriangle,
  ShieldCheck,
  ExternalLink,
  Volume2,
  Terminal,
  Anchor,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  MessageSquareQuote,
  Upload,
  Image,
  LogIn,
  LogOut,
  Cloud
} from 'lucide-react';
import FeedbackModal from './components/FeedbackModal';
import AuthModal from './components/AuthModal';
import {
  supabase,
  saveScanLog,
  fetchUserScanLogs,
  fetchUserStats
} from './lib/supabase';

const BACKGROUND_SCENES = [
  {
    id: 'phishlens-observatory',
    name: 'PhishLens Observatory',
    image: '/art/steampunk-lighthouse-whale-sunset.png',
    coords: '28.6139° N, 77.2090° E',
    log: '01 / SURFACE OBSERVATORY',
    quote: 'A single deceptive email. An entire synthetic ecosystem. Peering through the digital currents.'
  },
  {
    id: 'phishlens-periscope',
    name: 'Periscope Beacon',
    image: '/art/phishlens-periscope-secondary.png',
    coords: '25.2048° N, 55.2708° E',
    log: '02 / ACOUSTIC BEACON',
    quote: 'Find the lantern beacon. Transmit acoustic ping.'
  },
  {
    id: 'ocean',
    name: 'Atlas Ocean Log',
    image: '/art/highres-ocean-abyss.jpg',
    coords: '14.0583° N, 108.2772° E',
    log: '03 / ABYSSAL TRENCH',
    quote: 'Beneath the surface, a larger kind of counterfeit.'
  },
  {
    id: 'tide',
    name: 'Beyond the Tide',
    image: '/art/highres-beyond-the-tide.jpg',
    coords: '37.3346° N, 126.5818° E',
    log: '04 / ARCHIPELAGO',
    quote: 'A place remembered by water. A story still above it.'
  }
];

export default function App() {
  const [backendOnline, setBackendOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentScan, setCurrentScan] = useState(null);
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [feedbackScan, setFeedbackScan] = useState(null);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Form input states
  const [activeTab, setActiveTab] = useState('url'); // 'url' | 'email' | 'combined' | 'gmail'
  const [url, setUrl] = useState('');
  const [emailText, setEmailText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [copiedDiag, setCopiedDiag] = useState(false);

  // Gmail states
  const [gmailAddress, setGmailAddress] = useState('dhananjay0376@gmail.com');
  const [appPassword, setAppPassword] = useState('');
  const [maxEmails, setMaxEmails] = useState(5);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [gmailConnStatus, setGmailConnStatus] = useState(null); // null | { state: 'checking' | 'connected' | 'error', message?: string }
  const [gmailResults, setGmailResults] = useState([]);
  const [liveWatch, setLiveWatch] = useState(false);
  const [lastWatchSync, setLastWatchSync] = useState(null);

  // Batch Triage states
  const [batchUrlsText, setBatchUrlsText] = useState('');
  const [batchCsvFile, setBatchCsvFile] = useState(null);
  const [batchConcurrency, setBatchConcurrency] = useState(5);
  const [batchResults, setBatchResults] = useState(null);

  // Custom Brand / Portal states
  const [brandsList, setBrandsList] = useState([]);
  const [customBrandName, setCustomBrandName] = useState('');
  const [customPortalUrl, setCustomPortalUrl] = useState('');
  const [customLogoFile, setCustomLogoFile] = useState(null);
  const [brandRegisterMsg, setBrandRegisterMsg] = useState(null);
  const [brandLoading, setBrandLoading] = useState(false);

  const activeScene = BACKGROUND_SCENES[activeSceneIdx];

  useEffect(() => {
    let channel = null;

    async function initAuthAndHealth() {
      const { data: { session } } = await supabase.auth.getSession();
      const initialUser = session?.user ?? null;
      setUser(initialUser);

      try {
        await checkHealth();
        setBackendOnline(true);
      } catch (err) {
        setBackendOnline(false);
      }
      refreshData(initialUser);
    }

    initAuthAndHealth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      refreshData(nextUser);
    });

    return () => {
      subscription.unsubscribe();
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`scan_logs_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'scan_logs',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          refreshData(user);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const refreshData = async (activeUser = user) => {
    try {
      const [s, h, b] = await Promise.all([
        activeUser ? fetchUserStats(activeUser.id) : fetchStats().catch(() => null),
        activeUser ? fetchUserScanLogs(activeUser.id, 15) : fetchHistory(0, 15).catch(() => []),
        fetchBrands().catch(() => [])
      ]);
      setStats(s);
      setHistory(h);
      setBrandsList(b);
    } catch (err) {
      console.error('Failed refreshing data:', err);
    }
  };

  useEffect(() => {
    if (!liveWatch || !gmailAddress.trim() || !appPassword.trim()) return;
    let active = true;
    const poll = async () => {
      try {
        const gmailData = await scanGmailInbox({
          email: gmailAddress.trim(),
          app_password: appPassword.trim(),
          max_emails: Number(maxEmails),
          unread_only: true,
          scan_links: true
        });
        if (!active) return;
        setLastWatchSync(new Date().toLocaleTimeString());
        if (gmailData.emails && gmailData.emails.length > 0) {
          const sorted = [...gmailData.emails].sort((a, b) => b.final_score - a.final_score);
          setGmailResults(sorted);
          const top = sorted[0];
          const topScan = {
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
          if (user) {
            for (const item of sorted) {
              await saveScanLog(user, {
                target: `[${item.sender}] ${item.subject}`,
                scan_type: 'gmail',
                verdict: item.verdict,
                final_score: item.final_score,
                vision_score: item.details?.vision?.visual_phishing_score ?? null,
                nlp_score: item.details?.nlp?.nlp_phishing_score ?? item.final_score,
                triggered_signals: item.triggered_signals,
                details: item.details
              });
            }
          }
          setCurrentScan(topScan);
          await refreshData(user);
        }
      } catch (err) {
        console.error('Live Gmail Watch poll failed:', err);
      }
    };
    poll();
    const timer = setInterval(poll, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [liveWatch, gmailAddress, appPassword, maxEmails]);

  const handleScan = async (payload) => {
    setLoading(true);
    try {
      let result;
      if (payload.type === 'url') {
        result = await scanURL(payload.url);
      } else if (payload.type === 'email') {
        result = await scanEmail(payload.text);
      } else if (payload.type === 'combined') {
        result = await scanCombined(payload.email_text, payload.url);
      } else if (payload.type === 'image') {
        result = await scanImage(payload.file, payload.url);
      } else if (payload.type === 'gmail') {
        const gmailData = await scanGmailInbox(payload.gmail);
        if (gmailData.emails && gmailData.emails.length > 0) {
          const sorted = [...gmailData.emails].sort((a, b) => b.final_score - a.final_score);
          setGmailResults(sorted);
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
          if (user) {
            for (const item of sorted) {
              const saved = await saveScanLog(user, {
                target: `[${item.sender}] ${item.subject}`,
                scan_type: 'gmail',
                verdict: item.verdict,
                final_score: item.final_score,
                vision_score: item.details?.vision?.visual_phishing_score ?? null,
                nlp_score: item.details?.nlp?.nlp_phishing_score ?? item.final_score,
                triggered_signals: item.triggered_signals,
                details: item.details
              });
              if (item === top && saved) result = saved;
            }
          }
        } else {
          setGmailResults([]);
          alert('No emails found matching criteria.');
          return;
        }
      } else if (payload.type === 'batch') {
        const batchData = payload.file
          ? await scanBatchCsv(payload.file, payload.concurrency)
          : await scanBatch(payload.urls, payload.concurrency);
        setBatchResults(batchData);
        if (batchData.results && batchData.results.length > 0) {
          const top = batchData.results[0];
          result = {
            id: top.scan_id,
            target: top.target,
            scan_type: 'url',
            verdict: top.verdict,
            final_score: top.final_score,
            vision_score: top.vision_score,
            nlp_score: top.nlp_score,
            triggered_signals: top.triggered_signals,
            details: {}
          };
          if (user) {
            for (const item of batchData.results) {
              if (item.verdict === 'ERROR') continue;
              const saved = await saveScanLog(user, {
                target: item.target,
                scan_type: 'url',
                verdict: item.verdict,
                final_score: item.final_score,
                vision_score: item.vision_score,
                nlp_score: item.nlp_score,
                triggered_signals: item.triggered_signals,
                details: {}
              });
              if (item === top && saved) result = saved;
            }
          }
        } else {
          return;
        }
      }
      if (user && payload.type !== 'gmail' && payload.type !== 'batch' && result) {
        const saved = await saveScanLog(user, result);
        if (saved) result = saved;
      }
      setCurrentScan(result);
      await refreshData(user);
    } catch (err) {
      alert(`Scan failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTestGmailConnection = async () => {
    if (!gmailAddress.trim() || !appPassword.trim()) {
      setGmailConnStatus({ state: 'error', message: 'Enter both Gmail address and 16-char App Password.' });
      return;
    }
    setGmailConnStatus({ state: 'checking', message: 'Verifying IMAP connection...' });
    try {
      const res = await testGmailConnection({
        email: gmailAddress.trim(),
        app_password: appPassword.trim()
      });
      setGmailConnStatus({
        state: 'connected',
        message: res.message || 'Connection established'
      });
    } catch (err) {
      setGmailConnStatus({
        state: 'error',
        message: err.message || 'Connection failed'
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === 'url' && url.trim()) {
      handleScan({ type: 'url', url: url.trim() });
    } else if (activeTab === 'email' && emailText.trim()) {
      handleScan({ type: 'email', text: emailText.trim() });
    } else if (activeTab === 'combined') {
      handleScan({ type: 'combined', email_text: emailText.trim(), url: url.trim() || null });
    } else if (activeTab === 'image' && imageFile) {
      handleScan({ type: 'image', file: imageFile, url: url.trim() || null });
    } else if (activeTab === 'gmail') {
      handleScan({
        type: 'gmail',
        gmail: {
          email: gmailAddress.trim(),
          app_password: appPassword.trim(),
          max_emails: Number(maxEmails),
          unread_only: unreadOnly
        }
      });
    } else if (activeTab === 'batch') {
      const urls = batchUrlsText
        .split(/\r?\n/)
        .map((u) => u.trim())
        .filter(Boolean);
      if (batchCsvFile) {
        handleScan({ type: 'batch', file: batchCsvFile, concurrency: Number(batchConcurrency) });
      } else if (urls.length > 0) {
        handleScan({ type: 'batch', urls, concurrency: Number(batchConcurrency) });
      }
    } else if (activeTab === 'brands') {
      handleRegisterBrand();
    }
  };

  const handleRegisterBrand = async () => {
    if (!customBrandName.trim()) {
      setBrandRegisterMsg({ ok: false, text: 'Enter a brand or portal name.' });
      return;
    }
    setBrandLoading(true);
    setBrandRegisterMsg(null);
    try {
      const res = await registerBrand({
        brandName: customBrandName.trim(),
        portalUrl: customPortalUrl.trim(),
        logoFile: customLogoFile
      });
      setBrandRegisterMsg({ ok: true, text: res.message });
      setCustomBrandName('');
      setCustomPortalUrl('');
      setCustomLogoFile(null);
      await refreshData();
    } catch (err) {
      setBrandRegisterMsg({ ok: false, text: err.message });
    } finally {
      setBrandLoading(false);
    }
  };

  const loadDemo = (scenario) => {
    if (scenario === 'phish_url') {
      setActiveTab('url');
      setUrl('http://paypa1-update.tk/login/auth.php');
      handleScan({ type: 'url', url: 'http://paypa1-update.tk/login/auth.php' });
    } else if (scenario === 'phish_email') {
      setActiveTab('email');
      const text = "From: security-alerts@paypa1-update.com\nSubject: URGENT: Verify your PayPal account immediately!\n\nDear Customer, unusual activity was detected. Your account will be suspended within 24 hours. Click here: http://paypa1-verify.tk/login";
      setEmailText(text);
      handleScan({ type: 'email', text });
    } else if (scenario === 'safe_url') {
      setActiveTab('url');
      setUrl('https://github.com/Dhananjay0376/Phishlens');
      handleScan({ type: 'url', url: 'https://github.com/Dhananjay0376/Phishlens' });
    }
  };

  const copyDiagnostics = () => {
    if (!currentScan?.details) return;
    navigator.clipboard.writeText(JSON.stringify(currentScan.details, null, 2));
    setCopiedDiag(true);
    setTimeout(() => setCopiedDiag(false), 2000);
  };

  // Calculated depth metrics for the depth ruler indicator
  const riskPercent = Math.round((currentScan?.final_score || 0) * 100);
  const depthMeters = Math.round(12 + (riskPercent / 100) * 9988);

  return (
    <div className="relative min-h-screen text-gray-100 font-sans selection:bg-teal-400 selection:text-black overflow-x-hidden">
      
      {/* =========================================================================
          THE MASTER ARTWORK BACKGROUND CANVAS
          The entire website is literally rendered directly over and inside this image
          ========================================================================= */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <img
          key={activeScene.id}
          src={activeScene.image}
          alt={activeScene.name}
          className="w-full h-full object-cover object-center filter brightness-[0.82] contrast-[1.1] saturate-[1.12] transition-all duration-1000 transform scale-100"
        />
        {/* Soft atmospheric gradient washes that maintain high readability while keeping the entire image visible */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#04070F]/50 via-transparent to-[#04070F]/85" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#04070F]/20 to-[#04070F]/60" />
        <div className="absolute inset-0 scanline-overlay opacity-20" />
      </div>

      {/* =========================================================================
          MINIMALIST FLOATING TOP NAVIGATION (Identical to "Atlas Ocean Log")
          ========================================================================= */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#04070F]/35 border-b border-white/10 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between text-xs font-mono">
          
          {/* Brand */}
          <div className="flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
            <span className="font-display font-bold text-base tracking-[0.25em] text-white">
              PHISHLENS
            </span>
            <span className="text-[10px] text-gray-300 tracking-widest hidden sm:inline">
              // {activeScene.log}
            </span>
          </div>

          {/* Navigation Links / Canvas Scene Switchers */}
          <div className="hidden md:flex items-center space-x-6 text-[11px] text-gray-200 tracking-wider">
            {BACKGROUND_SCENES.map((scene, idx) => (
              <button
                key={scene.id}
                onClick={() => setActiveSceneIdx(idx)}
                className={`uppercase transition-colors ${
                  activeSceneIdx === idx
                    ? 'text-sonar-cyan font-bold border-b border-sonar-cyan pb-0.5'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                0{idx + 1} {scene.name}
              </button>
            ))}
          </div>

          {/* Right Telemetry & Status */}
          <div className="flex items-center space-x-3 text-[11px]">
            <span className="hidden lg:inline text-gray-300">{activeScene.coords}</span>
            <div className="flex items-center space-x-2 px-2.5 py-1 rounded-full bg-black/40 border border-white/15">
              <span className={`w-2 h-2 rounded-full ${backendOnline ? 'bg-sonar-emerald animate-ping' : 'bg-rose-500'}`} />
              <span className={backendOnline ? 'text-sonar-emerald font-bold' : 'text-rose-400 font-bold'}>
                {backendOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
            {user ? (
              <div className="flex items-center space-x-2 px-2.5 py-1 rounded-full bg-sonar-cyan/10 border border-sonar-cyan/30">
                <Cloud className="w-3.5 h-3.5 text-sonar-cyan" />
                <span className="hidden sm:inline text-sonar-cyan font-bold max-w-[140px] truncate" title={`Synced as ${user.email}`}>
                  {user.email}
                </span>
                <button
                  onClick={() => supabase.auth.signOut()}
                  title="Sign out"
                  className="text-gray-300 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-sonar-cyan/15 hover:bg-sonar-cyan/25 border border-sonar-cyan/40 text-sonar-cyan font-bold transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>SYNC / SIGN IN</span>
              </button>
            )}
            <Volume2 className="w-4 h-4 text-gray-300 hover:text-white cursor-pointer" />
          </div>

        </div>
      </header>

      {/* =========================================================================
          RIGHT-SIDE VERTICAL DEPTH RULER (Directly inspired by "small stories vast oceans")
          Scales dynamically with the threat score of the scanned URL/email
          ========================================================================= */}
      <aside className="hidden xl:flex fixed right-8 top-1/2 -translate-y-1/2 flex-col items-end z-40 font-mono text-[9px] tracking-widest space-y-9 pointer-events-none select-none">
        <div className="text-[10px] text-sonar-cyan font-bold uppercase pb-1 border-b border-sonar-cyan/40">
          EXPLORE THE DEPTHS
        </div>

        {[
          { depth: '0 m', label: 'SURFACE HAVEN', val: 0 },
          { depth: '200 m', label: 'TWILIGHT REEF', val: 20 },
          { depth: '1,000 m', label: 'BATHYAL EDDY', val: 40 },
          { depth: '4,000 m', label: 'ABYSSAL BASIN', val: 70 },
          { depth: '10,000 m', label: 'HADAL TRENCH', val: 100 },
        ].map((marker, i) => {
          const isCurrentDepth = riskPercent >= marker.val && riskPercent < (marker.val + 30);
          return (
            <div key={i} className="flex items-center space-x-2.5 text-right transition-all">
              <span className={`font-bold transition-colors ${isCurrentDepth ? 'text-sonar-cyan scale-125' : 'text-gray-300'}`}>
                {marker.depth}
              </span>
              <span className={`h-[1px] transition-all ${isCurrentDepth ? 'w-6 bg-sonar-cyan shadow-[0_0_8px_#00F2FE]' : 'w-3 bg-white/40'}`} />
              <span className={`text-[8px] uppercase tracking-wider ${isCurrentDepth ? 'text-white font-bold' : 'text-gray-400'}`}>
                {marker.label}
              </span>
            </div>
          );
        })}

        {/* Dynamic Live Depth Pin */}
        <div className="mt-4 p-2 rounded-lg bg-black/60 border border-sonar-cyan/40 text-right backdrop-blur">
          <div className="text-[8px] text-gray-400">ACOUSTIC DEPTH</div>
          <div className="text-xs font-bold text-sonar-cyan">-{depthMeters} METERS</div>
        </div>
      </aside>

      {/* =========================================================================
          MAIN EDITORIAL CONTENT & INTERACTIVE RADAR (Embedded directly on the canvas)
          ========================================================================= */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 pb-20 relative z-20">
        
        {/* Editorial Title inscribed directly onto the sky/surface */}
        <div className="mb-10 max-w-2xl">
          <div className="text-[10px] font-mono tracking-[0.25em] text-sonar-cyan uppercase mb-2 flex items-center space-x-2">
            <span>{activeScene.log}</span>
            <span>•</span>
            <span>MULTI-MODAL THREAT OBSERVATORY</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.02] drop-shadow-2xl mb-4">
            Small Stories <br />
            <span className="italic font-light text-transparent bg-clip-text bg-gradient-to-r from-white via-teal-100 to-sonar-cyan">
              Vast Oceans
            </span>
          </h1>

          <p className="font-sans text-sm sm:text-base text-gray-200 font-light leading-relaxed max-w-lg drop-shadow mb-6">
            A single deceptive link. An entire synthesized counterfeit. Different scales, the same curiosity.
          </p>

          <p className="font-mono text-xs text-sonar-emerald italic drop-shadow mb-6">
            "{activeScene.quote}"
          </p>

          {/* Quick preset trigger buttons directly over the water */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="text-gray-400 uppercase tracking-widest mr-2 text-[10px]">
              OBSERVATORY PRESETS:
            </span>
            <button
              onClick={() => loadDemo('phish_url')}
              className="px-3 py-1.5 rounded-lg bg-black/40 hover:bg-black/60 border border-rose-500/50 text-rose-300 backdrop-blur transition-all cursor-pointer hover:border-rose-400 shadow-lg"
            >
              [PROBE: PAYPAL PHISH]
            </button>
            <button
              onClick={() => loadDemo('phish_email')}
              className="px-3 py-1.5 rounded-lg bg-black/40 hover:bg-black/60 border border-amber-500/50 text-amber-300 backdrop-blur transition-all cursor-pointer hover:border-amber-400 shadow-lg"
            >
              [PROBE: URGENT WIRE]
            </button>
            <button
              onClick={() => loadDemo('safe_url')}
              className="px-3 py-1.5 rounded-lg bg-black/40 hover:bg-black/60 border border-emerald-500/50 text-emerald-300 backdrop-blur transition-all cursor-pointer hover:border-emerald-400 shadow-lg"
            >
              [PROBE: SAFE GITHUB]
            </button>
          </div>
        </div>

        {/* =========================================================================
            TRANSLUCENT WATERLINE RADAR CONSOLE
            Directly nestled at the horizontal split between sky and water
            ========================================================================= */}
        <section className="mb-12 p-6 sm:p-8 rounded-3xl bg-black/35 backdrop-blur-xl border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all">
          
          {/* Hydrophone selector tabs */}
          <div className="flex flex-wrap gap-2 mb-6 font-mono text-xs">
            {[
              { id: 'url', label: 'URL Hydrophone', icon: Globe },
              { id: 'email', label: 'Email Acoustic Payload', icon: Mail },
              { id: 'combined', label: 'Dual-Vector Tether', icon: Layers },
              { id: 'image', label: 'Image / Logo Sonar', icon: Image },
              { id: 'gmail', label: 'Live Gmail Sonar Feed', icon: Inbox },
              { id: 'batch', label: 'Bulk SOC Triage', icon: Upload },
              { id: 'brands', label: 'Custom Portals', icon: ShieldCheck },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl transition-all ${
                    isActive
                      ? 'bg-white/20 border border-white/40 text-white font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                      : 'bg-black/30 border border-white/10 text-gray-300 hover:text-white hover:border-white/25'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Translucent Input Form */}
          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            {(activeTab === 'url' || activeTab === 'combined') && (
              <div>
                <label className="block text-[11px] text-gray-300 tracking-wider uppercase mb-1.5">
                  TARGET RECONNAISSANCE URL
                </label>
                <input
                  type="text"
                  placeholder="https://example.com/login or http://suspicious-target.xyz/auth"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-black/40 border border-white/25 rounded-2xl px-5 py-3.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-sonar-cyan focus:ring-1 focus:ring-sonar-cyan transition-all backdrop-blur-sm"
                />
              </div>
            )}

            {activeTab === 'image' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] text-gray-300 tracking-wider uppercase mb-1.5">
                    UPLOAD SCREENSHOT OR BRAND LOGO IMAGE (PNG, JPG, WEBP)
                  </label>
                  <label className="flex items-center justify-between w-full bg-black/40 border border-dashed border-white/30 hover:border-sonar-cyan rounded-2xl px-5 py-4 text-sm text-gray-300 cursor-pointer transition-all">
                    <span className="truncate">
                      {imageFile ? `${imageFile.name} (${Math.round(imageFile.size / 1024)} KB)` : 'Choose an image file to inspect for brand logos & login forms...'}
                    </span>
                    <span className="ml-3 px-3 py-1 rounded-lg bg-white/15 text-white text-[11px] uppercase tracking-wider shrink-0">
                      Browse
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-[11px] text-gray-300 tracking-wider uppercase mb-1.5">
                    SOURCE URL (OPTIONAL — VERIFIES IF DOMAIN IS OFFICIAL)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. https://login.microsoftonline.com (leave blank to test image alone)"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full bg-black/40 border border-white/25 rounded-2xl px-5 py-3.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-sonar-cyan focus:ring-1 focus:ring-sonar-cyan transition-all backdrop-blur-sm"
                  />
                </div>
              </div>
            )}

            {(activeTab === 'email' || activeTab === 'combined') && (
              <div>
                <label className="block text-[11px] text-gray-300 tracking-wider uppercase mb-1.5">
                  EMAIL PAYLOAD / RAW HEADERS
                </label>
                <textarea
                  rows={activeTab === 'combined' ? 4 : 5}
                  placeholder="Paste email subject, sender headers, or message body here..."
                  value={emailText}
                  onChange={(e) => setEmailText(e.target.value)}
                  className="w-full bg-black/40 border border-white/25 rounded-2xl px-5 py-3.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-sonar-cyan focus:ring-1 focus:ring-sonar-cyan transition-all backdrop-blur-sm leading-relaxed"
                />
              </div>
            )}

            {activeTab === 'gmail' && (
              <div className="p-4 rounded-2xl bg-black/40 border border-white/20 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">GMAIL ADDRESS</label>
                    <input
                      type="email"
                      value={gmailAddress}
                      onChange={(e) => {
                        setGmailAddress(e.target.value);
                        setGmailConnStatus(null);
                      }}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">16-CHAR APP PASSWORD</label>
                    <input
                      type="password"
                      value={appPassword}
                      onChange={(e) => {
                        setAppPassword(e.target.value);
                        setGmailConnStatus(null);
                      }}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-white"
                      placeholder="xxxx xxxx xxxx xxxx"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-gray-300">
                  <div>
                    Generate a 16-digit App Password at{' '}
                    <a
                      href="https://myaccount.google.com/apppasswords"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sonar-cyan hover:underline inline-flex items-center gap-1"
                    >
                      <span>myaccount.google.com/apppasswords</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {' '}(Google Account &rarr; Security &rarr; 2-Step Verification &rarr; App passwords).
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleTestGmailConnection}
                    disabled={gmailConnStatus?.state === 'checking'}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-mono uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
                  >
                    {gmailConnStatus?.state === 'checking' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Testing Connection...</span>
                      </>
                    ) : (
                      <>
                        <Radio className="w-3.5 h-3.5 text-sonar-cyan" />
                        <span>Test Connection</span>
                      </>
                    )}
                  </button>

                  {gmailConnStatus && (
                    <div
                      className={`flex items-center space-x-2 text-[11px] px-3 py-1.5 rounded-xl border ${
                        gmailConnStatus.state === 'connected'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : gmailConnStatus.state === 'error'
                          ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                          : 'bg-white/5 border-white/15 text-gray-300'
                      }`}
                    >
                      {gmailConnStatus.state === 'connected' && <ShieldCheck className="w-3.5 h-3.5 shrink-0" />}
                      {gmailConnStatus.state === 'error' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                      {gmailConnStatus.state === 'checking' && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
                      <span>
                        {gmailConnStatus.state === 'connected'
                          ? `Connection Established (${gmailConnStatus.message})`
                          : gmailConnStatus.message}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/10">
                  <div className="flex items-center space-x-3">
                    <label className="block text-[10px] text-gray-400 uppercase tracking-wider">
                      EMAILS TO SCAN:
                    </label>
                    <select
                      value={maxEmails}
                      onChange={(e) => setMaxEmails(Number(e.target.value))}
                      className="bg-black/60 border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-sonar-cyan cursor-pointer"
                    >
                      <option value={1} className="bg-gray-900 text-white">1 Email</option>
                      <option value={3} className="bg-gray-900 text-white">3 Emails</option>
                      <option value={5} className="bg-gray-900 text-white">5 Emails</option>
                      <option value={10} className="bg-gray-900 text-white">10 Emails</option>
                      <option value={15} className="bg-gray-900 text-white">15 Emails</option>
                      <option value={20} className="bg-gray-900 text-white">20 Emails</option>
                      <option value={25} className="bg-gray-900 text-white">25 Emails (Max)</option>
                    </select>
                  </div>

                  <label className="flex items-center space-x-2 text-xs text-gray-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={unreadOnly}
                      onChange={(e) => setUnreadOnly(e.target.checked)}
                      className="rounded bg-black/60 border-white/20 text-sonar-cyan focus:ring-0 cursor-pointer"
                    />
                    <span>Unread Messages Only</span>
                  </label>

                  <label className="flex items-center space-x-2 text-xs text-sonar-cyan cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={liveWatch}
                      onChange={(e) => setLiveWatch(e.target.checked)}
                      className="rounded bg-black/60 border-white/20 text-sonar-cyan focus:ring-0 cursor-pointer"
                    />
                    <span>Auto-Watch Incoming Mails (30s)</span>
                    {liveWatch && (
                      <span className="text-[10px] text-emerald-300 animate-pulse">
                        LIVE{lastWatchSync ? ` · ${lastWatchSync}` : ''}
                      </span>
                    )}
                  </label>
                </div>

                {gmailResults.length > 0 && (
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <div className="text-[10px] text-gray-400 uppercase tracking-wider">
                      SCANNED INBOX TRIAGE ({gmailResults.length} EMAILS — CLICK TO INSPECT)
                    </div>
                    <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                      {gmailResults.map((em) => (
                        <button
                          key={em.id}
                          type="button"
                          onClick={() =>
                            setCurrentScan({
                              id: em.scan_id,
                              target: `[${em.sender}] ${em.subject}`,
                              scan_type: 'gmail',
                              verdict: em.verdict,
                              final_score: em.final_score,
                              vision_score: em.details?.vision?.visual_phishing_score ?? null,
                              nlp_score: em.details?.nlp?.nlp_phishing_score ?? em.final_score,
                              triggered_signals: em.triggered_signals,
                              details: em.details
                            })
                          }
                          className="w-full text-left px-3 py-2 rounded-xl bg-black/50 hover:bg-white/10 border border-white/10 flex items-center justify-between gap-3 transition-all cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs text-white truncate">{em.subject || '(No Subject)'}</div>
                            <div className="text-[10px] text-gray-400 truncate">
                              {em.sender} · {em.extracted_urls?.length || 0} link(s)
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 shrink-0">
                            <span className="text-[11px] text-gray-300">
                              {Math.round(em.final_score * 100)}%
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                em.verdict === 'PHISHING'
                                  ? 'bg-rose-500/25 text-rose-300 border border-rose-500/40'
                                  : em.verdict === 'SUSPICIOUS'
                                  ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40'
                                  : 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                              }`}
                            >
                              {em.verdict}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'batch' && (
              <div className="p-4 rounded-2xl bg-black/40 border border-white/20 space-y-4">
                <div>
                  <label className="block text-[11px] text-gray-300 tracking-wider uppercase mb-1.5">
                    REPORTED URLS (ONE PER LINE, UP TO 500)
                  </label>
                  <textarea
                    rows={5}
                    placeholder={"http://paypa1-update.tk/login\nhttps://github.com\nhttp://m1crosoft-365-auth.xyz/signin"}
                    value={batchUrlsText}
                    onChange={(e) => setBatchUrlsText(e.target.value)}
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-sonar-cyan"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
                  <div className="flex items-center space-x-3">
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider">
                      OR UPLOAD CSV / TXT:
                    </label>
                    <input
                      type="file"
                      accept=".csv,.txt"
                      onChange={(e) => setBatchCsvFile(e.target.files?.[0] || null)}
                      className="text-[11px] text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-white/10 file:text-white hover:file:bg-white/20 cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider">
                      CONCURRENCY:
                    </label>
                    <select
                      value={batchConcurrency}
                      onChange={(e) => setBatchConcurrency(Number(e.target.value))}
                      className="bg-black/60 border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white"
                    >
                      <option value={3} className="bg-gray-900">3 Workers</option>
                      <option value={5} className="bg-gray-900">5 Workers</option>
                      <option value={10} className="bg-gray-900">10 Workers</option>
                    </select>
                  </div>
                </div>

                {batchResults && (
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="text-gray-300">
                        Triaged {batchResults.completed}/{batchResults.total} URLs
                      </span>
                      <div className="flex items-center space-x-3">
                        <span className="text-rose-300">PHISHING: {batchResults.phishing_count}</span>
                        <span className="text-amber-300">SUSPICIOUS: {batchResults.suspicious_count}</span>
                        <span className="text-emerald-300">SAFE: {batchResults.safe_count}</span>
                      </div>
                    </div>
                    <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                      {batchResults.results.map((item, idx) => (
                        <button
                          key={`${item.target}-${idx}`}
                          type="button"
                          onClick={() =>
                            setCurrentScan({
                              id: item.scan_id,
                              target: item.target,
                              scan_type: 'url',
                              verdict: item.verdict,
                              final_score: item.final_score,
                              vision_score: item.vision_score,
                              nlp_score: item.nlp_score,
                              triggered_signals: item.triggered_signals,
                              details: {}
                            })
                          }
                          className="w-full text-left px-3 py-2 rounded-xl bg-black/50 hover:bg-white/10 border border-white/10 flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <span className="text-xs text-white truncate flex-1">{item.target}</span>
                          <div className="flex items-center space-x-2 shrink-0">
                            <span className="text-[11px] text-gray-300">
                              {Math.round(item.final_score * 100)}%
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                item.verdict === 'PHISHING'
                                  ? 'bg-rose-500/25 text-rose-300 border border-rose-500/40'
                                  : item.verdict === 'SUSPICIOUS'
                                  ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40'
                                  : 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                              }`}
                            >
                              {item.verdict}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'brands' && (
              <div className="p-4 rounded-2xl bg-black/40 border border-white/20 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">BRAND / PORTAL NAME</label>
                    <input
                      type="text"
                      value={customBrandName}
                      onChange={(e) => setCustomBrandName(e.target.value)}
                      placeholder="e.g. Acme Internal Bank"
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">LEGITIMATE LOGIN URL (OPTIONAL)</label>
                    <input
                      type="text"
                      value={customPortalUrl}
                      onChange={(e) => setCustomPortalUrl(e.target.value)}
                      placeholder="https://sso.internal-bank.com/login"
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">LOGO IMAGE PNG (OPTIONAL)</label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={(e) => setCustomLogoFile(e.target.files?.[0] || null)}
                      className="w-full text-[11px] text-gray-300 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-white/10 file:text-white cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleRegisterBrand}
                    disabled={brandLoading}
                    className="px-4 py-2 rounded-xl bg-sonar-cyan/20 hover:bg-sonar-cyan/30 border border-sonar-cyan/40 text-sonar-cyan text-[11px] uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    {brandLoading ? 'Registering...' : 'Register Brand / Capture Portal'}
                  </button>
                  {brandRegisterMsg && (
                    <span className={`text-[11px] ${brandRegisterMsg.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {brandRegisterMsg.text}
                    </span>
                  )}
                </div>

                {brandsList.length > 0 && (
                  <div className="pt-3 border-t border-white/10">
                    <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-2">
                      PROTECTED BRANDS &amp; PORTALS ({brandsList.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {brandsList.map((b) => (
                        <span
                          key={b.brand}
                          className="px-2.5 py-1 rounded-lg bg-black/50 border border-white/15 text-[11px] text-gray-200 flex items-center space-x-1.5"
                        >
                          <span>{b.brand}</span>
                          <span className="text-[9px] text-gray-400">
                            ({[b.has_logo_template && 'Logo', b.has_reference_screenshot && 'Portal'].filter(Boolean).join('+') || 'None'})
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Transmit Button */}
            {activeTab !== 'brands' && (
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-white hover:bg-gray-100 text-black font-mono font-bold text-xs uppercase tracking-widest shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all flex items-center justify-center space-x-3 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    <span>ACOUSTIC SWEEP IN PROGRESS...</span>
                  </>
                ) : (
                  <>
                    <span>BEGIN RECONNAISSANCE SCAN</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
            )}
          </form>

        </section>

        {/* =========================================================================
            VERDICT TELEMETRY & MULTI-MODAL RESULTS (Embedded in the Abyssal Ocean Zone)
            ========================================================================= */}
        {currentScan && (
          <section className="mb-14 p-6 sm:p-8 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/20 shadow-2xl transition-all">
            
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8 pb-6 border-b border-white/10">
              
              {/* Verdict Header */}
              <div className="flex items-center space-x-5">
                <div className={`p-4 rounded-2xl border ${
                  currentScan.verdict === 'PHISHING'
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-400 shadow-[0_0_30px_rgba(255,42,95,0.4)]'
                    : currentScan.verdict === 'SUSPICIOUS'
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.4)]'
                    : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 shadow-[0_0_30px_rgba(0,245,160,0.4)]'
                }`}>
                  {currentScan.verdict === 'PHISHING' ? (
                    <Flame className="w-8 h-8 animate-bounce" />
                  ) : currentScan.verdict === 'SUSPICIOUS' ? (
                    <AlertTriangle className="w-8 h-8" />
                  ) : (
                    <ShieldCheck className="w-8 h-8" />
                  )}
                </div>

                <div>
                  <div className="font-mono text-[10px] text-gray-400 tracking-widest uppercase">
                    CLASSIFICATION VERDICT
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-black tracking-wider text-white">
                    {currentScan.verdict}
                  </div>
                  <div className="font-mono text-xs text-gray-300 mt-0.5 truncate max-w-md">
                    Target: {currentScan.target}
                  </div>
                </div>
              </div>

              {/* Threat Score & Depth Pill */}
              <div className="flex items-center space-x-6 font-mono">
                <div className="text-right">
                  <div className="text-[10px] text-gray-400 uppercase tracking-widest">
                    DEVIATION RISK SCORE
                  </div>
                  <div className="text-3xl font-black text-white font-mono">
                    {riskPercent}%
                  </div>
                  <div className="text-[10px] text-sonar-cyan">
                    DEPTH: -{depthMeters} METERS
                  </div>
                </div>

                {/* Hydrophone Sensor Splits */}
                <div className="flex space-x-2">
                  <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-center text-[10px]">
                    <div className="text-gray-400">VISION SENSOR</div>
                    <div className="font-bold text-white text-sm mt-0.5">
                      {currentScan.vision_score !== null ? `${Math.round(currentScan.vision_score * 100)}%` : 'OFFLINE'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-center text-[10px]">
                    <div className="text-gray-400">NLP SENSOR</div>
                    <div className="font-bold text-white text-sm mt-0.5">
                      {currentScan.nlp_score !== null ? `${Math.round(currentScan.nlp_score * 100)}%` : 'OFFLINE'}
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Triggered Threat Signals */}
            <div className="mt-6">
              <div className="font-mono text-xs font-bold text-gray-300 uppercase tracking-wider mb-3 flex items-center space-x-2">
                <Radio className="w-3.5 h-3.5 text-sonar-cyan animate-pulse" />
                <span>EXPLAINABLE SIGNALS & HEURISTICS ({currentScan.triggered_signals?.length || 0})</span>
              </div>

              {!currentScan.triggered_signals || currentScan.triggered_signals.length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-xs">
                  Zero critical deceptive signals identified. Target adheres to canonical authority structures.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {currentScan.triggered_signals.map((sig, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/50 border border-white/10 flex items-start space-x-3 text-xs font-mono text-gray-200"
                    >
                      <span className="text-rose-400 font-bold">#0{idx + 1}</span>
                      <span>{sig}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Raw JSON diagnostics drawer */}
            {currentScan.details && (
              <div className="mt-6 pt-4 border-t border-white/10">
                <button
                  onClick={() => setShowDiagnostics(!showDiagnostics)}
                  className="flex items-center space-x-2 text-xs font-mono text-gray-400 hover:text-white"
                >
                  <Terminal className="w-3.5 h-3.5 text-sonar-cyan" />
                  <span>VIEW RAW TELEMETRY JSON</span>
                  {showDiagnostics ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                </button>

                {showDiagnostics && (
                  <div className="mt-3 p-4 rounded-xl bg-black/70 border border-white/15 relative">
                    <button
                      onClick={copyDiagnostics}
                      className="absolute top-3 right-3 text-[10px] font-mono px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-gray-300"
                    >
                      {copiedDiag ? 'COPIED' : 'COPY'}
                    </button>
                    <pre className="text-[11px] font-mono text-sonar-cyan/90 overflow-x-auto max-h-60 leading-relaxed">
                      {JSON.stringify(currentScan.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}

          </section>
        )}

        {/* =========================================================================
            HISTORICAL RECONNAISSANCE LOGBOOK (Glassmorphic underwater table)
            ========================================================================= */}
        <section className="rounded-3xl bg-black/35 backdrop-blur-xl border border-white/20 overflow-hidden shadow-2xl">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between font-mono text-xs">
            <div className="flex items-center space-x-2 text-white font-bold tracking-wider uppercase">
              <Compass className="w-4 h-4 text-sonar-cyan" />
              <span>HYDROGRAPHIC LOGBOOK & PREVIOUS PINGS</span>
            </div>
            <span className="text-gray-400 text-[10px]">SQLITE TELEMETRY ARCHIVE</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-black/40 text-gray-400 uppercase text-[9px] tracking-widest border-b border-white/10">
                <tr>
                  <th className="px-6 py-3">ENTRY</th>
                  <th className="px-6 py-3">TARGET</th>
                  <th className="px-6 py-3">SENSOR</th>
                  <th className="px-6 py-3">VERDICT</th>
                  <th className="px-6 py-3">RISK</th>
                  <th className="px-6 py-3 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {history.map((row) => (
                  <tr key={row.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-3.5 text-sonar-cyan font-bold">
                      #{String(row.id).padStart(3, '0')}
                    </td>
                    <td className="px-6 py-3.5 max-w-xs truncate text-gray-200" title={row.target}>
                      {row.target}
                    </td>
                    <td className="px-6 py-3.5 text-gray-400 uppercase text-[10px]">
                      {row.scan_type}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        row.verdict === 'PHISHING'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : row.verdict === 'SUSPICIOUS'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {row.verdict}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-white font-bold">
                      {Math.round((row.final_score || 0) * 100)}%
                    </td>
                    <td className="px-6 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => setCurrentScan(row)}
                        className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] text-gray-200 transition-colors cursor-pointer"
                      >
                        INSPECT
                      </button>
                      <button
                        onClick={() => setFeedbackScan(row)}
                        className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] text-gray-400 hover:text-sonar-emerald transition-colors cursor-pointer"
                      >
                        <MessageSquareQuote className="w-3 h-3 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* Ground truth modal */}
      {feedbackScan && (
        <FeedbackModal
          scan={feedbackScan}
          user={user}
          onClose={() => setFeedbackScan(null)}
          onSuccess={() => refreshData(user)}
        />
      )}

      {/* Supabase Auth & Cloud Sync modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(signedInUser) => {
          setUser(signedInUser);
          refreshData(signedInUser);
        }}
      />

      {/* Minimalist Floating Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs font-mono text-gray-400 bg-black/40 backdrop-blur-md">
        <p>PHISHLENS // MULTI-MODAL COMPUTER VISION & NLP DEEP THREAT OBSERVATORY</p>
        <p className="text-[10px] text-gray-500 mt-1">SMART INDIA HACKATHON (SIH) • ACADEMIC MINI PROJECT</p>
      </footer>

    </div>
  );
}
