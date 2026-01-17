
import React, { useState, useEffect } from 'react';

interface RouteRunnerProps {
  onSuccess: (reward: number) => void;
}

const RouteRunner: React.FC<RouteRunnerProps> = ({ onSuccess }) => {
  const [gameState, setGameState] = useState<'idle' | 'showing' | 'playing' | 'result'>('idle');
  const [route, setRoute] = useState<{x: number, y: number}[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const startRoute = () => {
    // Harder: More points (8 total)
    const points = [
      { x: 50, y: 95 }, // Start
      { x: Math.random() * 40 + 10, y: 80 },
      { x: Math.random() * 40 + 50, y: 70 },
      { x: Math.random() * 40 + 10, y: 55 },
      { x: Math.random() * 40 + 50, y: 40 },
      { x: Math.random() * 40 + 10, y: 25 },
      { x: Math.random() * 60 + 20, y: 15 },
      { x: 50, y: 5 }, // End
    ];
    setRoute(points);
    setGameState('playing');
    setCurrentIndex(1);
  };

  const handlePointClick = (idx: number) => {
    if (gameState !== 'playing' || idx !== currentIndex) return;
    
    if (idx === route.length - 1) {
      setGameState('result');
      onSuccess(60); // Higher reward for harder difficulty
      setTimeout(() => setGameState('idle'), 2000);
    } else {
      setCurrentIndex(idx + 1);
    }
  };

  return (
    <div className="bg-slate-900 border border-white/5 rounded-3xl aspect-[4/5] relative overflow-hidden flex flex-col items-center justify-center p-6 shadow-2xl group">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/grid.png')] opacity-10 pointer-events-none" />
      
      {gameState === 'idle' && (
        <div className="relative z-10 text-center space-y-6">
          <div className="text-6xl group-hover:scale-110 transition-transform">🏃</div>
          <h3 className="text-2xl font-sports italic font-black text-white tracking-tighter uppercase">ELITE_ROUTE</h3>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
            COMPLEX PATTERNS<br/>FOLLOW ALL 8 MARKS
          </p>
          <button onClick={startRoute} className="px-8 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-blue-500 transition-colors">START ROUTE</button>
        </div>
      )}

      {gameState === 'playing' && (
        <div className="absolute inset-0 p-4">
           <svg className="w-full h-full">
             <polyline
               points={route.map(p => `${p.x}%,${p.y}%`).join(' ')}
               fill="none"
               stroke="white"
               strokeWidth="2"
               strokeDasharray="4,4"
               opacity="0.2"
             />
             {route.map((p, i) => (
               <g key={i} onClick={() => handlePointClick(i)} className="cursor-pointer">
                 <circle
                   cx={`${p.x}%`}
                   cy={`${p.y}%`}
                   r={i === currentIndex ? "14" : i < currentIndex ? "6" : "8"}
                   fill={i < currentIndex ? "#10b981" : i === currentIndex ? "#3b82f6" : "rgba(255,255,255,0.05)"}
                   className={`transition-all ${i === currentIndex ? 'animate-pulse' : ''}`}
                 />
                 {i === currentIndex && (
                   <text x={`${p.x}%`} y={`${p.y}%`} dy=".3em" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">{i}</text>
                 )}
               </g>
             ))}
           </svg>
        </div>
      )}

      {gameState === 'result' && (
        <div className="relative z-10 text-center animate-in zoom-in">
          <h3 className="text-4xl font-sports italic font-black text-blue-400 tracking-tighter uppercase">PRO_LEVEL_ROUTE!</h3>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-4">+60 COINS</p>
        </div>
      )}
    </div>
  );
};

export default RouteRunner;
