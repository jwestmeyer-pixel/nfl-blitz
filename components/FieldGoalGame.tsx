
import React, { useState, useEffect, useRef } from 'react';

interface FieldGoalGameProps {
  onSuccess: (reward: number) => void;
  buffActive?: boolean;
}

const FieldGoalGame: React.FC<FieldGoalGameProps> = ({ onSuccess, buffActive }) => {
  const [gameState, setGameState] = useState<'idle' | 'aiming' | 'power' | 'kicking' | 'result'>('idle');
  const [angle, setAngle] = useState(0); 
  const [power, setPower] = useState(0); 
  const [wind, setWind] = useState(0); 
  const [isRaining, setIsRaining] = useState(false);
  const [result, setResult] = useState<'good' | 'miss' | null>(null);
  const [ballState, setBallState] = useState({ x: 0, y: 0, scale: 0.5, rotate: 0, opacity: 1, z: 0 });
  
  const angleDir = useRef(1);
  const powerDir = useRef(1);

  useEffect(() => {
    if (gameState === 'idle') {
      setWind(Math.floor(Math.random() * 21) - 10);
      setIsRaining(Math.random() > 0.7);
    }
  }, [gameState]);

  useEffect(() => {
    let interval: number;
    if (gameState === 'aiming') {
      // Buff slows down aiming speed
      const speed = buffActive ? 1.5 : 2.5;
      interval = window.setInterval(() => {
        setAngle(prev => {
          if (prev >= 40) angleDir.current = -1;
          if (prev <= -40) angleDir.current = 1;
          return prev + (angleDir.current * speed);
        });
      }, 20);
    } else if (gameState === 'power') {
      interval = window.setInterval(() => {
        setPower(prev => {
          if (prev >= 100) powerDir.current = -1;
          if (prev <= 0) powerDir.current = 1;
          return prev + (powerDir.current * 7);
        });
      }, 20);
    }
    return () => clearInterval(interval);
  }, [gameState, buffActive]);

  const handleAction = () => {
    if (gameState === 'idle') { setGameState('aiming'); return; }
    if (gameState === 'kicking' || gameState === 'result') return;

    if (gameState === 'aiming') {
      setGameState('power');
    } else if (gameState === 'power') {
      setGameState('kicking');
      
      const effectiveWind = buffActive ? wind * 0.8 : wind * 1.8;
      const finalAngle = angle + effectiveWind + (isRaining ? (Math.random() * 10 - 5) : 0);
      const isGood = Math.abs(finalAngle) < 16 && power > 45;
      
      const targetY = -500;
      const targetX = finalAngle * 7;
      
      setTimeout(() => {
        setBallState(prev => ({ ...prev, rotate: 360, y: -20 }));
        setTimeout(() => {
          setBallState({ x: targetX, y: targetY, scale: 0.05, rotate: 2160, opacity: 1, z: 200 });
          setTimeout(() => {
            setResult(isGood ? 'good' : 'miss');
            setGameState('result');
            if (isGood) onSuccess(25);
            setTimeout(() => reset(), 3000);
          }, 900);
        }, 100);
      }, 300);
    }
  };

  const reset = () => {
    setGameState('idle');
    setAngle(0);
    setPower(0);
    setResult(null);
    setBallState({ x: 0, y: 0, scale: 0.5, rotate: 0, opacity: 1, z: 0 });
  };

  return (
    <div className="bg-slate-900 border border-white/5 rounded-3xl text-center relative overflow-hidden aspect-[4/5] flex flex-col group shadow-2xl">
      {isRaining && (
        <div className="absolute inset-0 z-50 pointer-events-none opacity-40">
           <div className="rain-container">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="drop" style={{ left: `${Math.random() * 100}%`, animationDelay: `${Math.random()}s`, animationDuration: `${0.5 + Math.random()}s` }} />
              ))}
           </div>
        </div>
      )}

      {buffActive && (
         <div className="absolute top-4 right-4 z-[60] bg-blue-500/20 border border-blue-500/40 px-2 py-1 rounded text-[7px] font-black text-blue-300 uppercase tracking-widest">WIND_COMP_ACTIVE</div>
      )}
      
      {gameState === 'idle' && (
        <div className="absolute inset-0 z-[70] bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 space-y-6">
           <div className="text-6xl group-hover:scale-110 transition-transform">🙌</div>
           <h3 className="text-2xl font-sports italic font-black text-white tracking-tighter uppercase">FIELD_GOAL_PRO</h3>
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
             {isRaining ? 'SLIPPERY_CONDITIONS_WARNING' : 'CLEAR_SKIES_DETECTED'}
           </p>
           <button onClick={handleAction} className="px-8 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-amber-500 transition-colors">START KICKING</button>
        </div>
      )}

      <div className="relative flex-1 bg-[linear-gradient(to_bottom,#0f172a,#1e3a8a_35%,#065f46_35%,#064e3b)]">
        <div className="absolute top-[12%] left-1/2 -translate-x-1/2 w-48 h-32 pointer-events-none">
           <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-24 bg-gradient-to-t from-amber-800 to-amber-500 rounded-full" />
           <div className="absolute bottom-24 left-1/2 -translate-x-1/2 w-44 h-2 bg-amber-500 rounded-full" />
           <div className="absolute bottom-24 left-1/2 -translate-x-[82px] w-2 h-40 bg-gradient-to-t from-amber-500 to-amber-300 rounded-full shadow-2xl" />
           <div className="absolute bottom-24 left-1/2 translate-x-[74px] w-2 h-40 bg-gradient-to-t from-amber-500 to-amber-300 rounded-full shadow-2xl" />
        </div>

        <div 
          className="absolute left-1/2 bottom-24 -translate-x-1/2 transition-all duration-[900ms] ease-out z-[50]"
          style={{ transform: `translate(${ballState.x}px, ${ballState.y}px) scale(${ballState.scale}) rotate(${ballState.rotate}deg)`, opacity: ballState.opacity }}
        >
          <div className="w-10 h-7 bg-[#5c2a1a] rounded-[50%] border-2 border-[#3d1a10] shadow-[0_12px_24px_rgba(0,0,0,0.7)] relative overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/leather.png')] opacity-50" />
          </div>
        </div>

        {gameState !== 'idle' && gameState !== 'result' && (
          <div className="absolute bottom-0 left-0 w-full p-6 pt-12 space-y-4 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent z-[60]">
             <div className="flex items-center justify-between mb-2">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">WIND: {Math.abs(wind)} MPH {wind > 0 ? '→' : '←'}</span>
             </div>
             <div className="relative h-1.5 bg-white/5 rounded-full overflow-hidden">
               <div className="absolute top-0 w-2 h-full bg-blue-500 shadow-[0_0_10px_#3b82f6] transition-all duration-75" style={{ left: `${((angle + 45) / 90) * 100}%` }} />
             </div>
             <div className="h-4 bg-slate-900 border border-white/5 rounded-xl overflow-hidden relative">
               <div className="h-full bg-gradient-to-r from-blue-600 to-amber-500 transition-all duration-75" style={{ width: `${power}%` }} />
             </div>
             <button onClick={handleAction} className="w-full py-4 rounded-2xl bg-white text-black font-black text-[10px] uppercase tracking-[0.4em] hover:bg-amber-400 transition-all">
               {gameState === 'aiming' ? 'LOCK ANGLE' : 'STRIKE BALL'}
             </button>
          </div>
        )}

        {result && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] animate-in fade-in duration-300">
             <div className="text-6xl font-sports italic font-black uppercase tracking-tighter text-white">
                {result === 'good' ? "IT'S GOOD!" : "WIDE!"}
             </div>
          </div>
        )}
      </div>

      <style>{`
        .rain-container { width: 100%; height: 100%; position: relative; }
        .drop { position: absolute; width: 1px; height: 15px; background: white; animation: falling linear infinite; }
        @keyframes falling { 0% { transform: translateY(-100px); } 100% { transform: translateY(400px); } }
      `}</style>
    </div>
  );
};

export default FieldGoalGame;
