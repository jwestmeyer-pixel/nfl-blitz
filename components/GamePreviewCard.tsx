
import React, { useState, useEffect } from 'react';
import { GamePreview } from '../types';

interface GamePreviewCardProps {
  preview: GamePreview;
}

const GamePreviewCard: React.FC<GamePreviewCardProps> = ({ preview }) => {
  const [timeLeft, setTimeLeft] = useState<{h: number, m: number, s: number} | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const diff = new Date(preview.kickoffTime).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft(null);
        clearInterval(timer);
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ h, m, s });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [preview.kickoffTime]);

  const TeamBox = ({ team, side }: { team: any, side: 'home' | 'away' }) => (
    <div className={`flex flex-col ${side === 'home' ? 'items-end text-right' : 'items-start text-left'} space-y-4 min-w-0 flex-1`}>
      <div className={`flex items-center gap-3 w-full ${side === 'home' ? 'flex-row' : 'flex-row-reverse md:flex-row'}`}>
        {side === 'away' && <div className="text-3xl md:text-4xl lg:text-5xl drop-shadow-lg shrink-0">{team.logo}</div>}
        <div className="min-w-0 flex-1">
          <h4 className="text-sm md:text-base lg:text-lg font-sports italic font-black text-white leading-tight mb-1 truncate">
            {team.name}
          </h4>
          <p className="text-amber-500 font-black text-[9px] tracking-widest">{team.record}</p>
        </div>
        {side === 'home' && <div className="text-3xl md:text-4xl lg:text-5xl drop-shadow-lg shrink-0">{team.logo}</div>}
      </div>
      <div className="space-y-1.5 w-full">
        <div className={`flex items-center gap-2 opacity-60 ${side === 'home' ? 'justify-end' : 'justify-start'}`}>
           <span className="text-[7px] font-black uppercase tracking-widest">OFFENSE</span>
           <span className="text-[10px] font-sports italic text-white">{team.offenseRank}</span>
        </div>
        <div className={`flex items-center gap-2 opacity-60 ${side === 'home' ? 'justify-end' : 'justify-start'}`}>
           <span className="text-[7px] font-black uppercase tracking-widest">DEFENSE</span>
           <span className="text-[10px] font-sports italic text-white">{team.defenseRank}</span>
        </div>
        <div className="pt-2">
           <div className="text-[7px] font-black text-slate-500 uppercase tracking-widest mb-1">KEY_PLAYER</div>
           <div className="text-[10px] font-black text-white uppercase italic truncate max-w-full">{team.keyPlayer}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-900 border border-white/5 rounded-[2.5rem] md:rounded-[3.5rem] p-6 md:p-8 shadow-2xl relative overflow-hidden group w-full">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.1),transparent_70%)] pointer-events-none" />
      
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 md:gap-8 lg:gap-16">
        <TeamBox team={preview.awayTeam} side="away" />
        
        <div className="flex flex-col items-center text-center px-2 shrink-0 min-w-[140px]">
          <div className="text-[8px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 whitespace-nowrap">COUNTDOWN_TO_KICKOFF</div>
          {timeLeft ? (
            <div className="flex gap-3 md:gap-4">
              {[
                { label: 'HRS', val: timeLeft.h },
                { label: 'MIN', val: timeLeft.m },
                { label: 'SEC', val: timeLeft.s },
              ].map(unit => (
                <div key={unit.label} className="flex flex-col items-center">
                  <div className="text-xl md:text-2xl lg:text-3xl font-sports italic font-black text-white leading-none">{String(unit.val).padStart(2, '0')}</div>
                  <div className="text-[7px] font-black text-slate-600 mt-1.5">{unit.label}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-emerald-500 font-sports italic font-black text-xl md:text-2xl animate-pulse">GAME_TIME!</div>
          )}
          <div className="mt-6 space-y-2">
             <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-xl text-[8px] font-black text-slate-400 uppercase tracking-widest max-w-[150px] truncate">
                {preview.venue.toUpperCase()}
             </div>
             <div className="text-[9px] font-black text-amber-500 uppercase tracking-[0.3em]">
                {preview.broadcast.toUpperCase()}
             </div>
          </div>
        </div>

        <TeamBox team={preview.homeTeam} side="home" />
      </div>

      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
    </div>
  );
};

export default GamePreviewCard;
