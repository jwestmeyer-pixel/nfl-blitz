
import React, { useState, useEffect, useRef } from 'react';

interface ReactionGameProps {
  onSuccess: (reward: number, score: number) => void;
  disabled: boolean;
}

const ReactionGame: React.FC<ReactionGameProps> = ({ onSuccess, disabled }) => {
  const [state, setState] = useState<'idle' | 'waiting' | 'ready' | 'result' | 'early'>('idle');
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startTimestampRef = useRef<number>(0);

  const startTest = () => {
    setState('waiting');
    const delay = Math.floor(Math.random() * 3000) + 2000; // 2-5 seconds
    timerRef.current = window.setTimeout(() => {
      setState('ready');
      startTimestampRef.current = Date.now();
    }, delay);
  };

  const handleClick = () => {
    if (state === 'idle' || state === 'result' || state === 'early') {
      startTest();
      return;
    }

    if (state === 'waiting') {
      if (timerRef.current) clearTimeout(timerRef.current);
      setState('early');
      return;
    }

    if (state === 'ready') {
      const time = Date.now() - startTimestampRef.current;
      setReactionTime(time);
      setState('result');
      
      // Calculate reward: < 200ms = 50, < 300ms = 30, < 400ms = 10
      let reward = 0;
      if (time < 200) reward = 50;
      else if (time < 300) reward = 30;
      else if (time < 400) reward = 10;
      
      onSuccess(reward, time);
    }
  };

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  return (
    <div 
      onClick={handleClick}
      className={`relative w-full aspect-[4/5] rounded-3xl border border-white/5 overflow-hidden flex flex-col items-center justify-center cursor-pointer transition-colors duration-200 group shadow-2xl ${
        state === 'idle' ? 'bg-slate-900 hover:bg-slate-800' :
        state === 'waiting' ? 'bg-red-900 animate-pulse' :
        state === 'ready' ? 'bg-emerald-600' :
        state === 'early' ? 'bg-amber-900' : 'bg-slate-900'
      }`}
    >
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/grid.png')] opacity-10 pointer-events-none" />
      
      <div className="relative z-10 text-center px-6">
        {state === 'idle' && (
          <>
            <div className="text-6xl mb-6 group-hover:scale-110 transition-transform">⚡</div>
            <h3 className="text-2xl font-sports italic font-black text-white tracking-tighter uppercase mb-2">HIKE_REACTION</h3>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
              TAP AS FAST AS YOU CAN<br/>WHEN THE SCREEN TURNS GREEN
            </p>
            <div className="mt-8 px-6 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl">START TEST</div>
          </>
        )}

        {state === 'waiting' && (
          <>
            <h3 className="text-7xl font-sports italic font-black text-white tracking-tighter uppercase mb-4 animate-bounce">WAIT</h3>
            <p className="text-xs font-black text-white/50 uppercase tracking-[0.4em]">STAY STILL...</p>
          </>
        )}

        {state === 'ready' && (
          <>
            <h3 className="text-8xl font-sports italic font-black text-white tracking-tighter uppercase mb-4">HIKE!</h3>
            <p className="text-xs font-black text-white uppercase tracking-[0.5em] animate-pulse">TAP NOW!</p>
          </>
        )}

        {state === 'early' && (
          <>
             <div className="text-6xl mb-4">🚫</div>
             <h3 className="text-3xl font-sports italic font-black text-white tracking-tighter uppercase mb-2">FALSE START</h3>
             <p className="text-xs font-black text-white/50 uppercase tracking-widest mb-6">TOO EARLY!</p>
             <div className="px-6 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl">TRY AGAIN</div>
          </>
        )}

        {state === 'result' && (
          <>
             <div className="text-sm font-black text-slate-500 uppercase tracking-[0.5em] mb-4">REACTION_TIME</div>
             <h3 className="text-7xl font-sports italic font-black text-white tracking-tighter uppercase mb-6">{reactionTime}ms</h3>
             <div className={`text-xl font-sports italic font-black uppercase mb-8 ${reactionTime && reactionTime < 250 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {reactionTime && reactionTime < 250 ? 'ELITE_SPEED' : 'PRO_SPEED'}
             </div>
             <div className="px-6 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl">TEST AGAIN</div>
          </>
        )}
      </div>

      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-white/10 m-6" />
      <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-white/10 m-6" />
      <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-white/10 m-6" />
      <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-white/10 m-6" />
    </div>
  );
};

export default ReactionGame;
