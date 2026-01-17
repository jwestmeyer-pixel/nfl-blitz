
import React, { useState, useCallback } from 'react';

interface QBReactionsProps {
  onSuccess: (reward: number) => void;
  disabled: boolean;
}

interface Target {
  id: number;
  x: number;
  y: number;
}

const QBReactions: React.FC<QBReactionsProps> = ({ onSuccess, disabled }) => {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'result'>('idle');
  const [targets, setTargets] = useState<Target[]>([]);
  const [hitCount, setHitCount] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [finalTime, setFinalTime] = useState(0);

  const spawnTarget = useCallback(() => {
    const id = Date.now();
    const x = Math.random() * 80 + 10; // 10% to 90%
    const y = Math.random() * 80 + 10;
    setTargets([{ id, x, y }]);
  }, []);

  const startGame = () => {
    if (disabled) return;
    setGameState('playing');
    setHitCount(0);
    setStartTime(Date.now());
    spawnTarget();
  };

  const handleTargetClick = (id: number) => {
    if (gameState !== 'playing') return;
    
    const newHitCount = hitCount + 1;
    setHitCount(newHitCount);
    
    if (newHitCount >= 10) {
      const duration = Date.now() - startTime;
      setFinalTime(duration);
      setGameState('result');
      
      // Points based on speed
      let reward = 10;
      if (duration < 5000) reward = 60;
      else if (duration < 7000) reward = 40;
      else if (duration < 9000) reward = 25;
      
      onSuccess(reward);
    } else {
      spawnTarget();
    }
  };

  return (
    <div className="bg-slate-900 border border-white/5 rounded-3xl aspect-[4/5] relative overflow-hidden flex flex-col items-center justify-center p-6 shadow-2xl group">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(30,58,138,0.1),transparent_70%)]" />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/grid.png')] opacity-10 pointer-events-none" />

      {gameState === 'idle' && (
        <div className="relative z-10 text-center space-y-6">
          <div className="text-6xl group-hover:scale-110 transition-transform">🎯</div>
          <h3 className="text-2xl font-sports italic font-black text-white tracking-tighter uppercase">QB_POCKET_TARGETS</h3>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
            CLICK 10 TARGETS<br/>AS FAST AS POSSIBLE
          </p>
          <button 
            onClick={startGame}
            className="px-8 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-amber-500 transition-colors"
          >
            START TRAINING
          </button>
        </div>
      )}

      {gameState === 'playing' && (
        <>
          <div className="absolute top-6 left-6 font-sports text-white/40 italic text-xl">TARGETS: {hitCount}/10</div>
          {targets.map(t => (
            <button
              key={t.id}
              onClick={() => handleTargetClick(t.id)}
              className="absolute w-16 h-16 sm:w-20 sm:h-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-500 bg-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.5)] animate-in zoom-in duration-200 flex items-center justify-center"
              style={{ left: `${t.x}%`, top: `${t.y}%` }}
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-white/30 rounded-full flex items-center justify-center">
                 <div className="w-4 h-4 bg-white rounded-full" />
              </div>
            </button>
          ))}
        </>
      )}

      {gameState === 'result' && (
        <div className="relative z-10 text-center space-y-6 animate-in zoom-in">
          <div className="text-xs font-black text-slate-500 uppercase tracking-[0.4em] mb-4">TRAINING_COMPLETE</div>
          <h3 className="text-7xl font-sports italic font-black text-white tracking-tighter uppercase">{(finalTime/1000).toFixed(2)}s</h3>
          <div className="text-xl font-sports italic font-black text-amber-500 uppercase">
            {finalTime < 5000 ? 'HALL_OF_FAME_QB' : finalTime < 7000 ? 'ELITE_STARTER' : 'ROOKIE'}
          </div>
          <button 
            onClick={() => setGameState('idle')}
            className="px-8 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-amber-400 transition-colors"
          >
            RETRY DRILL
          </button>
        </div>
      )}
    </div>
  );
};

export default QBReactions;
