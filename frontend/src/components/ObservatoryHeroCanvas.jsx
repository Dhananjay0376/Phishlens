import React, { useState } from 'react';
import { Compass, Radio, Sparkles, Eye, Anchor, Volume2, Maximize2 } from 'lucide-react';

const SCENES = [
  {
    id: 'ocean',
    title: 'Small Stories, Vast Oceans',
    subtitle: 'A tiny boat. A giant deception. Different scales, the same curiosity.',
    image: '/art/ocean-abyss.jpg',
    log: 'LOG_01 // OCEAN TRENCH',
    coords: '25.2048° N, 55.2708° E',
    quote: 'Beneath the surface, a larger kind of silence.',
    hotspots: [
      { top: '35%', left: '60%', label: 'PHISH_LEVIATHAN', type: 'phish_url', desc: 'Acoustic spoofing detected in deep trench' },
      { top: '24%', left: '61%', label: 'SURFACE_BOAT', type: 'safe_url', desc: 'Calm waters: verified SSL & domain age' },
      { top: '78%', left: '32%', label: 'BENTHIC_ANOMALY', type: 'phish_email', desc: 'Sub-surface urgency heuristics payload' },
    ]
  },
  {
    id: 'tide',
    title: 'Beyond the Tide',
    subtitle: 'A place remembered by water. A story still above it.',
    image: '/art/beyond-the-tide.jpg',
    log: 'LOG_02 // DROWNING ARCHIPELAGO',
    coords: '37.3346° N, 126.5818° E',
    quote: 'Find the lantern. Click to ping.',
    hotspots: [
      { top: '82%', left: '52%', label: 'LANTERN_BEACON', type: 'safe_url', desc: 'Anchored sanctuary beacon' },
      { top: '48%', left: '42%', label: 'OUTPOST_ROOST', type: 'phish_url', desc: 'Signal hijacking relay intercepted' },
      { top: '18%', left: '26%', label: 'SKY_WHALE', type: 'phish_email', desc: 'Aerial spoofing vector anomaly' },
    ]
  },
  {
    id: 'solitude',
    title: 'Beauty in Solitude',
    subtitle: 'Some of the deepest conversations happen in the quiet.',
    image: '/art/solitude-reflection.jpg',
    log: 'LOG_03 // MIRROR SHALLOWS',
    coords: '14.0583° N, 108.2772° E',
    quote: 'Reflections distort when deception enters the calm.',
    hotspots: [
      { top: '48%', left: '51%', label: 'RED_UMBRELLA', type: 'phish_url', desc: 'High-contrast deceptive visual trigger' },
      { top: '82%', left: '52%', label: 'WATER_REFLECTION', type: 'phish_email', desc: 'Inverted duplicate visual DOM' },
    ]
  },
  {
    id: 'sanctuary',
    title: 'Floating Citadel',
    subtitle: 'Vindsjäl monoliths rising above deep canopy currents.',
    image: '/art/floating-island.jpg',
    log: 'LOG_04 // AERIAL RECONNAISSANCE',
    coords: '08.7832° S, 34.5085° E',
    quote: 'Elevation grants early detection of turbulent weather.',
    hotspots: [
      { top: '42%', left: '50%', label: 'ASCENDED_KEEP', type: 'safe_url', desc: 'Verified secure high-ground authority' },
      { top: '76%', left: '60%', label: 'EXPEDITION_WATCH', type: 'phish_email', desc: 'Ground reconnaissance observer' },
    ]
  }
];

export default function ObservatoryHeroCanvas({ onTriggerDemoScan }) {
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const currentScene = SCENES[activeSceneIndex];

  return (
    <section className="mb-10 relative overflow-hidden rounded-3xl border border-abyss-border/80 shadow-[0_12px_50px_rgba(0,0,0,0.6)] bg-abyss-950">
      
      {/* Visual Canvas Artwork Container */}
      <div className="relative w-full h-[480px] sm:h-[540px] lg:h-[600px] overflow-hidden group">
        
        {/* Background Image with Cinematic Color Grading */}
        <img
          key={currentScene.id}
          src={currentScene.image}
          alt={currentScene.title}
          className="w-full h-full object-cover object-center transition-all duration-1000 transform scale-100 group-hover:scale-[1.02] filter brightness-[0.88] contrast-[1.08] saturate-[1.12]"
        />

        {/* Cinematic Vignette Overlays for seamless blending */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#04070F] via-transparent to-[#04070F]/50 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#04070F]/85 via-transparent to-[#04070F]/65 pointer-events-none" />
        <div className="absolute inset-0 scanline-overlay opacity-30 pointer-events-none" />

        {/* Top Header HUD Bar */}
        <div className="absolute top-0 inset-x-0 p-5 sm:p-7 flex items-center justify-between text-xs font-mono text-gray-300 z-20">
          <div className="flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-sonar-emerald animate-ping" />
            <span className="tracking-widest uppercase font-bold text-white bg-abyss-900/80 px-3 py-1 rounded-full border border-abyss-border backdrop-blur">
              {currentScene.log}
            </span>
            <span className="hidden sm:inline text-gray-400">
              COORD // {currentScene.coords}
            </span>
          </div>

          {/* Scene Selector Tabs */}
          <div className="flex items-center space-x-1.5 bg-abyss-950/85 p-1 rounded-xl border border-abyss-border backdrop-blur-md">
            {SCENES.map((scene, idx) => (
              <button
                key={scene.id}
                onClick={() => setActiveSceneIndex(idx)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono tracking-wider uppercase transition-all ${
                  activeSceneIndex === idx
                    ? 'bg-sonar-cyan text-abyss-950 font-bold shadow-[0_0_12px_rgba(0,242,254,0.4)]'
                    : 'text-gray-400 hover:text-white hover:bg-abyss-800'
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Main Editorial Text & Callouts */}
        <div className="absolute left-6 sm:left-10 lg:left-12 bottom-12 sm:bottom-16 max-w-xl z-20 pointer-events-auto">
          <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-sonar-cyan mb-2 flex items-center space-x-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>OBSERVATORY RECONNAISSANCE</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.05] drop-shadow-lg mb-3">
            {currentScene.title}
          </h2>

          <p className="font-sans text-xs sm:text-sm text-gray-200 leading-relaxed font-light mb-4 drop-shadow">
            {currentScene.subtitle}
          </p>

          <p className="font-mono italic text-[11px] text-sonar-emerald/90 mb-6 drop-shadow">
            "{currentScene.quote}"
          </p>

          {/* Quick interactive action buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onTriggerDemoScan && onTriggerDemoScan('phish_url')}
              className="px-4 py-2 rounded-xl bg-sonar-cyan/90 hover:bg-sonar-cyan text-abyss-950 font-mono font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,242,254,0.35)] transition-all flex items-center space-x-2 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>TEST LEVIATHAN SPOOF</span>
            </button>
            <button
              onClick={() => onTriggerDemoScan && onTriggerDemoScan('safe_url')}
              className="px-4 py-2 rounded-xl bg-abyss-900/80 hover:bg-abyss-800 border border-abyss-border hover:border-sonar-emerald/50 text-white font-mono text-xs uppercase tracking-wider backdrop-blur transition-all flex items-center space-x-2 cursor-pointer"
            >
              <Anchor className="w-4 h-4 text-sonar-emerald" />
              <span>PROBE SAFE HAVEN</span>
            </button>
          </div>
        </div>

        {/* Interactive Tactical Hotspots Overlaid on Artwork */}
        {currentScene.hotspots.map((spot, idx) => (
          <div
            key={idx}
            style={{ top: spot.top, left: spot.left }}
            className="absolute z-30 transform -translate-x-1/2 -translate-y-1/2 group/spot"
          >
            <button
              onClick={() => onTriggerDemoScan && onTriggerDemoScan(spot.type)}
              onMouseEnter={() => setActiveHotspot(spot)}
              onMouseLeave={() => setActiveHotspot(null)}
              className="relative p-2 flex items-center justify-center cursor-pointer"
              title={`Click to analyze ${spot.label}`}
            >
              <span className="w-6 h-6 rounded-full border border-sonar-cyan bg-sonar-cyan/20 animate-ping absolute" />
              <span className="w-3.5 h-3.5 rounded-full bg-sonar-cyan border-2 border-white relative shadow-[0_0_10px_#00F2FE]" />
              
              {/* Tactical label tooltip */}
              <div className="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap bg-abyss-950/90 border border-sonar-cyan/40 px-2.5 py-1 rounded-md text-[10px] font-mono text-sonar-cyan opacity-90 group-hover/spot:opacity-100 transition-opacity backdrop-blur pointer-events-none shadow-xl flex items-center space-x-1.5">
                <span>+</span>
                <span className="font-bold">{spot.label}</span>
              </div>
            </button>
          </div>
        ))}

        {/* Right-hand Depth Ruler (Directly inspired by "small stories vast oceans.jpg") */}
        <div className="hidden md:flex absolute right-6 lg:right-10 top-1/2 -translate-y-1/2 flex-col items-end font-mono text-[9px] text-gray-400 z-20 space-y-7 pointer-events-none">
          <div className="text-[10px] text-sonar-cyan font-bold uppercase tracking-widest pb-1 border-b border-sonar-cyan/30">
            EXPLORE DEPTH
          </div>
          {[
            { depth: '0 m', label: 'SURFACE HAVEN' },
            { depth: '200 m', label: 'TWILIGHT ZONE' },
            { depth: '1,000 m', label: 'BATHYAL REEF' },
            { depth: '4,000 m', label: 'ABYSSAL BASIN' },
            { depth: '10,000 m', label: 'HADAL TRENCH' },
          ].map((item, i) => (
            <div key={i} className="flex items-center space-x-2 text-right">
              <span className="text-gray-400 font-bold">{item.depth}</span>
              <span className="w-3 h-[1px] bg-gray-500" />
              <span className="text-gray-500 text-[8px] uppercase">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Bottom Right Tactile Sonogram Box */}
        <div className="hidden lg:flex absolute right-8 bottom-8 p-3 rounded-xl bg-abyss-950/85 border border-abyss-border backdrop-blur-md z-20 font-mono text-[10px] flex items-center space-x-3 shadow-2xl">
          <div className="w-12 h-12 rounded-lg bg-abyss-900 border border-abyss-border overflow-hidden relative flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border border-sonar-cyan/40 animate-ping absolute" />
            <Radio className="w-4 h-4 text-sonar-cyan relative z-10" />
          </div>
          <div>
            <div className="text-gray-300 font-bold tracking-wider">ACOUSTIC SONOGRAM</div>
            <div className="text-gray-500 text-[9px]">PULSE: 434.80 MHz // GAIN: +12dB</div>
            <div className="text-sonar-emerald text-[9px]">ACTIVE TELEMETRY STREAM</div>
          </div>
        </div>

      </div>

      {/* Gallery Strip with thumbnails at bottom of the hero */}
      <div className="p-4 bg-abyss-900/90 border-t border-abyss-border/70 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center space-x-3">
          <span className="text-[10px] text-gray-400 uppercase tracking-widest">
            HISTORICAL ART OBSERVATIONS:
          </span>
          <div className="flex items-center space-x-2">
            {SCENES.map((scene, idx) => (
              <button
                key={scene.id}
                onClick={() => setActiveSceneIndex(idx)}
                className={`relative w-12 h-8 rounded-md overflow-hidden border transition-all ${
                  activeSceneIndex === idx
                    ? 'border-sonar-cyan scale-105 shadow-[0_0_10px_rgba(0,242,254,0.3)]'
                    : 'border-abyss-border opacity-60 hover:opacity-100'
                }`}
                title={scene.title}
              >
                <img src={scene.image} alt={scene.title} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-4 text-[10px] text-gray-400">
          <span className="flex items-center space-x-1.5 text-sonar-cyan">
            <Eye className="w-3.5 h-3.5" />
            <span>INTERACTIVE TACTICAL CANVAS</span>
          </span>
          <span className="text-gray-600">•</span>
          <span>CLICK ANY PING [+] ON CANVAS TO EXECUTE SCAN</span>
        </div>
      </div>

    </section>
  );
}
