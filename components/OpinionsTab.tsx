
import React, { useState } from 'react';
import { Poll } from '../types';
import { DAILY_OPINION_LIMIT, OPINION_REWARD } from '../constants';

interface OpinionsTabProps {
  polls: Poll[];
  dailyOpinionsCount: number;
  onAnswer: (pollId: string, reward: number) => void;
}

const OpinionsTab: React.FC<OpinionsTabProps> = ({ polls, dailyOpinionsCount, onAnswer }) => {
  const [answeredIds, setAnsweredIds] = useState<Set<string>>(new Set());

  const handleSelect = (pollId: string) => {
    if (dailyOpinionsCount >= DAILY_OPINION_LIMIT || answeredIds.has(pollId)) return;
    setAnsweredIds(prev => new Set(prev).add(pollId));
    onAnswer(pollId, OPINION_REWARD);
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-5xl font-sports italic font-black text-white tracking-tighter uppercase">GRIDIRON_OPINIONS</h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] mt-1">Shape the league discourse ● Earn Daily Rewards</p>
        </div>
        <div className="bg-slate-900 border border-white/10 px-8 py-4 rounded-[2rem] shadow-xl text-right">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">DAILY_ALLOWANCE</div>
          <div className="text-2xl font-sports italic text-amber-500">
            {dailyOpinionsCount} / {DAILY_OPINION_LIMIT} <span className="text-xs uppercase ml-1">VOTES CAST</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
        {polls.map((poll, index) => {
          const isAnswered = answeredIds.has(poll.id);
          const isLocked = dailyOpinionsCount >= DAILY_OPINION_LIMIT && !isAnswered;

          return (
            <div 
              key={poll.id}
              className={`p-10 rounded-[3rem] border-2 transition-all relative overflow-hidden ${
                isAnswered 
                  ? 'bg-blue-600/10 border-blue-500/30' 
                  : isLocked 
                  ? 'bg-slate-900/50 border-white/5 opacity-50 grayscale'
                  : 'bg-slate-900 border-white/5 hover:border-amber-500/50 shadow-2xl'
              }`}
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                 <div className="text-9xl font-sports italic">#{index + 1}</div>
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center font-sports text-xl text-white italic">Q</div>
                   <h3 className="text-2xl font-bold text-white italic">"{poll.question}"</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {poll.options.map((opt, i) => (
                    <button
                      key={i}
                      disabled={isAnswered || isLocked}
                      onClick={() => handleSelect(poll.id)}
                      className={`w-full p-6 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border ${
                        isAnswered 
                          ? 'bg-white/5 border-white/10 text-slate-500 cursor-default' 
                          : 'bg-slate-950 border-white/5 text-white hover:bg-white hover:text-black hover:scale-[1.02]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                
                <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${isAnswered ? 'bg-emerald-500' : 'bg-slate-700'}`} />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        {isAnswered ? 'VOTE_RECORDED' : isLocked ? 'DAILY_LIMIT_REACHED' : 'AWAITING_RESPONSE'}
                      </span>
                   </div>
                   {!isAnswered && !isLocked && (
                     <div className="text-amber-500 font-sports italic text-lg">+ {OPINION_REWARD} 🪙</div>
                   )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OpinionsTab;
