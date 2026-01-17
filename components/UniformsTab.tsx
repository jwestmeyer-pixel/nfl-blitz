
import React, { useState } from 'react';
import { UniformSet } from '../types';
import { DAILY_UNIFORM_LIMIT, UNIFORM_REWARD } from '../constants';

interface UniformsTabProps {
  uniforms: UniformSet[];
  dailyUniformsCount: number;
  onRank: (setId: string, reward: number) => void;
}

const UniformsTab: React.FC<UniformsTabProps> = ({ uniforms, dailyUniformsCount, onRank }) => {
  const [rankedIds, setRankedIds] = useState<Set<string>>(new Set());

  const handleRank = (setId: string) => {
    if (dailyUniformsCount >= DAILY_UNIFORM_LIMIT || rankedIds.has(setId)) return;
    setRankedIds(prev => new Set(prev).add(setId));
    onRank(setId, UNIFORM_REWARD);
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-5xl font-sports italic font-black text-white tracking-tighter uppercase">STYLE_MATCHUPS</h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] mt-1">Rank the drip ● Earn Daily Rewards</p>
        </div>
        <div className="bg-slate-900 border border-white/10 px-8 py-4 rounded-[2rem] shadow-xl text-right">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">DRIP_CHECK</div>
          <div className="text-2xl font-sports italic text-amber-500">
            {dailyUniformsCount} / {DAILY_UNIFORM_LIMIT} <span className="text-xs uppercase ml-1">RANKINGS CAST</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12">
        {uniforms.map((set, index) => {
          const isRanked = rankedIds.has(set.id);
          const isLocked = dailyUniformsCount >= DAILY_UNIFORM_LIMIT && !isRanked;

          return (
            <div 
              key={set.id}
              className={`p-1 flex flex-col rounded-[3.5rem] border-2 transition-all relative overflow-hidden ${
                isRanked 
                  ? 'bg-blue-600/5 border-blue-500/20' 
                  : isLocked 
                  ? 'bg-slate-900/50 border-white/5 opacity-40 grayscale'
                  : 'bg-slate-900 border-white/5 hover:border-amber-500/30 shadow-2xl'
              }`}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-1 p-1">
                {/* Team A Card */}
                <button
                  disabled={isRanked || isLocked}
                  onClick={() => handleRank(set.id)}
                  className={`group relative overflow-hidden rounded-[3rem] p-12 text-left transition-all aspect-square sm:aspect-video md:aspect-auto ${
                    isRanked ? 'cursor-default' : 'hover:scale-[0.98]'
                  }`}
                  style={{ backgroundColor: set.teamA.colors[0] }}
                >
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative z-10 flex flex-col h-full">
                     <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.4em] mb-4">STYLE_A</span>
                     <h3 className="text-4xl font-sports italic font-black text-white tracking-tighter uppercase leading-tight">
                        {set.teamA.name}
                     </h3>
                     <p className="mt-4 text-white/80 font-bold text-xs uppercase tracking-widest max-w-[80%] leading-relaxed">
                        {set.teamA.description}
                     </p>
                     <div className="mt-auto flex gap-2">
                        {set.teamA.colors.map((c, i) => (
                          <div key={i} className="w-8 h-8 rounded-full border-2 border-white/20" style={{ backgroundColor: c }} />
                        ))}
                     </div>
                  </div>
                  <div className="absolute -bottom-10 -right-10 text-[10rem] font-sports italic font-black text-white/10 select-none">A</div>
                </button>

                {/* Team B Card */}
                <button
                  disabled={isRanked || isLocked}
                  onClick={() => handleRank(set.id)}
                  className={`group relative overflow-hidden rounded-[3rem] p-12 text-left transition-all aspect-square sm:aspect-video md:aspect-auto ${
                    isRanked ? 'cursor-default' : 'hover:scale-[0.98]'
                  }`}
                  style={{ backgroundColor: set.teamB.colors[0] }}
                >
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative z-10 flex flex-col h-full">
                     <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.4em] mb-4">STYLE_B</span>
                     <h3 className="text-4xl font-sports italic font-black text-white tracking-tighter uppercase leading-tight">
                        {set.teamB.name}
                     </h3>
                     <p className="mt-4 text-white/80 font-bold text-xs uppercase tracking-widest max-w-[80%] leading-relaxed">
                        {set.teamB.description}
                     </p>
                     <div className="mt-auto flex gap-2">
                        {set.teamB.colors.map((c, i) => (
                          <div key={i} className="w-8 h-8 rounded-full border-2 border-white/20" style={{ backgroundColor: c }} />
                        ))}
                     </div>
                  </div>
                  <div className="absolute -bottom-10 -right-10 text-[10rem] font-sports italic font-black text-white/10 select-none">B</div>
                </button>
              </div>

              <div className="p-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className={`w-3 h-3 rounded-full ${isRanked ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-slate-700'}`} />
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                     {isRanked ? 'JUDGEMENT_SYNCED' : isLocked ? 'DAILY_QUOTA_FILLED' : 'CHOOSE_THE_SUPERIOR_LOOK'}
                   </span>
                </div>
                {!isRanked && !isLocked && (
                  <div className="bg-white text-black px-4 py-1.5 rounded-full font-sports italic font-black text-sm">
                    + {UNIFORM_REWARD} 🪙
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UniformsTab;
