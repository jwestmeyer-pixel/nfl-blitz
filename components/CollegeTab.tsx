
import React, { useState, useEffect, useRef, useCallback } from 'react';

interface CollegeTabProps {
  stats: any; 
  onEarn: (amount: number) => void;
  onUpdateScouting: (amount: number) => void;
}

const COLLEGE_TEAMS = [
  { name: 'Alabama', color: '#9E1B32', mascot: 'Crimson Tide', icon: '🐘' },
  { name: 'Michigan', color: '#00274C', mascot: 'Wolverines', icon: '〽️' },
  { name: 'Ohio State', color: '#BB0000', mascot: 'Buckeyes', icon: '🌰' },
  { name: 'Georgia', color: '#BA0C2F', mascot: 'Bulldogs', icon: '🐶' },
  { name: 'Texas', color: '#BF5700', mascot: 'Longhorns', icon: '🐂' },
  { name: 'USC', color: '#990000', mascot: 'Trojans', icon: '🛡️' },
];

const CollegeTab: React.FC<CollegeTabProps> = ({ stats, onEarn, onUpdateScouting }) => {
  const [activeTab, setActiveTab] = useState<'combine' | 'scout'>('combine');
  const [drill, setDrill] = useState<'dash' | 'bench' | 'jump' | 'film' | 'accuracy' | 'none'>('none');
  
  // 40-Yard Dash State
  const [dashState, setDashState] = useState<'idle' | 'go' | 'finish'>('idle');
  const [taps, setTaps] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [finalTime, setFinalTime] = useState(0);

  // Bench Press State
  const [benchReps, setBenchReps] = useState(0);
  const [benchTime, setBenchTime] = useState(15);
  const [benchState, setBenchState] = useState<'idle' | 'playing' | 'finish'>('idle');

  // Vertical Jump State
  const [jumpHeight, setJumpHeight] = useState(0);
  const [jumpState, setJumpState] = useState<'idle' | 'power' | 'jumped' | 'finish'>('idle');
  const [jumpPower, setJumpPower] = useState(0);
  const powerDir = useRef(1);

  // Film Room State
  const [filmState, setFilmState] = useState<'idle' | 'watch' | 'input' | 'result'>('idle');
  const [filmSequence, setFilmSequence] = useState<string[]>([]);
  const [playerFilmSeq, setPlayerFilmSeq] = useState<string[]>([]);
  const FILM_ICONS = ['🏈', '🏟️', '⚡', '🏹', '🦍'];

  // Accuracy (7-on-7) State
  const [accState, setAccState] = useState<'idle' | 'playing' | 'result'>('idle');
  const [accTargets, setAccTargets] = useState<{id: number, x: number, y: number}[]>([]);
  const [accScore, setAccScore] = useState(0);
  const [accTime, setAccTime] = useState(20);

  // Dash Logic
  const startDash = () => {
    setDashState('go');
    setStartTime(Date.now());
    setTaps(0);
  };
  const handleDashTap = () => {
    if (dashState !== 'go') return;
    const nextTaps = taps + 1;
    setTaps(nextTaps);
    if (nextTaps >= 40) {
      const time = (Date.now() - startTime) / 1000;
      setFinalTime(time);
      setDashState('finish');
      onEarn(time < 4.4 ? 120 : time < 4.6 ? 75 : 40);
    }
  };

  // Bench Timer Fix
  useEffect(() => {
    let interval: number;
    if (benchState === 'playing') {
      interval = window.setInterval(() => {
        setBenchTime(t => Math.max(0, t - 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [benchState]);

  useEffect(() => {
    if (benchTime === 0 && benchState === 'playing') {
      setBenchState('finish');
      onEarn(benchReps * 3);
    }
  }, [benchTime, benchState, benchReps, onEarn]);

  // Jump Logic
  useEffect(() => {
    let interval: number;
    if (jumpState === 'power') {
      interval = window.setInterval(() => {
        setJumpPower(p => {
          if (p >= 100) powerDir.current = -1;
          if (p <= 0) powerDir.current = 1;
          return p + (powerDir.current * 8);
        });
      }, 20);
    }
    return () => clearInterval(interval);
  }, [jumpState]);
  const performJump = () => {
    setJumpState('jumped');
    const height = (jumpPower / 100) * 45;
    setJumpHeight(height);
    setTimeout(() => {
      setJumpState('finish');
      onEarn(Math.floor(height * 2));
    }, 1000);
  };

  // Film Room Logic
  const startFilm = () => {
    const seq = Array.from({length: 5}, () => FILM_ICONS[Math.floor(Math.random() * FILM_ICONS.length)]);
    setFilmSequence(seq);
    setPlayerFilmSeq([]);
    setFilmState('watch');
    setTimeout(() => setFilmState('input'), 2500);
  };
  const handleFilmClick = (icon: string) => {
    if (filmState !== 'input') return;
    const next = [...playerFilmSeq, icon];
    setPlayerFilmSeq(next);
    if (icon !== filmSequence[playerFilmSeq.length]) {
      setFilmState('result');
      return;
    }
    if (next.length === filmSequence.length) {
      onEarn(100);
      setFilmState('result');
    }
  };

  // Accuracy Timer Fix
  const spawnAccTarget = useCallback(() => {
    setAccTargets([{ id: Date.now(), x: Math.random() * 80 + 10, y: Math.random() * 60 + 20 }]);
  }, []);

  const startAccuracy = () => {
    setAccState('playing');
    setAccScore(0);
    setAccTime(20);
    spawnAccTarget();
  };

  useEffect(() => {
    let interval: number;
    if (accState === 'playing') {
      interval = window.setInterval(() => {
        setAccTime(t => Math.max(0, t - 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [accState]);

  useEffect(() => {
    if (accTime === 0 && accState === 'playing') {
      setAccState('result');
      onEarn(accScore * 10);
    }
  }, [accTime, accState, accScore, onEarn]);

  const hitAccTarget = () => {
    setAccScore(s => s + 1);
    spawnAccTarget();
  };

  const handleScout = (team: any) => {
    const cost = 150;
    if (stats.points < cost || stats.dailyScoutingSpent + cost > 1500) return;
    onUpdateScouting(cost);
    const win = Math.random() < 0.65;
    if (win) {
      const amt = Math.floor(Math.random() * 200) + 150;
      onEarn(amt);
      alert(`${team.name} Scout Success! Prospect Signed. +${amt} 🪙`);
    } else {
      onEarn(25);
      alert(`${team.name} Scout Bust! Prospect injured at Pro Day. Recouped 25 🪙`);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 min-h-[700px]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-5xl font-sports italic font-black text-white tracking-tighter uppercase leading-none">PROSPECT_PATH</h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] mt-2">Combine Athletics ● Tactical Scouting ● Recruitment</p>
        </div>
        <div className="flex bg-slate-900 p-1.5 rounded-[1.5rem] border border-white/5">
          <button onClick={() => { setActiveTab('combine'); setDrill('none'); }} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'combine' ? 'bg-amber-500 text-black shadow-lg' : 'text-slate-500'}`}>COMBINE</button>
          <button onClick={() => setActiveTab('scout')} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'scout' ? 'bg-amber-500 text-black shadow-lg' : 'text-slate-500'}`}>SCOUTING</button>
        </div>
      </div>

      {activeTab === 'combine' ? (
        <div className="space-y-6">
          {drill === 'none' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
               {[
                 { id: 'dash', name: '40-YARD DASH', icon: '🏃', desc: 'SPEED & ACCELERATION' },
                 { id: 'bench', name: 'BENCH PRESS', icon: '🏋️', desc: 'UPPER BODY STRENGTH' },
                 { id: 'jump', name: 'VERTICAL JUMP', icon: '🦘', desc: 'EXPLOSIVE POWER' },
                 { id: 'film', name: 'FILM ROOM', icon: '📺', desc: 'PLAY RECALL & IQ' },
                 { id: 'accuracy', name: '7-on-7 TOURNEY', icon: '🎯', desc: 'PRECISION PASSING' }
               ].map(d => (
                 <button key={d.id} onClick={() => setDrill(d.id as any)} className="bg-slate-900 border border-white/5 p-8 rounded-[2.5rem] hover:border-amber-500/50 hover:bg-slate-800 transition-all flex flex-col items-center gap-4 group">
                    <span className="text-5xl group-hover:scale-110 transition-transform">{d.icon}</span>
                    <h4 className="text-xl font-sports italic font-black text-white">{d.name}</h4>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{d.desc}</p>
                 </button>
               ))}
            </div>
          ) : (
            <div className="bg-slate-900 border border-white/5 rounded-[3.5rem] p-12 text-center relative overflow-hidden shadow-2xl min-h-[500px] flex flex-col justify-center">
               <button onClick={() => setDrill('none')} className="absolute top-10 left-10 px-4 py-2 bg-white/5 rounded-xl text-slate-500 hover:text-white font-black text-[10px] uppercase tracking-widest transition-all">← EXIT_DRILL</button>
               
               {drill === 'dash' && (
                 <div className="space-y-12">
                    <h3 className="text-3xl font-sports italic font-black text-white tracking-tighter">40_YARD_DASH_FINALS</h3>
                    {dashState === 'idle' && <button onClick={startDash} className="px-12 py-5 bg-white text-black font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-amber-400 transition-all">TAKE_YOUR_MARK</button>}
                    {dashState === 'go' && (
                      <div className="space-y-10">
                         <div className="text-9xl font-sports italic text-white animate-pulse">{taps}</div>
                         <button onClick={handleDashTap} className="w-56 h-56 rounded-full bg-amber-500 text-black font-black text-4xl shadow-[0_0_60px_rgba(245,158,11,0.4)] active:scale-90 transition-all flex items-center justify-center uppercase italic">SPRINT!</button>
                      </div>
                    )}
                    {dashState === 'finish' && (
                      <div className="space-y-8">
                         <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em]">OFFICIAL_SCOUT_TIME</div>
                         <div className="text-9xl font-sports italic text-white leading-none">{finalTime.toFixed(3)}s</div>
                         <button onClick={() => setDashState('idle')} className="px-10 py-3 bg-white/5 text-slate-400 uppercase font-black text-[10px] tracking-widest rounded-xl hover:text-white">RETRY_START</button>
                      </div>
                    )}
                 </div>
               )}

               {drill === 'bench' && (
                 <div className="space-y-10">
                    <h3 className="text-3xl font-sports italic font-black text-white tracking-tighter">NFL_BENCH_MAX</h3>
                    {benchState === 'idle' && <button onClick={() => { setBenchState('playing'); setBenchReps(0); setBenchTime(15); }} className="px-12 py-5 bg-white text-black font-black text-xs uppercase tracking-widest rounded-2xl">GRIP_THE_BAR</button>}
                    {benchState === 'playing' && (
                      <div className="space-y-10">
                         <div className="flex justify-center gap-16">
                            <div><div className="text-[10px] text-slate-500 font-black tracking-widest uppercase mb-2">REPS</div><div className="text-7xl font-sports text-white">{benchReps}</div></div>
                            <div><div className="text-[10px] text-slate-500 font-black tracking-widest uppercase mb-2">TIMER</div><div className="text-7xl font-sports text-amber-500">{benchTime}s</div></div>
                         </div>
                         <button onClick={() => setBenchReps(r => r + 1)} className="w-full max-w-sm h-24 bg-slate-800 border-2 border-white/10 rounded-[2rem] text-white font-black text-2xl hover:bg-slate-700 active:translate-y-2 transition-all shadow-xl">DRIVE_UP! 🏋️</button>
                      </div>
                    )}
                    {benchState === 'finish' && (
                      <div className="space-y-8 animate-in zoom-in duration-500">
                         <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">DRILL_COMPLETE</div>
                         <div className="text-9xl font-sports italic text-white leading-none">{benchReps}</div>
                         <button onClick={() => {setBenchState('idle'); setBenchTime(15); setBenchReps(0);}} className="px-10 py-3 bg-white/5 text-slate-400 uppercase font-black text-[10px] tracking-widest rounded-xl">RETRY_DRILL</button>
                      </div>
                    )}
                 </div>
               )}

               {drill === 'film' && (
                 <div className="space-y-10">
                    <h3 className="text-3xl font-sports italic font-black text-white tracking-tighter uppercase">FILM_ROOM_IQ</h3>
                    {filmState === 'idle' && <button onClick={startFilm} className="px-12 py-5 bg-white text-black font-black text-xs uppercase tracking-widest rounded-2xl">WATCH_PLAYS</button>}
                    {filmState === 'watch' && (
                      <div className="flex justify-center gap-4 animate-in fade-in duration-500">
                         {filmSequence.map((icon, i) => (
                           <div key={i} className="text-6xl p-6 bg-slate-800 rounded-3xl border border-white/10 animate-pulse">{icon}</div>
                         ))}
                      </div>
                    )}
                    {filmState === 'input' && (
                      <div className="space-y-12">
                         <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">RECALL_SEQUENCE ({playerFilmSeq.length}/{filmSequence.length})</div>
                         <div className="flex justify-center gap-4 mb-8">
                           {FILM_ICONS.map(icon => (
                             <button key={icon} onClick={() => handleFilmClick(icon)} className="text-5xl p-6 bg-slate-800 rounded-3xl hover:bg-white transition-all hover:scale-110 active:scale-95">{icon}</button>
                           ))}
                         </div>
                      </div>
                    )}
                    {filmState === 'result' && (
                       <div className="space-y-8 animate-in zoom-in duration-300">
                          <h4 className={`text-6xl font-sports italic font-black ${playerFilmSeq.length === filmSequence.length ? 'text-emerald-500' : 'text-red-500'}`}>
                             {playerFilmSeq.length === filmSequence.length ? 'FOOTBALL_IQ: ELITE' : 'PLAY_BUSTED'}
                          </h4>
                          <button onClick={() => setFilmState('idle')} className="px-10 py-3 bg-white/5 text-slate-400 uppercase font-black text-[10px] rounded-xl">RESET_FILM</button>
                       </div>
                    )}
                 </div>
               )}

               {drill === 'accuracy' && (
                 <div className="space-y-10 h-full">
                    <h3 className="text-3xl font-sports italic font-black text-white tracking-tighter">7-on-7_PRECISION</h3>
                    {accState === 'idle' && <button onClick={startAccuracy} className="px-12 py-5 bg-white text-black font-black text-xs uppercase tracking-widest rounded-2xl">TAKE_CENTER_SNAP</button>}
                    {accState === 'playing' && (
                      <div className="relative h-96 w-full bg-slate-950 rounded-[2.5rem] border border-white/5 overflow-hidden">
                         <div className="absolute top-6 right-8 text-2xl font-sports text-amber-500">{accTime}s</div>
                         <div className="absolute top-6 left-8 text-[10px] font-black text-slate-500 uppercase tracking-widest">TDs: {accScore}</div>
                         {accTargets.map(t => (
                           <button 
                            key={t.id} 
                            onClick={hitAccTarget}
                            className="absolute p-4 bg-red-600 rounded-full text-3xl shadow-[0_0_20px_rgba(239,68,68,0.5)] animate-bounce"
                            style={{ left: `${t.x}%`, top: `${t.y}%`, transform: 'translate(-50%, -50%)' }}
                           >🎯</button>
                         ))}
                      </div>
                    )}
                    {accState === 'result' && (
                       <div className="space-y-8">
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">TOURNAMENT_OVER</div>
                          <div className="text-8xl font-sports text-white italic">{accScore} <span className="text-xs">PTS</span></div>
                          <button onClick={() => setAccState('idle')} className="px-10 py-3 bg-white/5 text-slate-400 uppercase font-black text-[10px] rounded-xl">NEXT_TOURNEY</button>
                       </div>
                    )}
                 </div>
               )}
               
               {drill === 'jump' && (
                 <div className="space-y-10">
                    <h3 className="text-3xl font-sports italic font-black text-white tracking-tighter">VERTICAL_EXPLOSION</h3>
                    {jumpState === 'idle' && <button onClick={() => { setJumpState('power'); setJumpPower(0); }} className="px-12 py-5 bg-white text-black font-black text-xs uppercase tracking-widest rounded-2xl">LOAD_CALVES</button>}
                    {jumpState === 'power' && (
                      <div className="space-y-12">
                         <div className="w-full h-16 bg-slate-950 rounded-[1.5rem] overflow-hidden border border-white/10 relative shadow-inner">
                            <div className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-75" style={{ width: `${jumpPower}%` }} />
                            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white uppercase tracking-widest">POWER_LOAD: {Math.floor(jumpPower)}%</div>
                         </div>
                         <button onClick={performJump} className="px-24 py-6 bg-white text-black font-black text-lg uppercase tracking-widest rounded-3xl shadow-2xl active:scale-95 transition-all">JUMP!</button>
                      </div>
                    )}
                    {(jumpState === 'jumped' || jumpState === 'finish') && (
                      <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
                         <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">OFFICIAL_JUMP_HEIGHT</div>
                         <div className="text-9xl font-sports italic text-white leading-none">{jumpHeight.toFixed(1)}<span className="text-2xl ml-2">IN</span></div>
                         <button onClick={() => setJumpState('idle')} className="px-10 py-3 bg-white/5 text-slate-400 uppercase font-black text-[10px] rounded-xl">RETRY_JUMP</button>
                      </div>
                    )}
                 </div>
               )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          <div className="bg-slate-900 border border-white/5 p-12 rounded-[3.5rem] flex flex-col md:flex-row justify-between items-center gap-8 shadow-xl">
             <div className="space-y-3 text-center md:text-left">
                <h4 className="text-2xl font-sports italic font-black text-white uppercase tracking-tighter">SCOUTING_HQ</h4>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Daily Scouting Cap: 🪙 {stats.dailyScoutingSpent} / 1500</p>
                <div className="w-full max-w-xs h-1.5 bg-slate-950 rounded-full overflow-hidden mt-4">
                   <div className="h-full bg-amber-500" style={{ width: `${(stats.dailyScoutingSpent / 1500) * 100}%` }} />
                </div>
             </div>
             <div className="text-center md:text-right">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-2">PROFIT_ALGORITHM</div>
                <div className="text-3xl font-sports text-emerald-400 italic font-black">65%_SIG_GAIN</div>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {COLLEGE_TEAMS.map(team => (
               <div key={team.name} className="bg-slate-900 border border-white/5 p-10 rounded-[3rem] relative overflow-hidden group hover:border-white/20 transition-all flex flex-col justify-between h-80 shadow-2xl">
                  <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                     <div className="text-9xl font-sports italic">{team.icon}</div>
                  </div>
                  <div className="relative z-10">
                     <h4 className="text-3xl font-sports italic font-black text-white tracking-tighter leading-none mb-2">{team.name.toUpperCase()}</h4>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{team.mascot}</p>
                  </div>
                  <div className="relative z-10 pt-10">
                     <button 
                        onClick={() => handleScout(team)}
                        disabled={stats.points < 150 || stats.dailyScoutingSpent >= 1500}
                        className="w-full py-4 bg-white text-black font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-amber-400 disabled:opacity-30 disabled:grayscale transition-all shadow-xl active:scale-95"
                      >
                         SCOUT_TALENT: 🪙 150
                      </button>
                      {stats.dailyScoutingSpent >= 1500 && <div className="mt-3 text-[8px] font-black text-red-500 uppercase tracking-widest text-center">BUDGET_EXHAUSTED_UNTIL_TOMORROW</div>}
                  </div>
               </div>
             ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CollegeTab;
