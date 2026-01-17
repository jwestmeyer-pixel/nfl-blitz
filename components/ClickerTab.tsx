
import React, { useState } from 'react';

interface ClickerTabProps {
  onEarn: (amount: number) => void;
}

const ClickerTab: React.FC<ClickerTabProps> = ({ onEarn }) => {
  const [isClicking, setIsClicking] = useState(false);
  const [floatingPoints, setFloatingPoints] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleClick = (e: React.MouseEvent) => {
    setIsClicking(true);
    onEarn(2);
    
    // Add floating point
    const id = Date.now();
    const x = e.clientX + (Math.random() * 40 - 20);
    const y = e.clientY - 20;
    setFloatingPoints(prev => [...prev, { id, x, y }]);
    
    setTimeout(() => setIsClicking(false), 100);
    setTimeout(() => {
      setFloatingPoints(prev => prev.filter(p => p.id !== id));
    }, 1000);
  };

  return (
    <div className="flex flex-col items-center justify-center p-10 py-20 bg-slate-900 border border-white/5 rounded-[3.5rem] relative overflow-hidden shadow-2xl">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(30,58,138,0.2),transparent_70%)]" />
      
      <div className="relative z-10 text-center mb-16">
        <h2 className="text-5xl font-sports italic font-black text-white tracking-tighter mb-4">CLICK_FOR_CASH</h2>
        <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px]">UNLIMITED EARNINGS ● NO_LIMIT_COINS</p>
      </div>

      <div className="relative z-10">
        <button
          onClick={handleClick}
          className={`relative transition-transform duration-75 ${isClicking ? 'scale-90' : 'scale-100'}`}
        >
           <div className="w-64 h-40 bg-[#5c2a1a] rounded-[50%] border-4 border-[#3d1a10] shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative flex items-center justify-center overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/leather.png')] opacity-40" />
             {/* Stitches */}
             <div className="w-24 h-1.5 bg-white/60 rounded-full relative z-10">
                <div className="absolute inset-0 flex justify-between px-1">
                   {[...Array(6)].map((_, i) => (
                      <div key={i} className="w-1 h-4 bg-white/60 -mt-1 rounded-full" />
                   ))}
                </div>
             </div>
             {/* Gloss */}
             <div className="absolute top-2 left-1/2 -translate-x-1/2 w-48 h-6 bg-white/10 blur-xl rounded-full" />
           </div>
        </button>

        {floatingPoints.map(p => (
          <div 
            key={p.id}
            className="fixed pointer-events-none font-sports italic font-black text-amber-500 text-2xl animate-out fade-out slide-out-to-top-20 duration-1000 z-[1000]"
            style={{ left: p.x, top: p.y }}
          >
            +2
          </div>
        ))}
      </div>

      <div className="mt-16 text-slate-500 text-[10px] font-black uppercase tracking-[0.5em] animate-pulse">
        TAP_THE_BALL_TO_MINT_COINS
      </div>
    </div>
  );
};

export default ClickerTab;
