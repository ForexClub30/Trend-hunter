import React from 'react';
import { SearchFilters as SearchFiltersType } from '../types';
import { Search, Hash, SlidersHorizontal, Zap } from 'lucide-react';

interface Props {
  filters: SearchFiltersType;
  setFilters: React.Dispatch<React.SetStateAction<SearchFiltersType>>;
  onSearch: () => void;
  isLoading: boolean;
}

export const SearchFilters: React.FC<Props> = ({ filters, setFilters, onSearch, isLoading }) => {
  
  const handleChange = (key: keyof SearchFiltersType, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl mb-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Zap className="w-6 h-6 text-primary" />
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">Find Untapped Creators</span>
      </h1>

      <div className="grid gap-6">
        {/* Search Input Row */}
        <div className="flex gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {filters.type === 'keyword' ? <Search className="w-5 h-5 text-zinc-500" /> : <Hash className="w-5 h-5 text-zinc-500" />}
            </div>
            <input
              type="text"
              value={filters.query}
              onChange={(e) => handleChange('query', e.target.value)}
              placeholder={filters.type === 'keyword' ? "Enter Niche (e.g., 'Tech Reviews', 'Minecraft')" : "Enter Hashtag (e.g., 'fitness')"}
              className="w-full bg-zinc-900/80 border border-zinc-700 text-white rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-inner"
            />
            <div className="absolute inset-y-0 right-2 flex items-center">
               <div className="flex bg-zinc-800 rounded-lg p-1 border border-zinc-700">
                  <button 
                    onClick={() => handleChange('type', 'keyword')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${filters.type === 'keyword' ? 'bg-zinc-700 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                  >
                    Keyword
                  </button>
                  <button 
                    onClick={() => handleChange('type', 'hashtag')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${filters.type === 'hashtag' ? 'bg-zinc-700 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                  >
                    Hashtag
                  </button>
               </div>
            </div>
          </div>
          <button
            onClick={onSearch}
            disabled={!filters.query || isLoading}
            className="bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-orange-900/20 transform active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoading ? 'Hunting...' : 'Start Hunt'}
            {!isLoading && <Search className="w-4 h-4" />}
          </button>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400 flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3" /> Min Subscribers
            </label>
            <select
              value={filters.minSubscribers}
              onChange={(e) => handleChange('minSubscribers', Number(e.target.value))}
              className="w-full bg-zinc-900 border border-zinc-700 text-zinc-300 rounded-lg py-2 px-3 text-sm focus:border-primary focus:outline-none"
            >
              <option value={1000}>1k+</option>
              <option value={10000}>10k+</option>
              <option value={50000}>50k+</option>
              <option value={100000}>100k+</option>
              <option value={500000}>500k+</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Min Avg Views</label>
            <select
              value={filters.minAvgViews}
              onChange={(e) => handleChange('minAvgViews', Number(e.target.value))}
              className="w-full bg-zinc-900 border border-zinc-700 text-zinc-300 rounded-lg py-2 px-3 text-sm focus:border-primary focus:outline-none"
            >
              <option value={500}>500+</option>
              <option value={5000}>5k+</option>
              <option value={20000}>20k+</option>
              <option value={100000}>100k+</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Results Count</label>
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2">
               <input 
                  type="range" 
                  min="5" 
                  max="20" 
                  step="1"
                  value={filters.resultCount}
                  onChange={(e) => handleChange('resultCount', Number(e.target.value))}
                  className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-primary"
               />
               <span className="text-xs text-white font-mono w-6">{filters.resultCount}</span>
            </div>
          </div>
           
           <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Content Type</label>
            <select
              value={filters.contentType}
              onChange={(e) => handleChange('contentType', e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 text-zinc-300 rounded-lg py-2 px-3 text-sm focus:border-primary focus:outline-none"
            >
              <option value="All">Any</option>
              <option value="Long-form">Long-form</option>
              <option value="Shorts">Shorts</option>
              <option value="Live">Live Streams</option>
            </select>
          </div>

        </div>
      </div>
    </div>
  );
};