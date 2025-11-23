import React from 'react';
import { Creator, TikTokStatus } from '../types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface Props {
  results: Creator[];
}

export const AnalyticsView: React.FC<Props> = ({ results }) => {
  if (results.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-zinc-500 flex-col gap-2">
        <BarChart className="w-8 h-8 opacity-20" />
        <p>Run a search to see analytics</p>
      </div>
    );
  }

  // Calculate Distribution
  const statusData = [
    { name: 'Missing', value: results.filter(c => c.tikTokStatus === TikTokStatus.MISSING).length, color: '#ef4444' },
    { name: 'Low', value: results.filter(c => c.tikTokStatus === TikTokStatus.LOW_PRESENCE).length, color: '#eab308' },
    { name: 'Active', value: results.filter(c => c.tikTokStatus === TikTokStatus.ACTIVE).length, color: '#22c55e' },
  ].filter(d => d.value > 0);

  // Top 5 Opportunities
  const topOpportunities = [...results]
    .sort((a, b) => b.opportunityScore - a.opportunityScore)
    .slice(0, 5)
    .map(c => ({
      name: c.name.length > 10 ? c.name.substring(0, 10) + '...' : c.name,
      score: c.opportunityScore,
    }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Distribution Chart */}
      <div className="glass-panel p-6 rounded-xl border border-zinc-800">
        <h3 className="text-lg font-bold text-white mb-4">TikTok Presence Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0)" />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2">
           {statusData.map(d => (
             <div key={d.name} className="flex items-center gap-1 text-xs text-zinc-400">
               <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></div>
               {d.name} ({d.value})
             </div>
           ))}
        </div>
      </div>

      {/* Opportunity Chart */}
      <div className="glass-panel p-6 rounded-xl border border-zinc-800">
        <h3 className="text-lg font-bold text-white mb-4">Top Opportunity Scores</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topOpportunities} layout="vertical" margin={{ left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#27272a" />
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis dataKey="name" type="category" width={80} tick={{fill: '#a1a1aa', fontSize: 12}} />
              <Tooltip 
                cursor={{fill: 'rgba(255,255,255,0.05)'}}
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
              />
              <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                {topOpportunities.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.score > 75 ? '#ef4444' : '#eab308'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Stat */}
      <div className="glass-panel p-6 rounded-xl border border-zinc-800 col-span-1 md:col-span-2 flex justify-between items-center">
          <div>
            <p className="text-zinc-400 text-sm">Total Potential Reach</p>
            <p className="text-2xl font-bold text-white">
              {(results.reduce((acc, curr) => acc + curr.subscriberCount, 0) / 1000000).toFixed(1)}M
            </p>
          </div>
          <div>
            <p className="text-zinc-400 text-sm">Avg Opportunity</p>
            <p className="text-2xl font-bold text-primary">
              {Math.round(results.reduce((acc, curr) => acc + curr.opportunityScore, 0) / results.length) || 0}/100
            </p>
          </div>
          <div>
             <p className="text-zinc-400 text-sm">Missed Conversions</p>
             <p className="text-2xl font-bold text-red-500">
                ~{results.filter(r => r.tikTokStatus === TikTokStatus.MISSING).length} Channels
             </p>
          </div>
      </div>
    </div>
  );
};