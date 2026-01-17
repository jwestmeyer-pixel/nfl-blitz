
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GameSituation, PlayResult, PlayType, UserStats, ShopItem, Poll, UniformSet, Card, CustomJersey, CustomHelmet, GamePreview } from './types';
import { INITIAL_STATS, PLAY_OPTIONS, DAILY_OPINION_LIMIT, DAILY_UNIFORM_LIMIT, SHOP_ITEMS, OPINION_REWARD, UNIFORM_REWARD, COLLECTABLE_CARDS, SHELF_UPGRADES, DIVISIONS } from './constants';
import { checkLiveGames, checkPlayResult, generateLoungeContent, fetchGamePreviews } from './services/geminiService';
import TrophyShelf from './components/TrophyShelf';
import Shop from './components/Shop';
import FieldGoalGame from './components/FieldGoalGame';
import ReactionGame from './components/ReactionGame';
import QBReactions from './components/QBReactions';
import RouteRunner from './components/RouteRunner';
import TackleDrill from './components/TackleDrill';
import FieldGeneral from './components/FieldGeneral';
import CardsTab from './components/CardsTab';
import JerseyCustomizer from './components/JerseyCustomizer';
import CollegeTab from './components/CollegeTab';
import CardBattleGame from './components/CardBattleGame';
import GamePreviewCard from './components/GamePreviewCard';

const SAVE_KEY = 'nfl_blitz_predictor_save_v2';

const App: React.FC = () => {
  const [stats, setStats] = useState<UserStats>(INITIAL_STATS);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [showSync, setShowSync] = useState(false);

  const [situation, setSituation] = useState<GameSituation | null>(null);
  const [gamePreviews, setGamePreviews] = useState<GamePreview[]>([]);
  const [lastResult, setLastResult] = useState<(PlayResult & { sources?: any[] }) | null>(null);
  const [prediction, setPrediction] = useState<PlayType | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRealLive, setIsRealLive] = useState(false);
  const [processingPlay, setProcessingPlay] = useState(false);
  const [view, setView] = useState<'game' | 'shop' | 'cards' | 'custom' | 'college' | 'battle' | 'season' | 'previews'>('game');
  const [tickerMessage, setTickerMessage] = useState("SCANNING BROADCAST CHANNELS...");
  const [lastRefreshTime, setLastRefreshTime] = useState(0);

  const [isShelfEditMode, setIsShelfEditMode] = useState(false);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number | null>(null);

  const [polls, setPolls] = useState<Poll[]>([]);
  const [uniformMatchups, setUniformMatchups] = useState<UniformSet[]>([]);
  const [miniGameFeedback, setMiniGameFeedback] = useState<string | null>(null);

  // --- CARD BUFF COMPUTATION ---
  const activeBuffs = useMemo(() => {
    const buffs: Record<string, boolean> = {
      qb: stats.cards.some(c => c.includes('brady') || c.includes('mahomes') || c.includes('manning') || c.includes('stroud')),
      wr: stats.cards.some(c => c.includes('rice') || c.includes('jefferson') || c.includes('kelce') || c.includes('moss') || c.includes('hill')),
      kicker: stats.cards.some(c => c.includes('purdy') || c.includes('stroud') || c.includes('tucker') || c.includes('butker')), 
      speed: stats.cards.some(c => c.includes('sanders') || c.includes('jackson') || c.includes('hill')),
      defense: stats.cards.some(c => c.includes('lewis') || c.includes('donald') || c.includes('parsons') || c.includes('sauce')),
    };
    return buffs;
  }, [stats.cards]);

  // --- PERSISTENCE ---
  useEffect(() => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setStats({ ...INITIAL_STATS, ...parsed });
      } catch (e) {
        console.error("Save load failed", e);
      }
    }
    setIsDataLoaded(true);
  }, []);

  useEffect(() => {
    if (isDataLoaded) {
      localStorage.setItem(SAVE_KEY, JSON.stringify(stats));
    }
  }, [stats, isDataLoaded]);

  // Division Logic
  const currentDivision = useMemo(() => {
    let div = DIVISIONS[0];
    for (const d of DIVISIONS) {
      if (stats.xp >= d.xpRequired) div = d;
      else break;
    }
    return div;
  }, [stats.xp]);

  const nextDivision = useMemo(() => {
    return DIVISIONS.find(d => d.level === currentDivision.level + 1) || null;
  }, [currentDivision]);

  // Combined Multiplier
  const totalMultiplier = useMemo(() => {
    const gearMult = Object.values(stats.equipped).reduce<number>((acc, itemId) => {
      if (!itemId) return acc;
      const item = SHOP_ITEMS.find(i => i.id === itemId);
      return acc + (item?.multiplier || 0);
    }, 1);

    return gearMult * currentDivision.multiplier;
  }, [stats.equipped, currentDivision]);

  useEffect(() => {
    const today = new Date().toDateString();
    if (stats.lastResetDate !== today) {
      setStats(prev => ({
        ...prev,
        dailyOpinionsCount: 0,
        dailyUniformsCount: 0,
        dailyScoutingSpent: 0,
        lastResetDate: today
      }));
    }
  }, [stats.lastResetDate]);

  const fetchLiveGame = useCallback(async (force = false) => {
    const now = Date.now();
    if (force && now - lastRefreshTime < 10000) {
      setTickerMessage("SATELLITE CALIBRATING... PLEASE WAIT.");
      return;
    }
    setLoading(true);
    if (force) setLastRefreshTime(now);
    try {
      const liveCheck = await checkLiveGames(force);
      if (liveCheck.isLive && liveCheck.situation) {
        setIsRealLive(true);
        setSituation(liveCheck.situation);
        setTickerMessage(`LIVE NFL ACTION: ${liveCheck.situation.possession.toUpperCase()} ON THE FIELD...`);
        setView('game');
      } else {
        setIsRealLive(false);
        setSituation(null);
        setTickerMessage("STADIUMS ARE QUIET. FETCHING GAME PREVIEWS...");
        const previews = await fetchGamePreviews();
        setGamePreviews(previews);
        loadLoungeContent();
      }
    } catch (error) {
      setIsRealLive(false);
      loadLoungeContent();
    } finally {
      setLoading(false);
    }
  }, [lastRefreshTime]);

  const loadLoungeContent = async () => {
    try {
      const content = await generateLoungeContent();
      setPolls(content.polls);
      setUniformMatchups(content.uniforms);
    } catch (e) {
      console.error("Failed to load lounge content", e);
    }
  };

  useEffect(() => { fetchLiveGame(); }, [fetchLiveGame]);

  const handlePredict = async (p: PlayType) => {
    if (!situation || processingPlay) return;
    setPrediction(p);
    setProcessingPlay(true);
    setTickerMessage(`LOCKING PREDICTION: ${p}... ANALYZING BROADCAST...`);
    try {
      const result = await checkPlayResult(situation, p);
      setLastResult(result);
      if (result.actualPlay === p) {
        const basePoints = PLAY_OPTIONS.find(opt => opt.id === p)?.points || 100;
        const streakBonus = (1 + (stats.predictionStreak * 0.1));
        const pointsWon = Math.round(basePoints * streakBonus * totalMultiplier);
        setStats(prev => ({ ...prev, points: prev.points + pointsWon, correctPredictions: prev.correctPredictions + 1, predictionStreak: prev.predictionStreak + 1, xp: prev.xp + 250 }));
      } else {
        setStats(prev => ({ ...prev, predictionStreak: 0, xp: prev.xp + 25 }));
      }
      setTimeout(async () => { fetchLiveGame(); setLastResult(null); setPrediction(null); setProcessingPlay(false); }, 5000);
    } catch (error) { setProcessingPlay(false); }
  };

  const completeMiniGame = (reward: number, message: string, xp: number = 50) => {
    const finalReward = Math.round(reward * totalMultiplier);
    setStats(prev => ({ ...prev, points: prev.points + finalReward, xp: prev.xp + xp }));
    setMiniGameFeedback(`${message} +${finalReward} 🪙 (+${xp} XP)`);
    setTimeout(() => setMiniGameFeedback(null), 2000);
  };

  const handleHardReset = () => {
    if (confirm("THIS WILL DELETE ALL CAREER PROGRESS, COINS, AND ITEMS. ARE YOU SURE?")) {
      localStorage.removeItem(SAVE_KEY);
      setStats(INITIAL_STATS);
      setView('game');
    }
  };

  const handlePlaceOnShelf = (itemId: string | null) => {
    if (activeSlotIndex === null) return;
    const newSlots = [...stats.shelf.slots];
    newSlots[activeSlotIndex] = itemId;
    setStats(prev => ({ ...prev, shelf: { ...prev.shelf, slots: newSlots } }));
    setActiveSlotIndex(null);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-amber-500/30 overflow-x-hidden custom-scrollbar pb-10">
      {/* Slot Selection Modal */}
      {activeSlotIndex !== null && (
        <div className="fixed inset-0 z-[1000] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="bg-slate-900 border border-white/10 p-10 rounded-[3rem] w-full max-w-2xl shadow-2xl space-y-8 animate-in zoom-in-95 duration-300">
             <div className="flex justify-between items-start">
                <div>
                   <h2 className="text-3xl font-sports italic font-black text-white uppercase tracking-tighter">SELECT_DISPLAY_ITEM</h2>
                   <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Slot #{activeSlotIndex + 1}</p>
                </div>
                <button onClick={() => setActiveSlotIndex(null)} className="text-slate-500 hover:text-white font-black text-xl">✕</button>
             </div>
             <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                <button onClick={() => handlePlaceOnShelf(null)} className="p-6 rounded-2xl border-2 border-dashed border-white/5 hover:border-red-500/50 flex flex-col items-center justify-center gap-2 transition-all">
                   <div className="text-2xl opacity-40">🗑️</div>
                   <div className="text-[10px] font-black text-slate-600 uppercase">CLEAR SLOT</div>
                </button>
                {stats.inventory.map(itemId => {
                   const item = SHOP_ITEMS.find(i => i.id === itemId);
                   if (!item || ['shelf_style', 'pants', 'accessory'].includes(item.category)) return null;
                   const isPlaced = stats.shelf.slots.includes(itemId);
                   return (
                     <button key={itemId} disabled={isPlaced} onClick={() => handlePlaceOnShelf(itemId)} className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-3 ${isPlaced ? 'bg-white/5 border-white/10 opacity-30 cursor-not-allowed' : 'bg-slate-800 border-white/5 hover:border-amber-500 hover:scale-[1.05]'}`}>
                        <div className="text-4xl drop-shadow-lg">{item.image || (item.category === 'helmet' ? '🪖' : '👕')}</div>
                        <div className="text-[9px] font-black text-white uppercase text-center">{item.name}</div>
                     </button>
                   );
                })}
                {stats.cards.map(cardId => {
                  const card = COLLECTABLE_CARDS.find(c => c.id === cardId);
                  if (!card) return null;
                  const isPlaced = stats.shelf.slots.includes(cardId);
                  return (
                     <button key={cardId} disabled={isPlaced} onClick={() => handlePlaceOnShelf(cardId)} className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-3 ${isPlaced ? 'bg-white/5 border-white/10 opacity-30 cursor-not-allowed' : 'bg-slate-800 border-white/5 hover:border-blue-500 hover:scale-[1.05]'}`}>
                        <div className="text-4xl drop-shadow-lg">{card.image}</div>
                        <div className="text-[9px] font-black text-white uppercase text-center">{card.name}</div>
                     </button>
                  );
                })}
             </div>
          </div>
        </div>
      )}

      {/* Ticker */}
      <div className="bg-slate-950 border-b border-white/5 py-1 overflow-hidden whitespace-nowrap z-[100] relative">
        <div className="animate-marquee inline-block text-[10px] font-black text-white/40 tracking-[0.3em] uppercase">
          {tickerMessage} &nbsp;&nbsp;&nbsp;&nbsp; {currentDivision.name} &nbsp;&nbsp;&nbsp;&nbsp; MULT: x{totalMultiplier.toFixed(2)} &nbsp;&nbsp;&nbsp;&nbsp; {tickerMessage}
        </div>
      </div>

      <header className="sticky top-0 z-50 bg-[#020617]/90 backdrop-blur-xl border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-10">
          <div className="flex items-center gap-4 shrink-0">
             <div className="cursor-pointer group" onClick={() => setView('game')}>
                <div className="bg-white text-black font-sports px-4 py-1.5 rounded-xl text-3xl italic font-black group-hover:bg-amber-500 transition-colors">BLITZ</div>
             </div>
          </div>

          <div className="flex-1 max-w-lg hidden md:block">
            <div className="flex justify-between items-end mb-1.5 px-1">
              <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: currentDivision.color }}>{currentDivision.name}</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                {nextDivision ? `${stats.xp} / ${nextDivision.xpRequired} XP` : 'MAX_LEVEL'}
              </span>
            </div>
            <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
              <div 
                className="h-full transition-all duration-700"
                style={{ 
                  backgroundColor: currentDivision.color, 
                  width: nextDivision ? `${(stats.xp / nextDivision.xpRequired) * 100}%` : '100%' 
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-8 shrink-0">
            <div className="flex flex-col items-end">
              <span className="text-[9px] uppercase font-black text-slate-500 tracking-widest leading-none mb-1">CASH_RESERVE</span>
              <span className="text-xl font-sports text-amber-500 leading-tight italic">🪙 {stats.points.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </header>

      <nav className="sticky top-[73px] z-40 bg-slate-950/80 backdrop-blur-md border-b border-white/5 px-6 py-2 overflow-x-auto flex justify-center gap-1 custom-scrollbar">
          {[ 
            { id: 'game', label: 'FIELD', icon: '🏟️' }, 
            { id: 'previews', label: 'PREVIEW', icon: '📽️' },
            { id: 'college', label: 'COMBINE', icon: '🎓' },
            { id: 'season', label: 'SEASON', icon: '🏆' },
            { id: 'battle', label: 'BATTLE', icon: '⚔️' },
            { id: 'shop', label: 'VAULT', icon: '🏦' }, 
            { id: 'custom', label: 'STUDIO', icon: '🎨' }, 
            { id: 'cards', label: 'CARDS', icon: '🃏' }, 
          ].map(tab => (
            <button key={tab.id} onClick={() => setView(tab.id as any)} className={`px-5 py-2.5 rounded-xl flex items-center gap-2 text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${view === tab.id ? 'bg-white text-black shadow-lg scale-105' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}>
              <span className="text-base">{tab.icon}</span>
              <span className="hidden lg:inline">{tab.label}</span>
            </button>
          ))}
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-9 space-y-10">
          {miniGameFeedback && (
            <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] bg-white text-black px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl animate-in slide-in-from-top duration-300">
               {miniGameFeedback}
            </div>
          )}

          {view === 'game' && (
            <div className="space-y-10 animate-in fade-in duration-500">
              {isRealLive && situation ? (
                <div className="bg-slate-900 border-4 border-amber-500 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden text-center">
                  <div className="absolute top-0 left-0 w-full h-1 bg-amber-500 animate-pulse" />
                  <div className="text-[10px] font-black text-amber-500 uppercase tracking-[0.5em] mb-6">LIVE_FEED_ESTABLISHED</div>
                  
                  <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 mb-10">
                     <div className="text-center">
                        <div className="text-7xl font-sports italic font-black text-white">{situation.score.away} - {situation.score.home}</div>
                        <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-2">{situation.possession.toUpperCase()} BALL ● Q{situation.quarter} ● {situation.timeRemaining}</div>
                     </div>
                  </div>

                  <div className="bg-slate-950/80 rounded-2xl p-6 mb-10 border border-white/5 inline-block mx-auto">
                    <p className="text-2xl font-sports italic text-white uppercase tracking-tighter">{situation.down} & {situation.distance} @ {situation.yardLine}</p>
                    <p className="text-[10px] font-bold text-slate-500 uppercase mt-2">{situation.context}</p>
                  </div>

                  {lastResult ? (
                    <div className="bg-white text-black p-8 rounded-[2rem] animate-in zoom-in duration-300">
                       <h3 className="text-4xl font-sports italic font-black uppercase mb-2">{lastResult.actualPlay}</h3>
                       <p className="font-black text-xs uppercase tracking-widest">{lastResult.description}</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {PLAY_OPTIONS.map(opt => (
                        <button
                          key={opt.id}
                          disabled={processingPlay}
                          onClick={() => handlePredict(opt.id)}
                          className={`group p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-2 ${opt.color} ${prediction === opt.id ? 'scale-105 border-white shadow-2xl' : 'border-white/5 opacity-80 hover:opacity-100'}`}
                        >
                           <span className="text-4xl group-hover:scale-110 transition-transform">{opt.icon}</span>
                           <span className="text-[10px] font-black text-white uppercase tracking-widest">{opt.label}</span>
                           <span className="text-[8px] font-black text-white/50">{opt.points} 🪙</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-900 border border-white/5 rounded-[3rem] p-12 text-center">
                  <div className="text-6xl mb-6">📡</div>
                  <h3 className="text-3xl font-sports italic font-black text-white tracking-tighter uppercase mb-4">AWAITING_KICKOFF</h3>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">Broadcast schedules are syncing. Sharpen your skills in the Combine while you wait.</p>
                  <button onClick={() => fetchLiveGame(true)} className="mt-8 px-10 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-amber-500 transition-all">SCAN FOR GAMES</button>
                </div>
              )}

              <div className="bg-slate-900 border border-white/5 rounded-[3rem] p-10 relative overflow-hidden">
                <div className="flex justify-between items-start mb-12">
                  <h2 className="text-4xl font-sports italic font-black text-white tracking-tighter uppercase">BLITZ_ARENA</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FieldGoalGame onSuccess={(r) => completeMiniGame(r, "GOAL_GOOD", 100)} buffActive={activeBuffs.kicker} />
                  <ReactionGame onSuccess={(r, time) => completeMiniGame(r, `REACTION_${time}ms`, 100)} disabled={false} />
                  <QBReactions onSuccess={(r) => completeMiniGame(r, "ACCURACY_CHECK", 150)} disabled={false} />
                  <RouteRunner onSuccess={(r) => completeMiniGame(r, "ROUTE_SYNCED", 200)} />
                  <TackleDrill onSuccess={(r) => completeMiniGame(r, "DEFENSIVE_HOLD", 150)} />
                  <FieldGeneral onSuccess={(r) => completeMiniGame(r, "PLAY_MEMORIZED", 250)} />
                </div>
              </div>
            </div>
          )}

          {view === 'previews' && (
            <div className="space-y-8 animate-in fade-in duration-500">
               <div className="flex justify-between items-center mb-6">
                 <div>
                    <h2 className="text-4xl font-sports italic font-black text-white tracking-tighter uppercase leading-none">UPCOMING_INTEL</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-[10px] mt-3">Tactical Breakdowns ● Countdown to Kickoff</p>
                 </div>
                 <button onClick={() => fetchLiveGame(true)} className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-slate-500 hover:text-white transition-all">REFRESH</button>
               </div>
               {loading ? (
                 <div className="bg-slate-900 border border-white/5 p-20 rounded-[3rem] flex flex-col items-center justify-center space-y-6">
                    <div className="w-12 h-12 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">SYNCING_SATELLITE_FEED...</div>
                 </div>
               ) : (
                 <div className="grid grid-cols-1 gap-8">
                    {gamePreviews.map(preview => (
                      <GamePreviewCard key={preview.id} preview={preview} />
                    ))}
                 </div>
               )}
            </div>
          )}

          {view === 'college' && <CollegeTab stats={stats} onEarn={(amt) => completeMiniGame(amt, "DRILL_SECURED", 150)} onUpdateScouting={(amt) => setStats(prev => ({ ...prev, points: prev.points - amt, dailyScoutingSpent: prev.dailyScoutingSpent + amt }))} />}
          
          {view === 'season' && (
            <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
               <div className="bg-slate-900 border border-white/5 p-12 rounded-[3.5rem] space-y-12 shadow-xl">
                  <div className="text-center">
                    <h2 className="text-5xl font-sports italic font-black text-white tracking-tighter uppercase mb-2">CAREER_RANKINGS</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-[10px]">Division Mastery ● Global Multipliers</p>
                  </div>
                  <div className="space-y-4">
                    {DIVISIONS.map(div => {
                      const isUnlocked = stats.xp >= div.xpRequired;
                      const isCurrent = currentDivision.level === div.level;
                      return (
                        <div key={div.level} className={`p-8 rounded-[2.5rem] border flex items-center justify-between transition-all ${isCurrent ? 'bg-white/5 border-amber-500 scale-102 shadow-2xl' : isUnlocked ? 'bg-slate-950 border-white/10 opacity-70' : 'bg-slate-950 border-white/5 opacity-30'}`}>
                           <div className="flex items-center gap-6">
                              <div className="text-4xl" style={{ color: div.color }}>{div.level === 5 ? '👑' : '🎖️'}</div>
                              <div>
                                 <h4 className="text-xl font-sports italic font-black text-white">{div.name}</h4>
                                 <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{isUnlocked ? 'AUTHORIZED' : `REQUIRED: ${div.xpRequired} XP`}</p>
                              </div>
                           </div>
                           <div className="text-right">
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">XP_BOOST</div>
                              <div className="text-2xl font-sports italic" style={{ color: div.color }}>x{div.multiplier.toFixed(2)}</div>
                           </div>
                        </div>
                      );
                    })}
                  </div>
               </div>
            </div>
          )}

          {view === 'battle' && <CardBattleGame stats={stats} onBattleResult={(a) => {
            setStats(prev => ({ ...prev, points: prev.points + a, xp: prev.xp + (a > 0 ? 500 : 50) }));
            setMiniGameFeedback(a > 0 ? `BATTLE_WIN! +${a} 🪙` : `BATTLE_LOSS! ${a} 🪙`);
          }} />}
          
          {view === 'shop' && (
            <div className="space-y-8 animate-in zoom-in-95 duration-300">
              <div className="bg-slate-900 border border-white/5 p-10 rounded-[3rem] shadow-xl">
                <Shop stats={stats} onPurchase={(item) => {
                   if (stats.points >= item.price && !stats.inventory.includes(item.id)) {
                     setStats(prev => ({ ...prev, points: prev.points - item.price, inventory: [...prev.inventory, item.id], xp: prev.xp + 100 }));
                   }
                }} onEquip={(item) => {
                   if (item.category === 'shelf_style') {
                     setStats(prev => ({ ...prev, shelf: { ...prev.shelf, styleId: item.id } }));
                   } else {
                     setStats(prev => ({ ...prev, equipped: { ...prev.equipped, [item.category]: item.id } }));
                   }
                }} />
              </div>
              <div className="bg-red-950/20 border border-red-500/20 p-8 rounded-[2.5rem] flex items-center justify-between">
                 <div>
                    <h4 className="text-lg font-black text-white italic uppercase tracking-tighter">TERMINATE_STATS</h4>
                    <p className="text-[9px] font-black text-slate-500 uppercase">Wipe all local career data</p>
                 </div>
                 <button onClick={handleHardReset} className="px-8 py-3 bg-red-600 text-white font-black text-[10px] uppercase rounded-xl hover:bg-red-500 transition-all">HARD_RESET</button>
              </div>
            </div>
          )}
          
          {view === 'custom' && <JerseyCustomizer stats={stats} onUpdateJersey={(custom) => setStats(prev => ({ ...prev, customJersey: custom }))} onUpdateHelmet={(custom) => setStats(prev => ({ ...prev, customHelmet: custom }))} />}
          {view === 'cards' && <CardsTab stats={stats} onBuyPack={(cost, newCards) => {
            setStats(prev => ({ 
              ...prev, 
              points: prev.points - cost, 
              xp: prev.xp + 200,
              cards: [...new Set([...prev.cards, ...newCards.map(c => c.id)])] 
            }));
          }} />}
        </div>

        <div className="lg:col-span-3 space-y-8">
          <section className="bg-slate-900 border border-white/5 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-8 relative z-20">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">HALL_OF_FAME</h3>
              <button onClick={() => setIsShelfEditMode(!isShelfEditMode)} className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${isShelfEditMode ? 'bg-amber-500 text-black' : 'bg-white/5 text-slate-400'}`}>
                {isShelfEditMode ? 'SAVE' : 'EDIT'}
              </button>
            </div>
            <TrophyShelf 
              stats={stats} 
              isEditing={isShelfEditMode} 
              onSlotClick={(idx) => setActiveSlotIndex(idx)} 
              onUpgrade={() => {
                const nextLevel = stats.shelf.level + 1;
                const upgrade = SHELF_UPGRADES.find(u => u.level === nextLevel);
                if (!upgrade || stats.points < upgrade.cost) return;
                const newSlots = [...stats.shelf.slots];
                while (newSlots.length < upgrade.slots) newSlots.push(null);
                setStats(prev => ({
                  ...prev,
                  points: prev.points - upgrade.cost,
                  xp: prev.xp + 500,
                  shelf: { ...prev.shelf, level: nextLevel, slots: newSlots }
                }));
              }}
            />
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;
