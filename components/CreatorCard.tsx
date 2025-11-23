import React, { useState } from 'react';
import { Creator, TikTokStatus } from '../types';
import { ExternalLink, CheckCircle, AlertTriangle, XCircle, Youtube, Activity, TrendingUp, MessageCircle, Zap, Bookmark, Loader2, Link as LinkIcon } from 'lucide-react';

interface CreatorCardProps {
  creator: Creator;
  onSave: (creator: Creator) => void;
  onAnalyze: (creator: Creator) => void;
  isSaved: boolean;
}

const statusColors = {
  [TikTokStatus.MISSING]: { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/30', icon: XCircle },
  [TikTokStatus.LOW_PRESENCE]: { bg: 'bg-yellow-500/10', text: 'text-yellow-500', border: 'border-yellow-500/30', icon: AlertTriangle },
  [TikTokStatus.ACTIVE]: { bg: 'bg-green-500/10', text: 'text-green-500', border: 'border-green-500/30', icon: CheckCircle },
};

export const CreatorCard: React.FC<CreatorCardProps> = ({ creator, onSave, onAnalyze, isSaved }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const StatusIcon = statusColors[creator.tikTokStatus].icon;

  // Opportunity Color Ring
  const scoreColor = creator.opportunityScore > 75 ? 'text-green-500' : creator.opportunityScore > 40 ? 'text-yellow-500' : 'text-red-500';
  const scoreRing = creator.opportunityScore > 75 ? 'border-green-500' : creator.opportunityScore > 40 ? 'border-yellow-500' : 'border-red-500';

  // Construct URLs
  const youtubeHandle = creator.handle.startsWith('@') ? creator.handle : `@${creator.handle}`;
  const youtubeUrl = `https://www.youtube.com/${youtubeHandle.replace('@', '')}`;
  
  const tiktokHandle = creator.tikTokHandle && creator.tikTokHandle !== 'N/A' 
    ? (creator.tikTokHandle.startsWith('@') ? creator.tikTokHandle : `@${creator.tikTokHandle}`)
    : null;
  const tiktokUrl = tiktokHandle ? `https://www.tiktok.com/${tiktokHandle}` : null;

  const handleAnalyzeClick = async () => {
     if (creator.realtimeMetrics) return; // Don't re-analyze if we have data
     setIsAnalyzing(true);
     await onAnalyze(creator);
     setIsAnalyzing(false);
  };

  return (
    <div className="group relative glass-panel rounded-xl p-5 hover:bg-zinc-800/80 transition-all duration-300 hover:-translate-y-1 overflow-hidden flex flex-col h-full shadow-2xl shadow-black/50">
      
      {/* Top Gradient Line based on status */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-${creator.tikTokStatus === TikTokStatus.MISSING ? 'red' : creator.tikTokStatus === TikTokStatus.LOW_PRESENCE ? 'yellow' : 'green'}-500 to-transparent opacity-50`} />

      <div className="flex gap-4">
        {/* Avatar */}
        <div className="relative shrink-0">
          <img 
            src={creator.avatarUrl} 
            alt={creator.name} 
            className="w-16 h-16 rounded-full object-cover border-2 border-zinc-700 shadow-lg"
          />
          <div className="absolute -bottom-2 -right-2 bg-zinc-900 rounded-full p-1 border border-zinc-700">
             <div className={`w-4 h-4 rounded-full ${creator.tikTokStatus === TikTokStatus.MISSING ? 'bg-red-500' : creator.tikTokStatus === TikTokStatus.LOW_PRESENCE ? 'bg-yellow-500' : 'bg-green-500'} animate-pulse`} />
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-bold text-white truncate group-hover:text-primary transition-colors">{creator.name}</h3>
              <p className="text-zinc-400 text-xs">{creator.handle} • {creator.niche}</p>
            </div>
            
            {/* Opportunity Score Badge */}
            <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-full border-2 ${scoreRing} bg-zinc-900/50`}>
              <span className={`text-sm font-bold ${scoreColor}`}>{creator.opportunityScore}</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-2 mt-3 mb-3">
             <div className="bg-zinc-900/50 rounded p-2 text-center border border-zinc-800">
                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Subscribers</p>
                <p className="text-sm font-semibold text-zinc-200">{(creator.subscriberCount / 1000).toFixed(1)}k</p>
             </div>
             <div className="bg-zinc-900/50 rounded p-2 text-center border border-zinc-800">
                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Avg Views</p>
                <p className="text-sm font-semibold text-zinc-200">{(creator.averageViews / 1000).toFixed(1)}k</p>
             </div>
          </div>

          <p className="text-xs text-zinc-400 line-clamp-2 italic mb-3">"{creator.description}"</p>

          {/* Realtime Pulse Section */}
          {creator.realtimeMetrics && (
            <div className="mb-4 bg-zinc-900/90 border border-primary/30 rounded-lg p-3 animate-in fade-in slide-in-from-top-2 relative overflow-hidden">
                {/* Background Pulse Effect */}
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-primary/10 rounded-full blur-xl animate-pulse pointer-events-none"></div>

                <div className="flex items-center justify-between mb-3 relative z-10">
                   <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                      </span>
                      <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Live Pulse</span>
                   </div>
                   <span className="text-[10px] text-zinc-500 font-mono">{creator.realtimeMetrics.lastUpdated}</span>
                </div>
                
                <div className="space-y-3 relative z-10">
                   {/* Velocity & Sentiment Row */}
                   <div className="grid grid-cols-2 gap-2">
                      <div className="bg-black/40 rounded p-2 border border-zinc-800/50">
                         <span className="text-[10px] text-zinc-500 block mb-0.5 flex items-center gap-1"><TrendingUp className="w-3 h-3"/> Velocity</span>
                         <span className="text-sm font-bold text-white font-mono">{creator.realtimeMetrics.viewVelocity}</span>
                      </div>
                       <div className="bg-black/40 rounded p-2 border border-zinc-800/50">
                         <span className="text-[10px] text-zinc-500 block mb-0.5 flex items-center gap-1"><MessageCircle className="w-3 h-3"/> Sentiment</span>
                         <span className={`text-sm font-bold ${creator.realtimeMetrics.sentiment === 'Positive' ? 'text-green-400' : creator.realtimeMetrics.sentiment === 'Negative' ? 'text-red-400' : 'text-yellow-400'}`}>
                           {creator.realtimeMetrics.sentiment}
                         </span>
                      </div>
                   </div>

                   {/* Latest Video */}
                   <div className="bg-black/40 rounded p-2 border border-zinc-800/50">
                     <span className="text-[10px] text-zinc-500 block mb-0.5">Latest Upload</span>
                     <p className="text-xs text-white truncate">{creator.realtimeMetrics.latestVideoTitle}</p>
                   </div>

                   {/* Virality Score */}
                   <div>
                      <div className="flex justify-between items-end mb-1">
                         <span className="text-[10px] text-zinc-400 flex items-center gap-1"><Zap className="w-3 h-3 text-yellow-500"/> Virality Score</span>
                         <span className="text-xs font-bold text-yellow-500">{creator.realtimeMetrics.viralityScore}/100</span>
                      </div>
                      <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                         <div 
                           className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 transition-all duration-1000" 
                           style={{ width: `${creator.realtimeMetrics.viralityScore}%` }} 
                         />
                      </div>
                   </div>

                   {/* Topics */}
                   <div className="flex flex-wrap gap-1.5 pt-1">
                      {creator.realtimeMetrics.topicClusters.map((topic, i) => (
                         <span key={i} className="text-[9px] px-1.5 py-0.5 rounded-full bg-zinc-800/80 text-zinc-400 border border-zinc-700/50">
                            #{topic}
                         </span>
                      ))}
                   </div>
                   
                   {/* Sources / Verified Badge */}
                   {creator.realtimeMetrics.sources && creator.realtimeMetrics.sources.length > 0 && (
                      <div className="pt-2 border-t border-zinc-800/50 mt-1">
                         <p className="text-[9px] text-zinc-500 mb-1 flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500/50"/> Verified Sources:</p>
                         <div className="flex flex-wrap gap-2">
                           {creator.realtimeMetrics.sources.map((source, i) => (
                             <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[9px] text-primary/70 hover:text-primary hover:underline truncate max-w-[100px]">
                               <LinkIcon className="w-2 h-2" />
                               {source.title}
                             </a>
                           ))}
                         </div>
                      </div>
                   )}
                </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-auto pt-4 border-t border-zinc-800/50 flex items-center justify-between gap-2">
        
        {/* Analyze Button */}
        <button
          onClick={handleAnalyzeClick}
          disabled={isAnalyzing || !!creator.realtimeMetrics}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
            creator.realtimeMetrics 
              ? 'bg-zinc-800/50 text-zinc-500 cursor-default' 
              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700'
          }`}
        >
          {isAnalyzing ? (
             <>
               <Loader2 className="w-3 h-3 animate-spin" /> Analyzing...
             </>
          ) : creator.realtimeMetrics ? (
             <>
               <Activity className="w-3 h-3" /> Live
             </>
          ) : (
             <>
               <Activity className="w-3 h-3" /> Analyze
             </>
          )}
        </button>

        {/* Visit Button */}
        <a 
          href={youtubeUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white transition-all text-xs font-medium border border-red-900/30 hover:border-red-600"
        >
          <Youtube className="w-3.5 h-3.5" /> Visit
        </a>

        {/* Save Button */}
        <button 
          onClick={() => onSave(creator)}
          className={`p-2 rounded-lg border transition-all ${
            isSaved 
              ? 'bg-primary/20 border-primary/50 text-primary' 
              : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>
    </div>
  );
};