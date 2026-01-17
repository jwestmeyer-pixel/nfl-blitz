
import React, { useState, useEffect, useCallback } from 'react';

interface TackleDrillProps {
  onSuccess: (reward: number) => void;
}

interface Tackler {
  id: number;
  x: number;
  y: number;
  speed: number;
}

const TackleDrill: React.FC<TackleDrillProps> = ({ onSuccess }) => {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'result'>('idle');
  const [tacklers, setTacklers] = useState<Tackler[]>([]);
  const [score, setScore] = useState(0);

  const spawnTackler = useCallback(() => {
    const id = Date.now() + Math.random();
    setTacklers(prev => [...prev, {
      id,
      x: Math.random() * 80 + 10,
      y: -10,
      speed: Math.random() * 0.8 + 0.8 // Easier: Slower speed
    }]);
  }, []);

  useEffect(() => {
    let interval: number;
    if (gameState === 'playing') {
      interval = window.setInterval(spawnTackler, 1000); // Easier: Slower spawn
      return () => clearInterval(interval);
    }
  }, [gameState, spawnTackler]);

  useEffect(() => {
    let anim: number;
    if (gameState === 'playing') {
      const update = () => {
        setTacklers(prev => prev.map(t => ({ ...t, y: t.y + t.speed })).filter(t => t.y < 110));
        anim = requestAnimationFrame(update);
      };
      anim = requestAnimationFrame(update);
      return () => cancelAnimationFrame(anim);
    }
  }, [gameState]);

  const handleTackle = (id: number) => {
    setTacklers(prev => prev.filter(t => t.id !== id));
    setScore(s => {
      const next = s + 1;
      if (next >= 15) {
        setGameState('result');
        onSuccess(50);
        setTimeout(() => setGameState('idle'), 2500);
      }
      return next;
    });
  };

  return (
    <div className="bg-slate-900 border border-white/5 rounded-3xl aspect-[4/5] relative overflow-hidden flex flex-col items-center justify-center p-6 shadow-2xl group">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/grid.png')] opacity-5 pointer-events-none" />
      
      {gameState === 'idle' && (
        <div className="relative z-10 text-center space-y-6">
          <div className="text-6xl group-hover:scale-110 transition-transform">🛑</div>
          <h3 className="text-2xl font-sports italic font-black text-white tracking-tighter uppercase">TACKLE_DRILL</h3>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
            STOP THE BALL CARRIERS<br/>TAP TO TACKLE
          </p>
          <button onClick={() => { setGameState('playing'); setScore(0); }} className="px-8 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-red-500 transition-all">START DRILL</button>
        </div>
      )}

      {gameState === 'playing' && (
        <>
          <div className="absolute top-6 left-6 font-sports text-white/40 italic text-xl">TACKLES: {score}/15</div>
          {tacklers.map(t => (
            <button
              key={t.id}
              onClick={() => handleTackle(t.id)}
              className="absolute w-16 h-16 -translate-x-1/2 rounded-full bg-red-600 border-2 border-white/20 shadow-lg flex items-center justify-center text-2xl transition-transform hover:scale-110"
              style={{ left: `${t.x}%`, top: `${t.y}%` }}
            >
              🏈
            </button>
          ))}
          <div className="absolute bottom-0 w-full h-2 bg-red-500 animate-pulse" />
        </>
      )}

      {gameState === 'result' && (
        <div className="relative z-10 text-center animate-in zoom-in">
           <h3 className="text-4xl font-sports italic font-black text-red-500 tracking-tighter uppercase">WALL_OF_IRON!</h3>
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-4">+50 COINS</p>
        </div>
      )}
    </div>
  );
};

export default TackleDrill;
