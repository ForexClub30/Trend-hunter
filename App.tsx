import React, { useState, useEffect } from 'react';
import { SearchFilters as SearchFiltersComponent } from './components/SearchFilters';
import { CreatorCard } from './components/CreatorCard';
import { ScanningOverlay } from './components/ScanningOverlay';
import { AnalyticsView } from './components/AnalyticsView';
import { Creator, SearchFilters, TikTokStatus } from './types';
import { scanForCreators, analyzeCreator } from './services/geminiService';
import { Layers, Bookmark, BarChart3, Download, RefreshCw, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'results' | 'saved' | 'analytics'>('results');
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<Creator[]>([]);
  const [savedCreators, setSavedCreators] = useState<Creator[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    type: 'keyword',
    minSubscribers: 10000,
    minAvgViews: 5000,
    resultCount: 8,
    visualStyle: 'Any',
    contentType: 'All',
  });

  const handleSearch = async () => {
    if (!filters.query) return;
    setIsScanning(true);
    setError(null);
    setResults([]); // Clear previous results immediately or keep them? Let's clear to show fresh scan.

    try {
      // Simulate scanning time (the Overlay handles visual pacing, but the API might be fast)
      // We wait at least 7 seconds to let the "Scanning" UI finish its drama.
      const scanPromise = scanForCreators(filters);
      const delayPromise = new Promise(resolve => setTimeout(resolve, 7500));
      
      const [fetchedCreators] = await Promise.all([scanPromise, delayPromise]);
      setResults(fetchedCreators);
      setActiveTab('results');
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsScanning(false);
    }
  };

  const toggleSaveCreator = (creator: Creator) => {
    setSavedCreators(prev => {
      if (prev.find(c => c.id === creator.id)) {
        return prev.filter(c => c.id !== creator.id);
      }
      return [...prev, creator];
    });
  };

  const handleAnalyze = async (creator: Creator) => {
     try {
       const metrics = await analyzeCreator(creator);
       const updatedCreator = { ...creator, realtimeMetrics: metrics };
       
       // Update in results
       setResults(prev => prev.map(c => c.id === creator.id ? updatedCreator : c));
       
       // Update in saved if exists
       setSavedCreators(prev => prev.map(c => c.id === creator.id ? updatedCreator : c));
       
     } catch (err) {
       console.error("Analysis failed", err);
       // Optional: Show a toast error
     }
  };

  const exportToCSV = () => {
    const dataToExport = activeTab === 'saved' ? savedCreators : results;
    if (dataToExport.length === 0) return;

    const headers = ["Name", "Handle", "Subscribers", "Avg Views", "TikTok Status", "Opportunity Score", "Niche", "Live Velocity", "Sentiment"];
    const rows = dataToExport.map(c => [
      c.name, 
      c.handle, 
      c.subscriberCount, 
      c.averageViews, 
      c.tikTokStatus, 
      c.opportunityScore, 
      c.niche,
      c.realtimeMetrics?.viewVelocity || "N/A",
      c.realtimeMetrics?.sentiment || "N/A"
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `trendhunter_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-20 relative selection:bg-primary/30">
      
      {/* Background Gradients */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px]"></div>
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 backdrop-blur-xl border-b border-zinc-800 bg-zinc-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-gradient-to-br from-primary to-yellow-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-orange-500/20">T</div>
              <span className="font-bold text-xl tracking-tight">TrendHunter<span className="text-primary">.ai</span></span>
            </div>
            
            <div className="hidden md:flex items-center gap-6">
               <button 
                  onClick={() => setActiveTab('results')}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === 'results' ? 'text-primary' : 'text-zinc-400 hover:text-white'}`}
                >
                  <Layers className="w-4 h-4" /> Results
               </button>
               <button 
                  onClick={() => setActiveTab('saved')}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === 'saved' ? 'text-primary' : 'text-zinc-400 hover:text-white'}`}
                >
                  <Bookmark className="w-4 h-4" /> Saved ({savedCreators.length})
               </button>
               <button 
                  onClick={() => setActiveTab('analytics')}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === 'analytics' ? 'text-primary' : 'text-zinc-400 hover:text-white'}`}
                >
                  <BarChart3 className="w-4 h-4" /> Analytics
               </button>
            </div>

            <button className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all">
               <div className="w-8 h-8 rounded-full bg-zinc-800 overflow-hidden">
                 <img src="https://picsum.photos/seed/user/100/100" alt="User" />
               </div>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {isScanning && <ScanningOverlay onCancel={() => setIsScanning(false)} query={filters.query} />}

        {/* Search Section (Only show on Results tab or if no results yet) */}
        {(activeTab === 'results') && (
           <SearchFiltersComponent 
              filters={filters} 
              setFilters={setFilters} 
              onSearch={handleSearch} 
              isLoading={isScanning} 
           />
        )}

        {/* Action Bar */}
        <div className="flex justify-between items-center mb-6">
           <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              {activeTab === 'results' && `Hunt Results (${results.length})`}
              {activeTab === 'saved' && `Saved Collection (${savedCreators.length})`}
              {activeTab === 'analytics' && `Opportunity Analytics`}
           </h2>
           
           {(activeTab === 'results' || activeTab === 'saved') && (results.length > 0 || savedCreators.length > 0) && (
              <div className="flex gap-2">
                <button 
                  onClick={exportToCSV}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white text-xs font-medium hover:border-zinc-500 transition-all"
                >
                  <Download className="w-3 h-3" /> Export CSV
                </button>
              </div>
           )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 flex items-center gap-3">
             <AlertCircle className="w-5 h-5" />
             {error}
          </div>
        )}

        {/* Content Area */}
        {activeTab === 'analytics' ? (
           <AnalyticsView results={results.length > 0 ? results : savedCreators} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
             {activeTab === 'results' && results.map(creator => (
                <CreatorCard 
                  key={creator.id} 
                  creator={creator} 
                  onSave={toggleSaveCreator}
                  onAnalyze={handleAnalyze}
                  isSaved={savedCreators.some(c => c.id === creator.id)}
                />
             ))}

             {activeTab === 'saved' && savedCreators.map(creator => (
                <CreatorCard 
                  key={creator.id} 
                  creator={creator} 
                  onSave={toggleSaveCreator}
                  onAnalyze={handleAnalyze}
                  isSaved={true}
                />
             ))}
             
             {/* Empty States */}
             {activeTab === 'results' && results.length === 0 && !isScanning && !error && (
               <div className="col-span-full text-center py-20 text-zinc-500">
                  <RefreshCw className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Ready to hunt. Enter a niche above to scan for creators.</p>
               </div>
             )}

             {activeTab === 'saved' && savedCreators.length === 0 && (
               <div className="col-span-full text-center py-20 text-zinc-500">
                  <Bookmark className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No creators saved yet. Start hunting!</p>
               </div>
             )}
          </div>
        )}

      </main>
    </div>
  );
};

export default App;