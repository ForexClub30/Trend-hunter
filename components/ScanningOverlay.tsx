import React, { useEffect, useState } from 'react';
import { Loader2, Search, CheckCircle, Database } from 'lucide-react';

interface ScanningOverlayProps {
  onCancel: () => void;
  query: string;
}

const steps = [
  { text: "Initializing AI Scraper...", icon: Loader2 },
  { text: "Analyzing YouTube Metadata...", icon: Search },
  { text: "Cross-referencing TikTok Usernames...", icon: Database },
  { text: "Detecting Shadow Accounts...", icon: Search },
  { text: "Calculating Opportunity Scores...", icon: CheckCircle },
  { text: "Finalizing Report...", icon: CheckCircle },
];

export const ScanningOverlay: React.FC<ScanningOverlayProps> = ({ onCancel, query }) => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (currentStep < steps.length - 1) {
      const timeout = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, 1200); // 1.2s per step to simulate work
      return () => clearTimeout(timeout);
    }
  }, [currentStep]);

  const progress = ((currentStep + 1) / steps.length) * 100;
  const CurrentIcon = steps[currentStep].icon;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8 text-center">
        
        {/* Radar Animation Effect */}
        <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping"></div>
          <div className="absolute inset-0 bg-primary/10 rounded-full animate-pulse"></div>
          <div className="relative bg-surface border border-primary/50 p-6 rounded-full shadow-[0_0_30px_rgba(249,115,22,0.3)]">
            <CurrentIcon className="w-12 h-12 text-primary animate-spin-slow" />
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Hunting for "{query}"</h2>
          <p className="text-zinc-400 text-sm animate-pulse">
            {steps[currentStep].text}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden border border-zinc-700">
          <div 
            className="h-full bg-gradient-to-r from-orange-600 to-yellow-500 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-4 text-xs text-zinc-500 mt-8">
            <div className="flex flex-col items-center">
                <span className="text-red-500 font-bold">Scanning</span>
                <span>Missing</span>
            </div>
            <div className="flex flex-col items-center">
                <span className="text-yellow-500 font-bold">Checking</span>
                <span>Low Presence</span>
            </div>
            <div className="flex flex-col items-center">
                <span className="text-green-500 font-bold">Verifying</span>
                <span>Active</span>
            </div>
        </div>

        <button 
          onClick={onCancel}
          className="mt-8 text-zinc-500 hover:text-white text-sm hover:underline"
        >
          Cancel Hunt
        </button>
      </div>
    </div>
  );
};