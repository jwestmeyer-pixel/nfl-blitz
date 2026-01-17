
import React, { useState } from 'react';
import { UserStats, ShopItem, ItemCategory } from '../types';
import { SHOP_ITEMS } from '../constants';

interface ShopProps {
  stats: UserStats;
  onPurchase: (item: ShopItem) => void;
  onEquip: (item: ShopItem) => void;
}

const CATEGORIES: { id: ItemCategory; label: string }[] = [
  { id: 'helmet', label: 'HELMETS' },
  { id: 'jersey', label: 'JERSEYS' },
  { id: 'trophy', label: 'TROPHIES' },
  { id: 'shelf_style', label: 'SHELF_STYLES' },
  { id: 'gloves', label: 'GLOVES' },
  { id: 'cleats', label: 'CLEATS' },
];

const Shop: React.FC<ShopProps> = ({ stats, onPurchase, onEquip }) => {
  const [activeCat, setActiveCat] = useState<ItemCategory>('helmet');

  const filteredItems = SHOP_ITEMS.filter(i => i.category === activeCat);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-sports italic font-black tracking-tighter text-white uppercase">GEAR_VAULT</h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Acquire artifacts for your display</p>
        </div>
        <div className="bg-amber-500 text-black px-6 py-2 rounded-2xl font-black shadow-[4px_4px_0px_rgba(0,0,0,0.5)] flex items-center gap-2">
           <span className="text-sm uppercase tracking-widest">RESERVE:</span>
           <span className="text-xl italic font-sports">🪙 {stats.points.toLocaleString()}</span>
        </div>
      </div>

      {/* Categories */}
      <div className="flex overflow-x-auto pb-2 gap-2 custom-scrollbar">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCat(cat.id)}
            className={`px-6 py-2 rounded-xl text-[10px] font-black whitespace-nowrap tracking-widest transition-all ${
              activeCat === cat.id 
                ? 'bg-white text-black shadow-lg scale-[1.05]' 
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {filteredItems.map((item) => {
          const isOwned = stats.inventory.includes(item.id);
          const isEquipped = item.category === 'shelf_style' 
            ? stats.shelf.styleId === item.id 
            : Object.values(stats.equipped).includes(item.id);

          return (
            <div 
              key={item.id}
              className={`p-6 rounded-3xl border-2 transition-all flex flex-col justify-between ${
                isEquipped 
                  ? 'bg-blue-600/10 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]' 
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <h4 className="font-black text-white text-sm uppercase italic tracking-tighter leading-tight">{item.name}</h4>
                  <div className="flex items-center gap-2">
                     <div className="px-2 py-0.5 bg-slate-800 rounded-md text-[8px] font-black text-slate-500 uppercase tracking-widest">
                        {item.specialEffect || 'Standard'}
                     </div>
                  </div>
                </div>
                <div 
                  className="w-14 h-14 rounded-2xl border-2 border-white/10 shadow-inner flex items-center justify-center relative overflow-hidden" 
                  style={{ backgroundColor: item.color }}
                >
                  {item.image ? (
                    <span className="text-3xl relative z-10">{item.image}</span>
                  ) : item.secondaryColor ? (
                     <div className="w-6 h-6 rounded-full border border-white/20 relative z-10" style={{ backgroundColor: item.secondaryColor }} />
                  ) : (
                    <div className="w-6 h-6 rounded-full border border-white/20 opacity-20 bg-white" />
                  )}
                  {item.specialEffect === 'metallic' && <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent" />}
                </div>
              </div>

              {isOwned ? (
                <button
                  onClick={() => onEquip(item)}
                  disabled={isEquipped || item.category === 'trophy'}
                  className={`w-full py-4 rounded-2xl font-black text-[10px] tracking-widest transition-all ${
                    isEquipped 
                      ? 'bg-blue-500 text-white cursor-default' 
                      : item.category === 'trophy'
                      ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 cursor-default'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 active:scale-95'
                  }`}
                >
                  {isEquipped ? 'ACTIVE' : item.category === 'trophy' ? 'IN_STORAGE' : 'APPLY_STYLE'}
                </button>
              ) : (
                <button
                  onClick={() => onPurchase(item)}
                  disabled={stats.points < item.price}
                  className={`w-full py-4 rounded-2xl font-black text-[10px] tracking-widest transition-all ${
                    stats.points >= item.price
                      ? 'bg-white text-black hover:bg-amber-400 active:scale-95 shadow-xl'
                      : 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'
                  }`}
                >
                  ACQUIRE: 🪙 {item.price.toLocaleString()}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Shop;
