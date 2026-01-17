
import React, { useState } from 'react';
import { UserStats, Card, CardRarity, ShopItem } from '../types';
import { SHOP_ITEMS, COLLECTABLE_CARDS, SHELF_UPGRADES } from '../constants';
import PixelIcon from './PixelIcon';

interface TrophyShelfProps {
  stats: UserStats;
  onSlotClick?: (slotIndex: number) => void;
  onUpgrade?: () => void;
  isEditing?: boolean;
}

const RARITY_MAP: Record<CardRarity, string> = {
  BRONZE: '#92400e',
  SILVER: '#94a3b8',
  GOLD: '#fbbf24',
  PLATINUM: '#60a5fa',
  DIAMOND: '#22d3ee',
};

const TrophyShelf: React.FC<TrophyShelfProps> = ({ stats, onSlotClick, onUpgrade, isEditing }) => {
  const [inspectItem, setInspectItem] = useState<{ id: string, slot: number } | null>(null);
  const [inspectView, setInspectView] = useState<'front' | 'back'>('front');

  const shelfStyle = SHOP_ITEMS.find(i => i.id === stats.shelf.styleId) || SHOP_ITEMS.find(i => i.id === 's_wood')!;
  const currentUpgrade = SHELF_UPGRADES.find(u => u.level === stats.shelf.level);
  const nextUpgrade = SHELF_UPGRADES.find(u => u.level === stats.shelf.level + 1);

  const handleItemInteraction = (id: string | null, slotIndex: number) => {
    if (isEditing) {
      onSlotClick?.(slotIndex);
    } else if (id) {
      setInspectItem({ id, slot: slotIndex });
    }
  };

  const renderSlot = (id: string | null, slotIndex: number, tier: number) => {
    const item = id ? SHOP_ITEMS.find(i => i.id === id) : null;
    const card = !item && id ? COLLECTABLE_CARDS.find(c => c.id === id) : null;
    const isCustomJersey = item?.id === 'j_custom';
    
    // Perspective logic based on tier depth
    const scale = tier === 0 ? 'scale-100' : tier === 1 ? 'scale-[0.92]' : tier === 2 ? 'scale-[0.85]' : 'scale-[0.78]';
    const opacity = tier === 0 ? 'opacity-100' : tier === 1 ? 'opacity-90' : tier === 2 ? 'opacity-75' : 'opacity-60';

    return (
      <div key={slotIndex} className={`relative group/slot flex flex-col items-center justify-end h-32 ${scale} ${opacity} transition-all duration-500`}>
        {/* Spotlight Effect */}
        <div className="absolute top-0 w-24 h-40 bg-gradient-to-b from-white/10 to-transparent blur-2xl opacity-0 group-hover/slot:opacity-100 transition-opacity pointer-events-none" />
        
        <button
          onClick={() => handleItemInteraction(id, slotIndex)}
          className={`relative z-10 w-full h-full flex flex-col items-center justify-end pb-4 transition-all ${
            isEditing ? 'cursor-pointer hover:scale-110' : id ? 'cursor-zoom-in hover:-translate-y-2' : 'cursor-default'
          }`}
        >
          {id ? (
            <div className="relative animate-in zoom-in duration-500">
              <div className={`relative ${item?.specialEffect === 'glow' || card?.rarity === 'DIAMOND' ? 'animate-pulse' : ''}`}>
                <PixelIcon 
                  type={card ? 'card' : item!.category === 'trophy' ? (item!.id.includes('ball') ? 'ball' : 'trophy') : item!.category} 
                  color={isCustomJersey ? stats.customJersey.primaryColor : (card ? '#ffffff' : item!.color)} 
                  secondaryColor={isCustomJersey ? stats.customJersey.secondaryColor : item?.secondaryColor}
                  numberColor={isCustomJersey ? stats.customJersey.numberColor : undefined}
                  collarColor={isCustomJersey ? stats.customJersey.collarColor : undefined}
                  pattern={isCustomJersey ? stats.customJersey.pattern : undefined}
                  number={isCustomJersey ? stats.customJersey.number : undefined}
                  rarityColor={card ? RARITY_MAP[card.rarity] : undefined}
                  size={tier === 0 ? 56 : tier === 1 ? 52 : 48}
                />
              </div>
              <div className="w-12 h-2 bg-black/60 blur-sm rounded-full mx-auto mt-2" />
            </div>
          ) : isEditing ? (
            <div className="w-12 h-12 border-2 border-dashed border-white/10 rounded-full flex items-center justify-center text-white/20 font-sports text-xl hover:border-amber-500/50 hover:text-amber-500 transition-all">+</div>
          ) : null}
        </button>
      </div>
    );
  };

  const getInspectContent = () => {
    if (!inspectItem) return null;
    const item = SHOP_ITEMS.find(i => i.id === inspectItem.id);
    const card = !item ? COLLECTABLE_CARDS.find(c => c.id === inspectItem.id) : null;
    const isCustomJersey = item?.id === 'j_custom';

    return (
      <div className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in duration-300">
        <div className="relative bg-slate-900/50 border border-white/10 p-12 rounded-[4rem] w-full max-w-4xl shadow-[0_0_100px_rgba(0,0,0,0.5)] flex flex-col md:flex-row gap-12 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.1),transparent_70%)] pointer-events-none" />
          <button onClick={() => setInspectItem(null)} className="absolute top-8 right-8 w-12 h-12 bg-white/5 rounded-full flex items-center justify-center text-white/40 hover:text-white transition-all z-50">✕</button>

          <div className="flex-1 flex flex-col items-center justify-center space-y-8 relative">
            <div className="bg-white/5 px-4 py-1.5 rounded-full text-[8px] font-black text-amber-500 uppercase tracking-widest border border-amber-500/20">
               HOF_TIER_{stats.shelf.level}_CERTIFIED
            </div>
            {isCustomJersey && (
              <div className="flex bg-white/5 p-1 rounded-xl">
                <button onClick={() => setInspectView('front')} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest ${inspectView === 'front' ? 'bg-white text-black' : 'text-white/40'}`}>FRONT</button>
                <button onClick={() => setInspectView('back')} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest ${inspectView === 'back' ? 'bg-white text-black' : 'text-white/40'}`}>BACK</button>
              </div>
            )}
            <div className="scale-150 drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)] animate-in zoom-in duration-500">
              <PixelIcon 
                type={card ? 'card' : item!.category === 'trophy' ? (item!.id.includes('ball') ? 'ball' : 'trophy') : item!.category} 
                color={isCustomJersey ? stats.customJersey.primaryColor : (card ? '#ffffff' : item!.color)} 
                secondaryColor={isCustomJersey ? stats.customJersey.secondaryColor : item?.secondaryColor}
                numberColor={isCustomJersey ? stats.customJersey.numberColor : undefined}
                collarColor={isCustomJersey ? stats.customJersey.collarColor : undefined}
                pattern={isCustomJersey ? stats.customJersey.pattern : undefined}
                number={isCustomJersey ? stats.customJersey.number : undefined}
                rarityColor={card ? RARITY_MAP[card.rarity] : undefined}
                size={160}
                isBack={inspectView === 'back'}
                name={isCustomJersey ? stats.customJersey.name : undefined}
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center space-y-8 relative z-10">
            <div>
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] mb-2">LEGACY_ARTIFACT_SCAN</div>
              <h2 className="text-5xl font-sports italic font-black text-white tracking-tighter uppercase leading-none">{card ? card.name : item!.name}</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                  <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">MARKET_VALUE</div>
                  <div className="text-amber-500 font-sports italic text-xl">🪙 {card ? 'PRICELSS' : item!.price.toLocaleString()}</div>
               </div>
               <div className="col-span-2 bg-white/5 p-6 rounded-3xl border border-white/5">
                  <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">TECHNICAL_SPECS</div>
                  <p className="text-xs text-slate-400 uppercase font-bold leading-relaxed">
                    {card ? `Statistical Dominance: ${card.stat} - ${card.value}. Global recognition level: Elite.` : 
                     isCustomJersey ? `Studio custom build: ${stats.customJersey.pattern} pattern with ${stats.customJersey.number} numbering.` :
                     `Hand-crafted ${item!.category} using ${item!.specialEffect} composite materials.`}
                  </p>
               </div>
            </div>
            <button onClick={() => setInspectItem(null)} className="w-full py-5 bg-white text-black font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-amber-400 transition-all shadow-xl">RETURN_TO_GALLERY</button>
          </div>
        </div>
      </div>
    );
  };

  const numTiers = Math.ceil(stats.shelf.slots.length / 3);

  return (
    <div className="relative w-full aspect-[3/4.5] bg-[#020617] rounded-[3.5rem] border border-white/10 overflow-hidden flex flex-col items-center p-8 group shadow-2xl">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.1),transparent_70%)]" />
      <div className="absolute inset-4 rounded-[2.5rem] border border-white/10 bg-white/[0.02] shadow-inner pointer-events-none z-20" />
      
      <div className="relative z-40 w-full text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-2">
           <div className="text-[8px] font-black text-slate-500 uppercase tracking-[0.5em]">{currentUpgrade?.label} ● LVL {stats.shelf.level}</div>
        </div>
        <h3 className="text-2xl font-sports text-white italic tracking-tighter uppercase leading-none">THE_HALL_OF_FAME</h3>
      </div>

      <div className="relative z-40 w-full flex-1 flex flex-col justify-end gap-0">
        {[...Array(numTiers)].map((_, idx) => {
          const tierIdx = (numTiers - 1) - idx; // Render top-to-bottom but calculate back-to-front
          return (
            <div key={tierIdx} className="relative flex flex-col justify-end w-full mb-6">
              <div className="grid grid-cols-3 gap-6 px-4 mb-1">
                {stats.shelf.slots.slice(tierIdx * 3, (tierIdx + 1) * 3).map((id, slotIdx) => 
                  renderSlot(id, tierIdx * 3 + slotIdx, tierIdx)
                )}
              </div>
              <div className="relative h-10 w-full perspective-1000">
                 <div className="absolute inset-0 rounded-xl shadow-[0_15px_30px_rgba(0,0,0,0.8)] overflow-hidden transition-all duration-500"
                    style={{ backgroundColor: shelfStyle.color, transform: 'rotateX(60deg)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div className="absolute inset-0 bg-white/10" />
                    {shelfStyle.specialEffect === 'metallic' && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shimmer_3s_infinite]" />}
                 </div>
                 <div className="absolute top-4 h-4 w-full rounded-b-xl border-t border-white/10 brightness-75" style={{ backgroundColor: shelfStyle.color }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative z-40 mt-8 text-center w-full">
        {isEditing ? (
          <div className="px-6 py-2 bg-amber-500 rounded-2xl text-black font-black text-[9px] uppercase tracking-[0.3em] animate-pulse">
            MODIFICATION_MODE_ACTIVE
          </div>
        ) : nextUpgrade ? (
          <button 
            onClick={onUpgrade}
            disabled={stats.points < nextUpgrade.cost}
            className={`w-full py-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 ${stats.points >= nextUpgrade.cost ? 'bg-slate-900 border-amber-500/30 hover:border-amber-500 hover:bg-slate-800 shadow-lg group/upg' : 'bg-slate-950 border-white/5 opacity-50 grayscale'}`}
          >
             <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest group-hover/upg:scale-110 transition-transform">UPGRADE TO {nextUpgrade.label}</div>
             <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest">COST: 🪙 {nextUpgrade.cost.toLocaleString()}</div>
          </button>
        ) : (
          <div className="flex flex-col items-center">
            <div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-1">MAX_TIER_REACHED</div>
            <div className="text-xs font-sports italic text-white/40">{stats.correctPredictions} CAREER_MILESTONES</div>
          </div>
        )}
      </div>

      {getInspectContent()}

      <style>{`
        @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        .perspective-1000 { perspective: 1000px; }
      `}</style>
    </div>
  );
};

export default TrophyShelf;
