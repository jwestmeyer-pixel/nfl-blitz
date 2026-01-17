
import React, { useState, useEffect, useRef } from 'react';
import { UserStats } from '../types';

interface Receiver {
  id: string;
  label: string;
  color: string;
  initialX: number;
  initialY: number;
  route: { x: number; y: number }[];
  isOpenAt: number; // Index in route when glowing
}

interface Play {
  id: string;
  name: string;
  description: string;
  receivers: Receiver[];
  difficulty: number;
}

const PLAYS: Play[] = [
  {
    id: 'slant',
    name: 'QUICK_SLANTS',
    description: 'Fast timing, low risk short yardage.',
    difficulty: 1,
    receivers: [
      { id: 'wr1', label: 'X', color: '#ef4444', initialX: 10, initialY: 85, isOpenAt: 2, route: [{x:10,y:80}, {x:25,y:70}, {x:40,y:60}, {x:55,y:50}] },
      { id: 'wr2', label: 'Z', color: '#3b82f6', initialX: 90, initialY: 85, isOpenAt: 2, route: [{x:90,y:80}, {x:75,y:70}, {x:60,y:60}, {x:45,y:50}] }
    ]
  },
  {
    id: 'vert',
    name: 'FOUR_VERTICALS',
    description: 'Deep bomb for maximum yardage.',
    difficulty: 3,
    receivers: [
      { id: 'wr1', label: 'X', color: '#ef4444', initialX: 10, initialY: 85, isOpenAt: 4, route: [{x:10,y:70}, {x:10,y:50}, {x:10,y:30}, {x:10,y:10}] },
      { id: 'te', label: 'Y', color: '#fbbf24', initialX: 65, initialY: 85, isOpenAt: 4, route: [{x:65,y:70}, {x:65,y:50}, {x:65,y:30}, {x:65,y:10}] },
      { id: 'wr2', label: 'Z', color: '#3b82f6', initialX: 90, initialY: 85, isOpenAt: 4, route: [{x:90,y:70}, {x:90,y:50}, {x:90,y:30}, {x:90,y:10}] }
    ]
  },
  {
    id: 'screen',
    name: 'HB_SCREEN',
    description: 'Trick the defense with lateral movement.',
    difficulty: 2,
    receivers: [
      { id: 'rb', label: 'H', color: '#10b981', initialX: 55, initialY: 92, isOpenAt: 3, route: [{x:40,y:92}, {x:20,y:90}, {x:15,y:85}, {x:15,y:75}] },
      { id: 'wr1', label: 'X', color: '#ef4444', initialX: 10, initialY: 85, isOpenAt: 1, route: [{x:10,y:60}] }
    ]
  },
  {
    id: 'post',
    name: 'POST_CORNER',
    description: 'Complex timing with breaking routes.',
    difficulty: 4,
    receivers: [
      { id: 'wr1', label: 'X', color: '#ef4444', initialX: 15, initialY: 85, isOpenAt: 3, route: [{x:15,y:60}, {x:35,y:40}, {x:15,y:20}] },
      { id: 'wr2', label: 'Z', color: '#3b82f6', initialX: 85, initialY: 85, isOpenAt: 3, route: [{x:85,y:60}, {x:65,y:40}, {x:85,y:20}] }
    ]
  }
];

const QBCommandCenter: React.FC<{ stats: UserStats; onEarn: (amount: number) => void }> = ({ stats, onEarn }) => {
  const [gameState, setGameState] = useState<'selection' | 'hike' | 'playing' | 'result'>('selection');
  const [selectedPlay, setSelectedPlay] = useState<Play | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [pocketHeat, setPocketHeat] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [qbPos, setQbPos] = useState({ x: 50, y: 92 });
  const [cbPositions, setCbPositions] = useState<Record<string, { x: number, y: number }>>({});
  const containerRef = useRef<HTMLDivElement>(null);

  // Keyboard Movement Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      const step = 2.5;
      const key = e.key.toLowerCase();
      
      setQbPos(prev => {
        let { x, y } = prev;
        if (key === 'w' || e.key === 'ArrowUp') y = Math.max(78, y - step);
        if (key === 's' || e.key === 'ArrowDown') y = Math.min(95, y + step);
        if (key === 'a' || e.key === 'ArrowLeft') x = Math.max(10, x - step);
        if (key === 'd' || e.key === 'ArrowRight') x = Math.min(90, x + step);
        return { x, y };
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  // Game Loop
  useEffect(() => {
    let interval: number;
    if (gameState === 'playing' && selectedPlay) {
      interval = window.setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= 15) return prev; // Extended play length
          return prev + 1;
        });

        setPocketHeat(h => {
          if (h >= 100) {
            setGameState('result');
            setFeedback("SACKED! - POCKET COLLAPSED");
            return 100;
          }
          return h + (3 + (selectedPlay.difficulty * 1.5));
        });

        // Update Cornerback Logic
        setCbPositions(prev => {
          const next = { ...prev };
          selectedPlay.receivers.forEach(rec => {
            const rIdx = Math.min(Math.floor((currentStep / 15) * rec.route.length), rec.route.length - 1);
            const targetPos = rec.route[rIdx] || { x: rec.initialX, y: rec.initialY };
            const currentCB = prev[rec.id] || { x: rec.initialX, y: rec.initialY - 5 };
            
            // CBs track receivers with a slight lag and noise
            const lag = 0.45; 
            next[rec.id] = {
              x: currentCB.x + (targetPos.x - currentCB.x) * lag + (Math.random() * 2 - 1),
              y: currentCB.y + (targetPos.y - currentCB.y) * lag + (Math.random() * 2 - 1)
            };
          });
          return next;
        });
      }, 350);
    }
    return () => clearInterval(interval);
  }, [gameState, selectedPlay, currentStep]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const startHike = (play: Play) => {
    setSelectedPlay(play);
    setGameState('hike');
    setPocketHeat(0);
    setCurrentStep(0);
    setQbPos({ x: 50, y: 92 });
    
    // Initial CB positions
    const initialCBs: Record<string, {x:number, y:number}> = {};
    play.receivers.forEach(r => {
      initialCBs[r.id] = { x: r.initialX, y: r.initialY - 5 };
    });
    setCbPositions(initialCBs);
  };

  const throwToReceiver = (rec: Receiver) => {
    if (gameState !== 'playing' || !selectedPlay) return;

    const rIdx = Math.min(Math.floor((currentStep / 15) * rec.route.length), rec.route.length - 1);
    const recPos = rec.route[rIdx] || { x: rec.initialX, y: rec.initialY };
    const cbPos = cbPositions[rec.id] || { x: rec.initialX, y: rec.initialY };

    // Calculate distance between receiver and cornerback
    const distToCB = Math.sqrt(Math.pow(recPos.x - cbPos.x, 2) + Math.pow(recPos.y - cbPos.y, 2));
    
    // Calculate distance between throw (mouse) and receiver
    const distToThrow = Math.sqrt(Math.pow(mousePos.x - recPos.x, 2) + Math.pow(mousePos.y - recPos.y, 2));

    setGameState('result');

    if (distToCB < 6) {
       setFeedback("INTERCEPTED! - TIGHT COVERAGE");
    } else if (distToThrow > 10) {
       setFeedback("INCOMPLETE - OFF TARGET");
    } else {
       const reward = 40 + (selectedPlay.difficulty * 20);
       onEarn(reward);
       setFeedback(`TOUCHDOWN! STRIKE TO ${rec.label}. +${reward} 🪙`);
    }
  };

  const reset = () => {
    setGameState('selection');
    setSelectedPlay(null);
    setFeedback(null);
  };

  // Linemen visual logic - they move toward QB's current X
  const olY = 82 + (pocketHeat / 100) * (92 - 82);
  const dlY = 70 + (pocketHeat / 100) * (92 - 70);

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="bg-slate-900 border border-white/5 rounded-[3.5rem] p-10 shadow-2xl space-y-10 relative overflow-hidden min-h-[750px] flex flex-col"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.15),transparent_70%)] pointer-events-none" />
      
      <div className="relative z-20 flex justify-between items-start">
        <div>
          <h2 className="text-4xl font-sports italic font-black text-white tracking-tighter uppercase">QB_MOBILE_COMMAND</h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] mt-1">WASD to Scramble ● Click to Throw ● Beat Coverage</p>
        </div>
        {gameState !== 'selection' && (
          <div className="flex gap-4">
             <div className="hidden md:flex flex-col items-end">
                <div className="text-[8px] font-black text-slate-600 uppercase tracking-widest">POCKET_STATUS</div>
                <div className="text-xs font-black text-white italic">{100 - Math.floor(pocketHeat)}% STABLE</div>
             </div>
             <button onClick={reset} className="px-4 py-2 bg-white/5 rounded-xl text-[10px] font-black text-slate-500 uppercase hover:text-white transition-all border border-white/5">SCRIMMAGE_RESET</button>
          </div>
        )}
      </div>

      {gameState === 'selection' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-500">
           {PLAYS.map(play => (
             <button
                key={play.id}
                onClick={() => startHike(play)}
                className="group p-8 bg-slate-950 border border-white/5 rounded-[2.5rem] hover:border-amber-500/50 hover:bg-slate-900 transition-all flex flex-col justify-between text-left h-64 relative overflow-hidden shadow-lg"
             >
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                   <div className="text-9xl font-sports italic">{play.difficulty}</div>
                </div>
                <div>
                   <h3 className="text-2xl font-sports italic font-black text-white tracking-tighter mb-2">{play.name}</h3>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed max-w-[80%]">{play.description}</p>
                </div>
                <div className="flex justify-between items-center mt-auto">
                   <div className="flex gap-2">
                      {play.receivers.map(r => (
                        <div key={r.id} className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: r.color }} />
                      ))}
                   </div>
                   <div className="px-4 py-1.5 bg-white text-black font-black text-[9px] uppercase tracking-widest rounded-lg">BREAK_HUDDLE</div>
                </div>
             </button>
           ))}
        </div>
      )}

      {gameState === 'hike' && (
        <div className="flex-1 flex flex-col items-center justify-center space-y-12 animate-in zoom-in duration-300">
           <div className="text-center">
              <h3 className="text-6xl font-sports italic font-black text-white tracking-tighter mb-4">{selectedPlay?.name}</h3>
              <p className="text-amber-500 font-black text-xs uppercase tracking-[0.4em] animate-pulse">UNDER CENTER... SET... READY_GO...</p>
           </div>
           <button 
             onClick={() => setGameState('playing')}
             className="w-48 h-48 rounded-full bg-white text-black font-black text-2xl uppercase italic shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-90 transition-all border-8 border-slate-900"
           >SNAP!</button>
        </div>
      )}

      {gameState === 'playing' && selectedPlay && (
        <div className="flex-1 flex flex-col relative bg-[#020617] rounded-[2.5rem] border border-white/5 overflow-hidden shadow-inner">
           {/* Yard Lines */}
           <div className="absolute inset-0 pointer-events-none opacity-5">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="absolute w-full h-px bg-white" style={{ top: `${(i+1)*10}%` }} />
              ))}
           </div>

           {/* Field Interaction Layer */}
           <div className="flex-1 relative cursor-none overflow-hidden">
              {/* Target Reticle */}
              <div 
                className="absolute w-12 h-12 border-2 border-white/60 rounded-full pointer-events-none flex items-center justify-center z-[100]"
                style={{ 
                  left: `${mousePos.x}%`, 
                  top: `${mousePos.y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
              >
                 <div className="w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_white]" />
                 <div className="absolute w-6 h-0.5 bg-white/20 left-0" />
                 <div className="absolute w-6 h-0.5 bg-white/20 right-0" />
                 <div className="absolute w-0.5 h-6 bg-white/20 top-0" />
                 <div className="absolute w-0.5 h-6 bg-white/20 bottom-0" />
              </div>

              {/* Receivers & Cornerbacks */}
              {selectedPlay.receivers.map(rec => {
                 const rIdx = Math.min(Math.floor((currentStep / 15) * rec.route.length), rec.route.length - 1);
                 const currentPos = rec.route[rIdx] || { x: rec.initialX, y: rec.initialY };
                 const cbPos = cbPositions[rec.id] || { x: rec.initialX, y: rec.initialY };
                 const isOpen = rIdx === rec.isOpenAt;

                 return (
                   <React.Fragment key={rec.id}>
                      {/* Cornerback Shadow */}
                      <div 
                        className="absolute w-10 h-10 rounded-full bg-orange-600/30 border-2 border-orange-500/50 flex items-center justify-center z-30 transition-all duration-300"
                        style={{ left: `${cbPos.x}%`, top: `${cbPos.y}%`, transform: 'translate(-50%, -50%)' }}
                      >
                         <span className="text-[6px] font-black text-white/50">CB</span>
                      </div>

                      {/* Receiver Button */}
                      <button
                        onClick={() => throwToReceiver(rec)}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-40 group"
                        style={{ left: `${currentPos.x}%`, top: `${currentPos.y}%`, transition: 'all 0.4s linear' }}
                      >
                        <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${isOpen ? 'scale-125 border-white shadow-[0_0_30px_#fff]' : 'border-white/20'}`} style={{ backgroundColor: rec.color }}>
                           <span className="text-white font-black text-xs">{rec.label}</span>
                        </div>
                        {isOpen && (
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black px-2 py-0.5 rounded font-black text-[8px] uppercase tracking-widest animate-bounce">OPEN!</div>
                        )}
                      </button>
                   </React.Fragment>
                 );
              })}

              {/* Offensive Linemen */}
              {[qbPos.x - 10, qbPos.x - 5, qbPos.x, qbPos.x + 5, qbPos.x + 10].map((x, i) => (
                <div 
                  key={`ol-${i}`}
                  className="absolute w-5 h-5 bg-blue-600 rounded-full border border-white/30 z-30 transition-all duration-300"
                  style={{ left: `${x}%`, top: `${olY}%`, transform: 'translateX(-50%)' }}
                />
              ))}

              {/* Defensive Rushers */}
              {[qbPos.x - 8, qbPos.x - 2, qbPos.x + 2, qbPos.x + 8].map((x, i) => (
                <div 
                  key={`dl-${i}`}
                  className="absolute w-5 h-5 bg-red-600 rounded-full border border-white/30 z-30 transition-all duration-300"
                  style={{ 
                    left: `${x}%`, 
                    top: `${dlY}%`, 
                    transform: 'translateX(-50%)',
                    boxShadow: pocketHeat > 70 ? '0 0 15px #ef4444' : 'none'
                  }}
                />
              ))}

              {/* Movable QB */}
              <div 
                className="absolute w-10 h-10 bg-white rounded-full border-4 border-blue-500 z-[45] shadow-[0_0_30px_rgba(59,130,246,0.6)] flex items-center justify-center transition-all duration-100"
                style={{ left: `${qbPos.x}%`, top: `${qbPos.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                 <div className="w-4 h-4 bg-blue-500 rounded-full animate-pulse" />
              </div>
           </div>

           {/* Gameplay Footer */}
           <div className="bg-black/60 p-4 border-t border-white/5 flex justify-between items-center z-50">
              <div className="flex flex-col">
                 <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest">POCKET_HEAT_INDEX</span>
                 <div className="flex-1 w-48 h-1.5 bg-white/5 mt-1 rounded-full overflow-hidden">
                    <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${pocketHeat}%` }} />
                 </div>
              </div>
              <div className="flex gap-6">
                 <div className="text-center">
                    <div className="text-[7px] font-black text-slate-500 uppercase tracking-widest">QB_FIELD_POS</div>
                    <div className="text-[10px] font-black text-white">{Math.floor(qbPos.x)}, {Math.floor(qbPos.y)}</div>
                 </div>
                 <div className="text-center">
                    <div className="text-[7px] font-black text-slate-500 uppercase tracking-widest">DRIVE_CLOCK</div>
                    <div className="text-[10px] font-black text-white italic">{15 - currentStep}s</div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {gameState === 'result' && (
        <div className="flex-1 flex flex-col items-center justify-center space-y-12 animate-in zoom-in duration-300 relative z-50">
           <div className="text-center space-y-4">
              <h3 className="text-6xl font-sports italic font-black text-white tracking-tighter uppercase leading-none drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
                {feedback}
              </h3>
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.6em]">REPLAY_SEQUENCE_COMPLETE</div>
           </div>
           <button onClick={reset} className="px-16 py-5 bg-white text-black font-black text-sm uppercase tracking-widest rounded-2xl hover:bg-amber-400 transition-all shadow-2xl active:scale-95">NEXT_SCHEME_HUDDLE</button>
        </div>
      )}
    </div>
  );
};

export default QBCommandCenter;
