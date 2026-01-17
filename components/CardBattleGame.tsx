
import React, { useState, useEffect, useRef } from 'react';
import { UserStats, Card, CardRarity } from '../types';
import { COLLECTABLE_CARDS } from '../constants';

interface CardBattleGameProps {
  stats: UserStats;
  onBattleResult: (amount: number) => void;
}

type BattleStyle = 'BLITZ' | 'PASS' | 'ZONE';

const RARITY_POWER: Record<CardRarity, number> = {
  BRONZE: 15,
  SILVER: 30,
  GOLD: 55,
  PLATINUM: 85,
  DIAMOND: 120,
};

const CardBattleGame: React.FC<CardBattleGameProps> = ({ stats, onBattleResult }) => {
  const [gameState, setGameState] = useState<'selection' | 'tactical' | 'momentum' | 'result'>('selection');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [wager, setWager] = useState(Math.min(100, stats.points));
  const [userStyle, setUserStyle] = useState<BattleStyle | null>(null);
  const [opponentCard, setOpponentCard] = useState<Card | null>(null);
  const [opponentStyle, setOpponentStyle] = useState<BattleStyle | null>(null);
  const [momentum, setMomentum] = useState(0);
  const [finalPower, setFinalPower] = useState({ user: 0, opponent: 0 });
  const [winner, setWinner] = useState<'user' | 'opponent' | 'draw' | null>(null);

  const momentumDir = useRef(1);
  const momentumRef = useRef<number>(0);

  const userCards = COLLECTABLE_CARDS.filter(c => stats.cards.includes(c.id));
  const selectedCard = userCards.find(c => c.id === selectedCardId);

  // Sync wager if points drop below it
  useEffect(() => {
    if (wager > stats.points) {
      setWager(Math.max(0, stats.points));
    }
  }, [stats.points]);

  useEffect(() => {
    let interval: number;
    if (gameState === 'momentum') {
      interval = window.setInterval(() => {
        setMomentum(prev => {
          if (prev >= 100) momentumDir.current = -1;
          if (prev <= 0) momentumDir.current = 1;
          const next = prev + (momentumDir.current * 4);
          momentumRef.current = next;
          return next;
        });
      }, 16);
    }
    return () => clearInterval(interval);
  }, [gameState]);

  const initiateClash = () => {
    if (!selectedCard || stats.points < wager || wager <= 0) return;
    setGameState('tactical');
    const randomOpponent = COLLECTABLE_CARDS[Math.floor(Math.random() * COLLECTABLE_CARDS.length)];
    setOpponentCard(randomOpponent);
  };

  const selectStyle = (style: BattleStyle) => {
    setUserStyle(style);
    const styles: BattleStyle[] = ['BLITZ', 'PASS', 'ZONE'];
    setOpponentStyle(styles[Math.floor(Math.random() * 3)]);
    setGameState('momentum');
  };

  const lockMomentum = () => {
    if (gameState !== 'momentum' || !selectedCard || !opponentCard || !userStyle || !opponentStyle) return;
    
    let tacticalBonus = 0;
    if (
      (userStyle === 'BLITZ' && opponentStyle === 'PASS') ||
      (userStyle === 'PASS' && opponentStyle === 'ZONE') ||
      (userStyle === 'ZONE' && opponentStyle === 'BLITZ')
    ) {
      tacticalBonus = 25;
    } else if (userStyle === opponentStyle) {
      tacticalBonus = 0;
    } else {
      tacticalBonus = -10;
    }

    const m = momentumRef.current;
    let multiplier = 1.0;
    if (m >= 40 && m <= 60) multiplier = 1.6;
    else if (m >= 25 && m <= 75) multiplier = 1.25;
    else if (m >= 10 && m <= 90) multiplier = 1.1;

    const userBase = RARITY_POWER[selectedCard.rarity] + Math.floor(Math.random() * 10);
    const opponentBase = RARITY_POWER[opponentCard.rarity] + Math.floor(Math.random() * 20);

    const userFinal = Math.floor((userBase + tacticalBonus) * multiplier);
    const opponentFinal = opponentBase;

    setFinalPower({ user: userFinal, opponent: opponentFinal });
    
    if (userFinal > opponentFinal) {
      setWinner('user');
      onBattleResult(wager);
    } else if (opponentFinal > userFinal) {
      setWinner('opponent');
      onBattleResult(-wager);
    } else {
      setWinner('draw');
    }
    
    setGameState('result');
  };

  const reset = () => {
    setGameState('selection');
    setSelectedCardId(null);
    setOpponentCard(null);
    setWinner(null);
    setUserStyle(null);
    setOpponentStyle(null);
    setWager(Math.min(wager, stats.points));
  };

  if (userCards.length === 0) {
    return (
      <div className="bg-slate-900 border border-white/5 p-12 rounded-[3.5rem] text-center space-y-6 animate-in fade-in duration-500">
        <div className="text-6xl">🔒</div>
        <h3 className="text-3xl font-sports italic font-black text-white uppercase tracking-tighter">BATTLE_STADIUM_LOCKED</h3>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">You need at least one card in your collection to enter the arena.</p>
        <div className="pt-4">
           <span className="text-amber-500 font-black text-xs">VISIT THE CARD SHOP TO ACQUIRE TALENT</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-white/5 p-10 rounded-[3.5rem] shadow-2xl space-y-10 relative overflow-hidden min-h-[650px] flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.1),transparent_70%)] pointer-events-none" />
      
      <div className="relative z-20 flex justify-between items-start">
        <div>
          <h2 className="text-4xl font-sports italic font-black text-white tracking-tighter uppercase">STADIUM_CLASH</h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] mt-1">Tactical Choice ● Timed Momentum ● Pro Rewards</p>
        </div>
        {gameState !== 'selection' && (
          <button onClick={reset} className="px-4 py-2 bg-white/5 rounded-xl text-[10px] font-black text-slate-500 uppercase hover:text-white transition-all border border-white/5">ABORT_CLASH</button>
        )}
      </div>

      {gameState === 'selection' && (
        <div className="space-y-8 animate-in fade-in duration-500 flex-1 flex flex-col">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
            {userCards.map(card => (
              <button
                key={card.id}
                onClick={() => setSelectedCardId(card.id)}
                className={`p-4 rounded-2xl border-4 transition-all flex flex-col items-center gap-3 relative overflow-hidden group ${
                  selectedCardId === card.id 
                    ? 'border-amber-500 bg-amber-500/10 scale-105 shadow-[0_0_20px_rgba(245,158,11,0.2)]' 
                    : 'border-white/5 bg-slate-950 hover:border-white/20'
                }`}
              >
                <div className="text-4xl drop-shadow-lg group-hover:scale-110 transition-transform">{card.image}</div>
                <div className="text-[10px] font-black text-white uppercase text-center leading-tight">{card.name}</div>
                <div className="px-2 py-0.5 rounded bg-black/40 text-[7px] font-black text-slate-400 uppercase">{card.rarity}</div>
              </button>
            ))}
          </div>

          {selectedCardId && (
            <div className="pt-10 border-t border-white/5 flex flex-col items-center gap-8 mt-auto">
              <div className="flex flex-col items-center gap-4">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">SET_STAKE_WAGER</div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setWager(prev => Math.max(0, prev - 50))} 
                    className="w-12 h-12 rounded-2xl bg-slate-800 border-2 border-white/5 flex items-center justify-center font-black text-white hover:bg-slate-700 active:scale-90 transition-all"
                  >-</button>
                  <div className="px-8 py-3 bg-slate-950 rounded-2xl border-2 border-white/10 min-w-[140px] text-center">
                    <div className="text-3xl font-sports italic text-amber-500">🪙 {wager}</div>
                  </div>
                  <button 
                    disabled={wager + 50 > stats.points}
                    onClick={() => setWager(prev => Math.min(stats.points, prev + 50))} 
                    className="w-12 h-12 rounded-2xl bg-slate-800 border-2 border-white/5 flex items-center justify-center font-black text-white hover:bg-slate-700 active:scale-90 transition-all disabled:opacity-20"
                  >+</button>
                </div>
                {wager > stats.points && (
                  <p className="text-red-500 font-black text-[8px] uppercase tracking-widest">INSUFFICIENT_FUNDS_FOR_WAGER</p>
                )}
              </div>
              <button 
                onClick={initiateClash} 
                disabled={wager <= 0 || stats.points < wager}
                className="w-full max-w-sm py-5 bg-white text-black font-black text-[14px] uppercase tracking-[0.3em] rounded-2xl hover:bg-amber-400 transition-all shadow-2xl active:scale-95 disabled:opacity-30"
              >ENTER_ARENA</button>
            </div>
          )}
        </div>
      )}

      {gameState === 'tactical' && (
        <div className="py-10 space-y-12 animate-in slide-in-from-bottom duration-500 flex-1 flex flex-col justify-center">
           <div className="text-center">
              <h3 className="text-2xl font-sports italic font-black text-white uppercase tracking-tighter mb-2">PHASE_1: TACTICAL_CALL</h3>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">CHOOSE YOUR SCHEME TO COUNTER THE OPPONENT</p>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { id: 'BLITZ', label: 'HEAVY_BLITZ', desc: 'CRUSHES PASS', color: 'bg-red-600', icon: '⚡' },
                { id: 'PASS', label: 'QUICK_PASS', desc: 'BEATS ZONE', color: 'bg-blue-600', icon: '🎯' },
                { id: 'ZONE', label: 'ZONE_COVER', desc: 'STOPS BLITZ', color: 'bg-emerald-600', icon: '🔒' }
              ].map(style => (
                <button
                  key={style.id}
                  onClick={() => selectStyle(style.id as BattleStyle)}
                  className={`p-8 rounded-[2.5rem] border-2 border-white/5 bg-slate-950 hover:border-white/20 transition-all group flex flex-col items-center gap-4`}
                >
                   <div className={`w-16 h-16 rounded-2xl ${style.color} flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 transition-transform`}>{style.icon}</div>
                   <div className="text-center">
                      <div className="text-sm font-sports italic font-black text-white leading-none mb-1">{style.label}</div>
                      <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{style.desc}</div>
                   </div>
                </button>
              ))}
           </div>
        </div>
      )}

      {gameState === 'momentum' && (
        <div className="py-10 space-y-16 animate-in zoom-in duration-500 flex-1 flex flex-col justify-center">
           <div className="text-center">
              <h3 className="text-2xl font-sports italic font-black text-white uppercase tracking-tighter mb-2">PHASE_2: MOMENTUM_LOCK</h3>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">STOP THE BAR IN THE GREEN ZONE FOR MASSIVE POWER MULTIPLIERS</p>
           </div>

           <div className="relative w-full max-w-2xl mx-auto h-20 bg-slate-950 rounded-[2rem] border-2 border-white/5 overflow-hidden flex items-center px-2 shadow-2xl">
              <div className="absolute inset-0 flex justify-between px-10 items-center opacity-10 pointer-events-none">
                 {[...Array(10)].map((_, i) => <div key={i} className="w-1 h-8 bg-white rounded-full" />)}
              </div>
              
              <div className="absolute left-[40%] right-[40%] h-full bg-emerald-500/20 border-x-2 border-emerald-500/30 flex items-center justify-center">
                 <div className="text-[8px] font-black text-emerald-500 uppercase tracking-[0.4em] animate-pulse">ELITE_ZONE</div>
              </div>

              <div 
                className="absolute w-4 h-12 bg-white rounded-full shadow-[0_0_20px_rgba(255,255,255,0.5)] z-30 transition-all duration-[16ms]"
                style={{ left: `${momentum}%`, transform: 'translateX(-50%)' }}
              />
           </div>

           <div className="flex justify-center">
              <button 
                onClick={lockMomentum}
                className="px-20 py-6 bg-white text-black font-black text-lg uppercase tracking-[0.4em] rounded-3xl hover:bg-emerald-400 hover:scale-105 active:scale-95 transition-all shadow-[0_15px_40px_rgba(0,0,0,0.5)]"
              >LOCK_IN</button>
           </div>
        </div>
      )}

      {gameState === 'result' && opponentCard && (
        <div className="py-10 space-y-12 animate-in zoom-in duration-500 flex-1 flex flex-col justify-center relative z-20">
           <div className="flex items-center justify-between gap-4">
              <div className="flex-1 flex flex-col items-center gap-4">
                 <div className={`w-32 h-48 bg-slate-950 border-4 rounded-3xl flex flex-col items-center justify-center transition-all duration-500 ${winner === 'user' ? 'border-emerald-500 scale-110 shadow-[0_0_50px_rgba(16,185,129,0.4)]' : 'border-white/10 opacity-30 grayscale'}`}>
                    <div className="text-5xl mb-4">{selectedCard?.image}</div>
                    <div className="text-[10px] font-black text-white uppercase">{selectedCard?.name}</div>
                    <div className="mt-2 px-2 py-0.5 bg-blue-600/20 text-[6px] font-black text-blue-400 rounded uppercase">{userStyle}</div>
                 </div>
                 <div className={`text-5xl font-sports italic font-black ${winner === 'user' ? 'text-emerald-400' : 'text-slate-600'}`}>{finalPower.user}</div>
              </div>

              <div className="text-center px-4 max-w-[200px]">
                 <div className={`text-4xl sm:text-5xl font-sports italic font-black uppercase tracking-tighter mb-4 leading-none ${winner === 'user' ? 'text-emerald-500' : winner === 'opponent' ? 'text-red-500' : 'text-slate-500'}`}>
                    {winner === 'user' ? 'VICTORY' : winner === 'opponent' ? 'DEFEATED' : 'STALEMATE'}
                 </div>
                 <div className="inline-block px-4 py-2 bg-black/40 rounded-xl border border-white/5">
                    <div className={`text-xl font-sports italic ${winner === 'user' ? 'text-emerald-400' : winner === 'opponent' ? 'text-red-400' : 'text-slate-400'}`}>
                        {winner === 'user' ? `+🪙 ${wager}` : winner === 'opponent' ? `-🪙 ${wager}` : 'REFUNDED'}
                    </div>
                 </div>
              </div>

              <div className="flex-1 flex flex-col items-center gap-4">
                 <div className={`w-32 h-48 bg-slate-950 border-4 rounded-3xl flex flex-col items-center justify-center transition-all duration-500 ${winner === 'opponent' ? 'border-red-500 scale-110 shadow-[0_0_50px_rgba(239,68,68,0.4)]' : 'border-white/10 opacity-30 grayscale'}`}>
                    <div className="text-5xl mb-4">{opponentCard.image}</div>
                    <div className="text-[10px] font-black text-white uppercase">{opponentCard.name}</div>
                    <div className="mt-2 px-2 py-0.5 bg-red-600/20 text-[6px] font-black text-red-400 rounded uppercase">{opponentStyle}</div>
                 </div>
                 <div className={`text-5xl font-sports italic font-black ${winner === 'opponent' ? 'text-red-400' : 'text-slate-600'}`}>{finalPower.opponent}</div>
              </div>
           </div>

           <div className="text-center pt-8">
              <button onClick={reset} className="px-16 py-4 bg-white text-black font-black text-[12px] uppercase tracking-widest rounded-2xl hover:bg-amber-400 transition-all shadow-xl active:scale-95">NEXT_OPPONENT</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default CardBattleGame;
