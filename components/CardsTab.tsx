
import React, { useState } from 'react';
import { UserStats, Card, CardRarity, PackType } from '../types';
import { COLLECTABLE_CARDS, PACK_TYPES } from '../constants';

interface CardsTabProps {
  stats: UserStats;
  onBuyPack: (cost: number, cards: Card[]) => void;
}

const RARITY_COLORS: Record<CardRarity, string> = {
  BRONZE: 'border-amber-900 bg-amber-950 text-amber-200',
  SILVER: 'border-slate-400 bg-slate-900 text-slate-200',
  GOLD: 'border-amber-400 bg-amber-950 text-amber-300',
  PLATINUM: 'border-blue-400 bg-slate-900 text-blue-200',
  DIAMOND: 'border-cyan-400 bg-cyan-950 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.4)]',
};

const RARITY_GLOWS: Record<CardRarity, string> = {
  BRONZE: 'shadow-[0_0_40px_rgba(120,53,15,0.6)]',
  SILVER: 'shadow-[0_0_40px_rgba(148,163,184,0.6)]',
  GOLD: 'shadow-[0_0_40px_rgba(251,191,36,0.6)]',
  PLATINUM: 'shadow-[0_0_40px_rgba(59,130,246,0.6)]',
  DIAMOND: 'shadow-[0_0_60px_rgba(34,211,238,0.8)]',
};

const CardDisplay: React.FC<{ card: Card; large?: boolean; grayscale?: boolean; silhouette?: boolean; flipped?: boolean; onClick?: () => void }> = ({ card, large, grayscale, silhouette, flipped = true, onClick }) => (
  <div 
    onClick={onClick}
    className={`
    relative border-4 rounded-[1.5rem] overflow-hidden flex flex-col transition-all duration-500 perspective-1000 group
    ${large ? 'w-64 h-96' : 'aspect-[2/3]'}
    ${onClick ? 'cursor-pointer hover:scale-105' : ''}
  `}>
    <div className={`relative w-full h-full transition-transform duration-700 transform-style-3d ${flipped ? '' : 'rotate-y-180'}`}>
      {/* Front of Card */}
      <div className={`absolute inset-0 backface-hidden flex flex-col ${grayscale ? 'bg-slate-900 border-slate-800 opacity-30 grayscale saturate-0' : silhouette ? 'bg-black border-white/20' : RARITY_COLORS[card.rarity]} ${large && !silhouette ? RARITY_GLOWS[card.rarity] : ''}`}>
        <div className="p-4 flex-1 flex flex-col">
           <div className="flex justify-between items-start mb-4">
              <span className="text-[8px] font-black tracking-widest uppercase opacity-60">{card.type}</span>
              {!grayscale && <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs">✨</div>}
           </div>
           
           <div className="flex-1 flex flex-col items-center justify-center py-4">
              <div className={`${large ? 'text-8xl' : 'text-6xl'} mb-4 drop-shadow-lg`}>{card.image}</div>
              <h4 className={`${large ? 'text-2xl' : 'text-sm'} font-sports italic font-black tracking-tighter text-center uppercase`}>
                {card.name}
              </h4>
           </div>

           <div className="mt-auto border-t border-white/10 pt-4 flex justify-between items-center">
              <div className="flex flex-col">
                 <span className="text-[7px] font-black opacity-40 uppercase tracking-widest">{card.stat}</span>
                 <span className="text-lg font-sports italic font-black leading-none">{card.value}</span>
              </div>
              {!grayscale && <div className="px-3 py-1 bg-black/30 rounded-lg text-[8px] font-black tracking-widest uppercase">{card.rarity}</div>}
           </div>
        </div>
      </div>
      {/* Back of Card */}
      <div className="absolute inset-0 backface-hidden rotate-y-180 bg-slate-900 border-4 border-white/10 flex items-center justify-center">
          <div className="w-full h-full p-6 flex flex-col items-center justify-center gap-4">
             <div className="text-5xl animate-pulse">🏈</div>
             <div className="text-[12px] font-black text-slate-500 uppercase tracking-[0.3em] text-center">BLITZ_ARENA<br/>EST. 2025</div>
          </div>
      </div>
    </div>
  </div>
);

const CardsTab: React.FC<CardsTabProps> = ({ stats, onBuyPack }) => {
  const [openingStage, setOpeningStage] = useState<'idle' | 'shaking' | 'spark' | 'reveal'>('idle');
  const [revealedCards, setRevealedCards] = useState<{card: Card, flipped: boolean}[]>([]);
  const [activePack, setActivePack] = useState<PackType | null>(null);
  const [viewMode, setViewMode] = useState<'roster' | 'binder'>('roster');

  const buyPack = (pack: PackType) => {
    if (stats.points < pack.cost || openingStage !== 'idle') return;
    setActivePack(pack);
    setOpeningStage('shaking');
    
    // Step 1: Shaking
    setTimeout(() => {
      setOpeningStage('spark');
      // Step 2: Spark/Explosion
      setTimeout(() => {
        const newCards: {card: Card, flipped: boolean}[] = [];
        for (let i = 0; i < pack.cardCount; i++) {
          const rand = Math.random() * 100;
          let cumulative = 0;
          let chosenRarity: CardRarity = 'BRONZE';
          const rarities: CardRarity[] = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND'];
          for (const r of rarities) {
            cumulative += pack.probabilities[r];
            if (rand <= cumulative) { chosenRarity = r; break; }
          }
          const matchingCards = COLLECTABLE_CARDS.filter(c => c.rarity === chosenRarity);
          newCards.push({ card: matchingCards[Math.floor(Math.random() * matchingCards.length)], flipped: false });
        }
        setRevealedCards(newCards);
        setOpeningStage('reveal');
        onBuyPack(pack.cost, newCards.map(n => n.card));
      }, 1000);
    }, 1500);
  };

  const flipCard = (idx: number) => {
    const next = [...revealedCards];
    next[idx].flipped = true;
    setRevealedCards(next);
  };

  const collectedCards = COLLECTABLE_CARDS.filter(c => stats.cards.includes(c.id));
  const allFlipped = revealedCards.length > 0 && revealedCards.every(c => c.flipped);

  return (
    <div className="space-y-12 pb-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-sports italic font-black text-white tracking-tighter uppercase leading-tight">ROSTER_MARKET</h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] mt-2">Elite Talent Acquisition ● Limited Edition Packs</p>
        </div>
        <div className="flex bg-slate-900 p-1.5 rounded-2xl border border-white/5">
          <button onClick={() => setViewMode('roster')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'roster' ? 'bg-white text-black shadow-lg' : 'text-slate-500 hover:text-white'}`}>MARKET</button>
          <button onClick={() => setViewMode('binder')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'binder' ? 'bg-white text-black shadow-lg' : 'text-slate-500 hover:text-white'}`}>BINDER</button>
        </div>
      </div>

      {viewMode === 'roster' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PACK_TYPES.map(pack => (
            <button
              key={pack.id}
              onClick={() => buyPack(pack)}
              disabled={stats.points < pack.cost || openingStage !== 'idle'}
              className="group relative bg-slate-900/50 border border-white/5 rounded-3xl p-8 text-left transition-all hover:border-white/20 hover:bg-slate-800 active:scale-95 disabled:opacity-50 overflow-hidden shadow-xl"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex justify-between items-start mb-6">
                <div className="text-4xl group-hover:scale-110 transition-transform">📦</div>
                <div className="text-amber-500 font-sports italic text-lg">🪙 {pack.cost}</div>
              </div>
              <h4 className="text-white font-black text-[12px] uppercase tracking-[0.2em] mb-3" style={{ color: pack.color }}>{pack.name}</h4>
              <p className="text-slate-500 text-[10px] font-bold uppercase leading-relaxed">{pack.description}</p>
              <div className="mt-8 h-1 bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-white/20 transition-all duration-500" style={{ width: stats.points >= pack.cost ? '100%' : `${(stats.points / pack.cost) * 100}%` }} />
              </div>
            </button>
          ))}
        </div>
      )}

      {openingStage !== 'idle' && (
        <div className="fixed inset-0 z-[200] bg-black flex items-center justify-center p-6 backdrop-blur-3xl animate-in fade-in duration-500">
           {openingStage === 'spark' && (
             <div className="absolute inset-0 z-[201] flex items-center justify-center">
                <div className="w-1 h-1 bg-white rounded-full animate-ping scale-[100]" />
                <div className="absolute inset-0 bg-white animate-flash pointer-events-none" />
             </div>
           )}

           <div className="text-center w-full max-w-6xl relative z-[202]">
              {openingStage === 'shaking' && (
                <div className="space-y-12 animate-in zoom-in duration-300">
                   <div className="w-64 h-80 bg-slate-800 border-4 border-white/20 rounded-[2.5rem] mx-auto relative overflow-hidden shadow-[0_0_80px_rgba(255,255,255,0.1)] animate-shake">
                      <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/20" />
                      <div className="absolute inset-0 flex items-center justify-center text-8xl drop-shadow-2xl">🏈</div>
                      <div className="absolute bottom-10 left-0 w-full text-[10px] font-black text-white/40 tracking-[0.5em] uppercase">ROSTER_SYNC</div>
                   </div>
                   <div className="font-sports italic font-black text-white text-2xl tracking-tighter animate-pulse uppercase">BREACHING_FIREWALL...</div>
                </div>
              )}

              {openingStage === 'reveal' && (
                <div className="space-y-12 animate-in zoom-in duration-700">
                   <div className="flex flex-col items-center mb-8">
                      <div className="text-[11px] font-black text-amber-500 uppercase tracking-[0.6em] mb-4">DEPLOYING_ELITE_ASSETS</div>
                      <div className="h-px w-32 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
                   </div>
                   <div className="flex flex-wrap justify-center gap-8">
                      {revealedCards.map((rc, i) => (
                        <div key={i} className="animate-in fade-in slide-in-from-bottom duration-700" style={{ animationDelay: `${i * 150}ms` }}>
                          <CardDisplay card={rc.card} large flipped={rc.flipped} onClick={() => flipCard(i)} />
                        </div>
                      ))}
                   </div>
                   {allFlipped && (
                     <div className="pt-10">
                        <button onClick={() => {setOpeningStage('idle'); setRevealedCards([]);}} className="px-16 py-5 bg-white text-black font-black text-sm uppercase tracking-[0.4em] rounded-2xl hover:bg-amber-400 transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] animate-in fade-in slide-in-from-top duration-1000">SECURE_TO_BINDER</button>
                     </div>
                   )}
                </div>
              )}
           </div>
        </div>
      )}

      <div className="pt-16 border-t border-white/5">
        <div className="flex items-center justify-between mb-10">
          <div className="space-y-1">
             <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.5em]">{viewMode === 'roster' ? 'GLOBAL_MARKET' : 'COLLECTION_BINDER'}</h3>
             <div className="text-[9px] font-bold text-slate-700 uppercase tracking-widest">{collectedCards.length} / {COLLECTABLE_CARDS.length} CARDS SECURED</div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
          {viewMode === 'roster' ? (
            collectedCards.map(card => <CardDisplay key={card.id} card={card} />)
          ) : (
            COLLECTABLE_CARDS.map(card => (
              <CardDisplay key={card.id} card={card} grayscale={!stats.cards.includes(card.id)} />
            ))
          )}
        </div>
      </div>

      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-8px) rotate(-2deg); } 40% { transform: translateX(8px) rotate(2deg); } 60% { transform: translateX(-6px) rotate(-1deg); } 80% { transform: translateX(6px) rotate(1deg); } }
        @keyframes flash { 0% { opacity: 0; } 50% { opacity: 1; } 100% { opacity: 0; } }
        .animate-shake { animation: shake 0.25s infinite; }
        .animate-flash { animation: flash 0.4s ease-out forwards; }
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

export default CardsTab;
