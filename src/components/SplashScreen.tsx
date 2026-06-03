import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wallet, ShieldCheck, Cpu, Database, Wifi } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [loadingStep, setLoadingStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const steps = [
    { text: 'Initializing terminal modules...', icon: Cpu },
    { text: 'Loading localized client-side ledger...', icon: Database },
    { text: 'Verifying cryptographic security keys...', icon: ShieldCheck },
    { text: 'Establishing secure offline runtime...', icon: Wifi },
  ];

  useEffect(() => {
    // Dynamic progress loader
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 15);

    // Dynamic text sequence
    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 500);

    // Call onComplete when finished with high-precision padding space
    const completeTimeout = setTimeout(() => {
      onComplete();
    }, 2400);

    return () => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
      clearTimeout(completeTimeout);
    };
  }, [onComplete]);

  const CurrentIcon = steps[loadingStep].icon;

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-50 overflow-hidden font-sans select-none">
      {/* Background ambient lighting effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Terminal Core Layout Container */}
      <div className="w-full max-w-sm px-6 flex flex-col items-center text-center relative z-10">
        
        {/* Animated Main Wallet Logo Icon */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative mb-8"
        >
          {/* Pulsing Outer rings */}
          <span className="absolute inset-0 bg-emerald-500/20 rounded-3xl blur-md -m-2 animate-pulse" />
          <div className="h-20 w-20 rounded-3xl bg-linear-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-xl shadow-emerald-950/40 relative border border-emerald-400/30">
            <Wallet className="w-10 h-10 animate-bounce" style={{ animationDuration: '3s' }} />
          </div>
        </motion.div>

        {/* Brand Core Labels */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="space-y-2 mb-10"
        >
          <h1 className="text-3xl font-black text-white tracking-tight font-display bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
            POS PROFIT
          </h1>
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-extrabold font-mono">
            Smart Agent Terminal
          </p>
        </motion.div>

        {/* Status Tracker & Diagnostics */}
        <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4.5 mb-8 text-left backdrop-blur-md">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wider uppercase">
                System Boot
              </span>
            </div>
            <span className="text-[10px] font-black font-mono text-emerald-400 tracking-wider">
              {progress}%
            </span>
          </div>

          {/* Micro Progress Bar slider */}
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-4">
            <motion.div 
              className="h-full bg-linear-to-r from-emerald-500 to-teal-400 rounded-full"
              style={{ width: `${progress}%` }}
              transition={{ ease: 'linear' }}
            />
          </div>

          {/* Sequential Diagnostics Feed */}
          <AnimatePresence mode="wait">
            <motion.div
              key={loadingStep}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2.5 text-xs text-slate-350 font-semibold"
            >
              <CurrentIcon className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">{steps[loadingStep].text}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Humble terminal specs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ delay: 0.7 }}
          className="text-[9px] text-slate-500 font-mono space-y-1"
        >
          <p>STANDALONE CONSOLE DIRECTORY v1.8.8</p>
          <p>SECURED USING 256-BIT LOCAL ENCRYPTION</p>
        </motion.div>

      </div>
    </div>
  );
}
