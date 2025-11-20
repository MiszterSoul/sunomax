
import React, { useState, useEffect } from 'react';
import { GENERATION_STEPS } from '../constants';

export const GeneratingIndicator: React.FC = () => {
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  // Simulate progress and steps
  useEffect(() => {
    const stepInterval = setInterval(() => {
      setStepIndex((prev) => (prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev));
    }, 2500);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        // Variable progress speed to look more natural
        const increment = Math.random() * 2;
        return Math.min(prev + increment, 95);
      });
    }, 100);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  // Update logs based on current step
  useEffect(() => {
    const currentStep = GENERATION_STEPS[stepIndex];
    setLogs(prev => {
        const newLogs = [...prev, `> ${currentStep}`];
        if (newLogs.length > 4) return newLogs.slice(newLogs.length - 4);
        return newLogs;
    });
  }, [stepIndex]);

  return (
    <div className="relative flex flex-col items-center justify-center p-8 md:p-12 bg-bg-surface border border-bg-muted rounded-2xl shadow-2xl overflow-hidden my-12 w-full max-w-2xl mx-auto">
      
      {/* Background Grid Effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"></div>
      
      {/* Glowing Pulse Behind */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-brand/20 blur-[60px] rounded-full animate-pulse"></div>

      <div className="relative z-10 w-full flex flex-col items-center">
        
        {/* Visualizer */}
        <div className="flex items-center justify-center h-16 space-x-1 mb-8">
          {Array.from({ length: 16 }).map((_, i) => {
            const delay = Math.random() * -1;
            const duration = 0.8 + Math.random() * 0.5;
            return (
                <div 
                    key={i} 
                    className="w-1.5 bg-gradient-to-t from-brand-dark to-brand rounded-full animate-wave-height shadow-[0_0_10px_rgba(167,139,250,0.5)]"
                    style={{ 
                        animationDelay: `${delay}s`,
                        animationDuration: `${duration}s`,
                        height: '20%'
                    }}
                />
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="w-full max-w-md h-1 bg-bg-muted rounded-full overflow-hidden mb-6 relative">
            <div 
                className="h-full bg-brand shadow-[0_0_15px_rgba(167,139,250,0.8)] transition-all duration-300 ease-out relative"
                style={{ width: `${progress}%` }}
            >
                <div className="absolute inset-0 bg-white/30 w-full animate-shimmer"></div>
            </div>
        </div>

        {/* Main Status Text */}
        <h3 className="text-xl md:text-2xl font-display font-bold text-white mb-4 tracking-tight animate-pulse">
          {GENERATION_STEPS[stepIndex]}
        </h3>

        {/* Terminal Logs */}
        <div className="w-full max-w-md bg-black/40 border border-white/5 rounded-lg p-3 font-mono text-xs text-fg-muted h-24 overflow-hidden flex flex-col justify-end backdrop-blur-sm">
            {logs.map((log, i) => (
                <div key={i} className="truncate opacity-80 animate-fade-in">
                    <span className="text-brand/70 mr-2">[{new Date().toLocaleTimeString([], {hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit'})}]</span>
                    {log}
                </div>
            ))}
            <div className="animate-pulse text-brand">_</div>
        </div>
      </div>
    </div>
  );
};
