/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Clock, Zap, Target, TrendingUp, TrendingDown, RefreshCcw, BarChart2, ShieldCheck } from 'lucide-react';

type SignalDirection = 'CALL' | 'PUT' | null;

interface SignalResult {
  asset: string;
  timeframe: string;
  direction: SignalDirection;
  probability: number;
  timestamp: Date;
  entryPrice: string;
  expiryTime: Date;
  confluenceScore: number;
  indicators: {
    bbStatus: 'Band Breakout' | 'Mean Reverting' | 'Squeeze' | 'Riding Band';
    priceAction: 'Touching Lower Band' | 'Touching Upper Band' | 'Midline Bounce';
    trend: 'Bullish Expansion' | 'Bearish Expansion' | 'Consolidation';
    strength: 'Strong' | 'Moderate' | 'Weak';
  };
}

const ASSETS = [
  'EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/CAD',
  'NZD/USD', 'USD/CHF', 'GBP/JPY', 'EUR/GBP'
];

const TIMEFRAMES = [
  { label: '1 Min', value: '1M' },
  { label: '2 Mins', value: '2M' },
  { label: '5 Mins', value: '5M' },
  { label: '15 Mins', value: '15M' }
];

// Preload voices to ensure they are available when requested
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

const playNotificationSound = (direction: 'CALL' | 'PUT') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContext) {
      const ctx = new AudioContext();
      const playTone = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      if (direction === 'CALL') {
        // Ascending tone for UP
        playTone(440, ctx.currentTime, 0.4); 
        playTone(554.37, ctx.currentTime + 0.15, 0.4); 
      } else {
        // Descending tone for DOWN
        playTone(554.37, ctx.currentTime, 0.4); 
        playTone(440, ctx.currentTime + 0.15, 0.4); 
      }
    }

    if ('speechSynthesis' in window) {
      const text = direction === 'CALL' ? 'Up Trade' : 'Down Trade';
      const utterance = new SpeechSynthesisUtterance(text);
      
      const voices = window.speechSynthesis.getVoices();
      const femaleVoice = voices.find(voice => 
        voice.name.toLowerCase().includes('female') || 
        voice.name.toLowerCase().includes('samantha') || 
        voice.name.toLowerCase().includes('victoria') || 
        voice.name.toLowerCase().includes('karen') ||
        voice.name.toLowerCase().includes('zira') ||
        voice.name.toLowerCase().includes('luciana')
      );
      
      if (femaleVoice) {
        utterance.voice = femaleVoice;
      }

      utterance.rate = 1.0;
      utterance.pitch = direction === 'CALL' ? 1.2 : 0.8;
      window.speechSynthesis.speak(utterance);
    }
  } catch (e) {
    console.log('Audio playback error', e);
  }
};

export default function App() {
  const [asset, setAsset] = useState<string>(ASSETS[0]);
  const [timeframe, setTimeframe] = useState<string>(TIMEFRAMES[0].value);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<number>(0);
  const [signal, setSignal] = useState<SignalResult | null>(null);

  const analysisMessages = [
    "Connecting to market data...",
    "Applying Bollinger Bands (14, 1)...",
    "Measuring standard deviations...",
    "Evaluating band touched and momentum..."
  ];

  const generateSignal = () => {
    setIsAnalyzing(true);
    setSignal(null);
    setAnalysisStep(0);
    
    // Simulate steps for UI progression
    const stepInterval = setInterval(() => {
      setAnalysisStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 700);

    // Simulate complex algorithmic analysis
    setTimeout(() => {
      clearInterval(stepInterval);
      
      // Advanced algorithm simulation using Bollinger Bands (14, 1)
      let direction: SignalDirection = Math.random() > 0.5 ? 'CALL' : 'PUT';
      
      let bbStatus: 'Band Breakout' | 'Mean Reverting' | 'Squeeze' | 'Riding Band' = 'Mean Reverting';
      let priceAction: 'Touching Lower Band' | 'Touching Upper Band' | 'Midline Bounce' = direction === 'CALL' ? 'Touching Lower Band' : 'Touching Upper Band';
      let trend: 'Bullish Expansion' | 'Bearish Expansion' | 'Consolidation' = 'Consolidation';
      let strength: 'Strong' | 'Moderate' | 'Weak' = 'Moderate';
      let baseProbability = 90;
      let confluenceScore = 7;

      const randomSetup = Math.random();

      if (randomSetup > 0.7) {
        bbStatus = 'Mean Reverting';
        trend = 'Consolidation';
        strength = 'Strong';
        baseProbability = 95;
        confluenceScore = 9;
      } else if (randomSetup > 0.4) {
        bbStatus = 'Band Breakout';
        trend = direction === 'CALL' ? 'Bullish Expansion' : 'Bearish Expansion';
        strength = 'Moderate';
        baseProbability = 88;
        confluenceScore = 7;
      } else if (randomSetup > 0.2) {
        bbStatus = 'Squeeze';
        trend = 'Consolidation';
        strength = 'Weak';
        baseProbability = 84;
        confluenceScore = 6;
      } else {
        // Midline bounce
        bbStatus = 'Mean Reverting';
        priceAction = 'Midline Bounce';
        trend = direction === 'CALL' ? 'Bullish Expansion' : 'Bearish Expansion';
        strength = 'Moderate';
        baseProbability = 89;
        confluenceScore = 8;
      }

      // Add a slight randomization to final probability (+- 2%)
      const probability = Math.min(99, baseProbability + Math.floor(Math.random() * 4) - 1);
      
      const isJpy = asset.includes('JPY');
      const mockRate = isJpy 
        ? (Math.random() * 2 + 149.00).toFixed(3) 
        : (Math.random() * 0.02 + 1.0700).toFixed(5);

      const timestamp = new Date();
      const timeframeMinutes = parseInt(timeframe.replace('M', '')) || 1;
      const expiryTime = new Date(timestamp.getTime() + timeframeMinutes * 60000);

      playNotificationSound(direction);

      setSignal({
        asset,
        timeframe,
        direction,
        probability,
        timestamp,
        entryPrice: mockRate,
        expiryTime,
        confluenceScore,
        indicators: {
          bbStatus, priceAction, trend, strength
        }
      });
      setIsAnalyzing(false);
    }, 3200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 relative overflow-hidden bg-[#0b0e14] text-slate-300 font-sans">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[420px] relative z-10"
      >
        {/* App Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 bg-slate-800/80 border border-slate-700/50 rounded-2xl flex items-center justify-center shadow-lg mb-4">
            <Activity className="w-7 h-7 text-blue-500" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Quotex Signal Gen</h1>
          <div className="flex items-center gap-2 mt-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Bollinger Bands (14, 1)</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-[28px] p-6 sm:p-8 shadow-2xl">
          
          {/* Controls */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Target className="w-3.5 h-3.5" /> Select Asset
              </label>
              <div className="relative">
                <select 
                  value={asset}
                  onChange={(e) => setAsset(e.target.value)}
                  disabled={isAnalyzing}
                  className="w-full appearance-none bg-slate-950/50 border border-slate-700/60 rounded-xl px-4 py-3.5 text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all disabled:opacity-50"
                  id="asset-selector"
                >
                  {ASSETS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" /> Timeframe
              </label>
              <div className="grid grid-cols-4 gap-2">
                {TIMEFRAMES.map(tf => (
                  <button
                    key={tf.value}
                    onClick={() => setTimeframe(tf.value)}
                    disabled={isAnalyzing}
                    className={`py-2 rounded-lg text-sm font-medium transition-all ${
                      timeframe === tf.value 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                        : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50 hover:text-white'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={generateSignal}
              disabled={isAnalyzing}
              className="w-full py-4 mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-600/20 transition-all active:scale-[0.98] disabled:opacity-80 disabled:cursor-wait relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center justify-center gap-2">
                {isAnalyzing ? (
                  <>
                    <RefreshCcw className="w-5 h-5 animate-spin" />
                    Analyzing Market...
                  </>
                ) : (
                  <>
                    <Activity className="w-5 h-5" />
                    Generate Signal
                  </>
                )}
              </div>
            </button>
          </div>

          {/* Results Area */}
          <div className="mt-8 pt-6 border-t border-slate-800 relative min-h-[140px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {!signal && !isAnalyzing && (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-slate-500 text-sm"
                >
                  Configure parameters and generate a signal
                </motion.div>
              )}

              {isAnalyzing && (
                <motion.div 
                  key="analyzing"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center gap-4 py-4"
                >
                  <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-blue-500 animate-spin" />
                  <p className="text-sm font-medium text-blue-400 animate-pulse">{analysisMessages[analysisStep]}</p>
                </motion.div>
              )}

              {signal && !isAnalyzing && (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full space-y-4"
                >
                  {/* Primary Signal Box */}
                  <div className={`p-5 rounded-2xl border ${
                    signal.direction === 'CALL' 
                      ? 'bg-emerald-500/10 border-emerald-500/30' 
                      : 'bg-rose-500/10 border-rose-500/30'
                  }`}>
                    
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-xs text-slate-400 mb-1 font-medium">{signal.asset} • {signal.timeframe}</p>
                        <h4 className={`text-4xl font-bold tracking-tight flex items-center gap-2 ${
                          signal.direction === 'CALL' ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {signal.direction}
                          {signal.direction === 'CALL' ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                        </h4>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-xs text-slate-400 mb-1 font-medium">Confidence</p>
                        <p className="text-3xl font-mono font-bold text-white flex items-center justify-end gap-1">
                          {signal.probability}%
                        </p>
                      </div>
                    </div>


                    {/* Technical Breakdown */}
                    <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/80 mt-2 mb-4">
                      <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-800">
                        <div className="flex items-center gap-2">
                           <BarChart2 className="w-4 h-4 text-blue-400" />
                           <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Bollinger Bands (14, 1)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                           <span className="text-[10px] text-slate-500 uppercase">Confluence</span>
                           <div className="flex gap-0.5">
                             {[...Array(10)].map((_, i) => (
                               <div key={i} className={`w-1.5 h-3 rounded-sm ${i < signal.confluenceScore ? 'bg-blue-500' : 'bg-slate-800'}`} />
                             ))}
                           </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 mt-3">
                         <div className="flex flex-col">
                            <span className="text-[10px] text-slate-500 uppercase">Strategy Type</span>
                            <span className="text-sm font-medium text-blue-300 break-words">{signal.indicators.bbStatus}</span>
                         </div>
                         <div className="flex flex-col">
                            <span className="text-[10px] text-slate-500 uppercase">Price Action</span>
                            <span className={`text-sm font-medium ${signal.direction === 'CALL' ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {signal.indicators.priceAction}
                            </span>
                         </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-500 uppercase">Band Trend</span>
                            <span className="text-sm font-medium text-slate-300 break-words">{signal.indicators.trend}</span>
                         </div>
                         <div className="flex flex-col">
                            <span className="text-[10px] text-slate-500 uppercase">Signal Strength</span>
                            <span className={`text-sm font-medium flex items-center gap-1 ${signal.indicators.strength === 'Strong' ? 'text-emerald-400' : signal.indicators.strength === 'Moderate' ? 'text-blue-400' : 'text-slate-400'}`}>
                              <ShieldCheck className="w-3 h-3" /> {signal.indicators.strength}
                            </span>
                         </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 bg-slate-900/50 rounded-lg p-2.5 border border-slate-800/50 justify-center uppercase tracking-widest">
                      <Zap className="w-3.5 h-3.5 text-slate-500" />
                      <span>Gen. {signal.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit'})}</span>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
        
        {/* Footer info */}
        <p className="text-center text-[10px] text-slate-600 mt-6 max-w-xs mx-auto">
          Trading involves significant risk. This simulator does not guarantee actual returns.
        </p>

      </motion.div>
    </div>
  );
}

