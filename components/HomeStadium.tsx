
import React from 'react';
import { UserStats, StadiumUpgrade } from '../types';
import { STADIUM_UPGRADES } from '../constants';

interface HomeStadiumProps {
  stats: UserStats;
  onUpgrade: (categoryId: keyof UserStats['stadium'], cost: number) => void;
}

const HomeStadium: React.FC<HomeStadiumProps> = ({ stats, onUpgrade }) => {
  const getUpgradeState = (upgrade: StadiumUpgrade) => {
    const currentLevel = stats.stadium[upgrade.category];
    const currentInfo = upgrade.levels.find(l => l.level === currentLevel)!;
    const nextInfo = upgrade.levels.find(l => l.level === currentLevel + 1);
    return { currentLevel, currentInfo, nextInfo };
  };

  const fieldLevel = stats.stadium.field;
  const scoreboardLevel = stats.stadium.scoreboard;
  const seatingLevel = stats.stadium.seating;
  const lightsLevel = stats.stadium.lights;

  return (
    <div className="space-y-10 animate-in fade-in duration-500 w-full max-w-full overflow-hidden">
      <div className="bg-slate-900 border border-white/5 p-6 md:p-12 rounded-[3.5rem] shadow-2xl relative overflow-hidden flex flex-col items-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.1),transparent_70%)] pointer-events-none" />
        
        <div className="text-center mb-12 relative z-10">
          <h2 className="text-5xl md:text-6xl font-sports italic font-black text-white tracking-tighter uppercase leading-none mb-4">HOME_STADIUM</h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-[8px] md:text-[10px]">Your Franchise Base ● Global Headquarter ● Elite Infrastructure</p>
        </div>

        {/* Stadium Visualization - Centered and Contained */}
        <div className="relative w-full max-w-4xl aspect-video bg-[#050a18] rounded-[2rem] border border-white/10 overflow-hidden mb-16 shadow-inner group flex items-center justify-center">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
          
          <svg viewBox="0 0 800 450" className="w-full h-full max-h-[500px]" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="grassGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={fieldLevel < 3 ? '#14532d' : fieldLevel < 5 ? '#064e3b' : '#042f2e'} />
                <stop offset="100%" stopColor={fieldLevel < 3 ? '#166534' : fieldLevel < 5 ? '#065f46' : '#083344'} />
              </linearGradient>
              
              <pattern id="crowdPattern" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
                <circle cx="5" cy="5" r="2" fill="white" opacity="0.4">
                  <animate attributeName="opacity" values="0.2;0.6;0.2" dur="2s" repeatCount="indefinite" />
                  <animateTransform attributeName="transform" type="translate" values="0 0; 0 -2; 0 0" dur="1.5s" repeatCount="indefinite" />
                </circle>
              </pattern>

              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="heavyGlow">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Lights & Beams */}
            <g id="stadium-lights" className="transition-all duration-500">
               {lightsLevel >= 4 && (
                 <g className="animate-sway">
                    <path d="M100 50 L50 450 L150 450 Z" fill="rgba(59,130,246,0.15)" filter="url(#heavyGlow)" />
                    <path d="M700 50 L650 450 L750 450 Z" fill="rgba(59,130,246,0.15)" filter="url(#heavyGlow)" transform="translate(0, 0) scale(-1, 1) translate(-1400, 0)" />
                 </g>
               )}
               {lightsLevel >= 5 && (
                 <g className="animate-sway-delayed">
                    <path d="M400 50 L200 450 L600 450 Z" fill="rgba(245,158,11,0.1)" filter="url(#heavyGlow)" />
                 </g>
               )}

               {[100, 700].map(x => (
                 <g key={x} transform={`translate(${x}, 50)`}>
                    <line x1="0" y1="0" x2="0" y2="400" stroke="white" strokeWidth="2" opacity="0.05" />
                    <rect x="-10" y="0" width="20" height="30" fill="#334155" rx="4" />
                    {[...Array(lightsLevel)].map((_, i) => (
                      <circle 
                        key={i} 
                        cx={(i % 2 === 0 ? -15 : 15)} 
                        cy={i * 10} 
                        r="4" 
                        fill={lightsLevel >= 5 ? '#f59e0b' : lightsLevel >= 4 ? '#3b82f6' : 'white'} 
                        filter={lightsLevel >= 3 ? "url(#glow)" : ""}
                        className={lightsLevel >= 4 ? "animate-pulse" : ""}
                      />
                    ))}
                 </g>
               ))}
            </g>

            {/* Seating with Crowds */}
            <g id="seating-bowl" className="transition-all duration-700">
               <path 
                d={`M100 350 L700 350 L750 100 L50 100 Z`} 
                fill="#1e293b" 
                stroke="#334155" 
                strokeWidth="2" 
                opacity={0.3 + (seatingLevel * 0.1)}
               />
               <path 
                d={`M100 350 L700 350 L750 100 L50 100 Z`} 
                fill="url(#crowdPattern)"
                opacity={Math.min(1, seatingLevel * 0.25)}
               />
               {seatingLevel >= 3 && (
                 <g>
                    <path d="M50 100 L750 100 L780 20 L20 20 Z" fill="#0f172a" opacity="0.4" />
                    <path d="M50 100 L750 100 L780 20 L20 20 Z" fill="url(#crowdPattern)" opacity={Math.min(1, (seatingLevel - 2) * 0.3)} />
                 </g>
               )}
            </g>

            {/* The Field */}
            <g id="field-surface" transform="translate(150, 150)">
               <rect 
                width="500" 
                height="280" 
                fill="url(#grassGradient)" 
                rx={fieldLevel >= 4 ? 20 : 0}
                className="transition-all duration-500"
               />
               <g opacity="0.3" stroke="white" strokeWidth="2">
                  {[...Array(9)].map((_, i) => (
                    <line key={i} x1={(i + 1) * 50} y1="0" x2={(i + 1) * 50} y2="280" />
                  ))}
                  <rect x="0" y="0" width="50" height="280" fill="white" opacity="0.05" />
                  <rect x="450" y="0" width="50" height="280" fill="white" opacity="0.05" />
               </g>
               {fieldLevel === 1 && (
                 <circle cx="250" cy="140" r="40" fill="#451a03" opacity="0.4" filter="blur(15px)" />
               )}
               {fieldLevel >= 5 && (
                 <g className="animate-tech-pulse">
                    <line x1="0" y1="140" x2="500" y2="140" stroke="#3b82f6" strokeWidth="1" opacity="0.3" />
                    <circle cx="250" cy="140" r="120" fill="none" stroke="#3b82f6" strokeWidth="1" opacity="0.1" strokeDasharray="10,10" />
                 </g>
               )}
            </g>

            {/* Scoreboard */}
            <g id="jumbotron" className="transition-all duration-500" transform="translate(400, 80)">
               <rect 
                x={-100 - (scoreboardLevel * 10)} 
                y={-40 - (scoreboardLevel * 5)} 
                width={200 + (scoreboardLevel * 20)} 
                height={80 + (scoreboardLevel * 10)} 
                fill="#020617" 
                stroke={scoreboardLevel >= 4 ? "#3b82f6" : "#334155"} 
                strokeWidth="3"
                rx="8"
               />
               <text x="0" y="5" textAnchor="middle" fill={scoreboardLevel >= 4 ? "#3b82f6" : "#fbbf24"} fontSize={16 + scoreboardLevel * 2} fontWeight="900" fontFamily="Graduate" className={scoreboardLevel >= 5 ? "animate-pulse" : ""}>
                  BLITZ_ARENA
               </text>
               {scoreboardLevel >= 4 && (
                 <rect 
                  x={-105 - (scoreboardLevel * 10)} 
                  y={-45 - (scoreboardLevel * 5)} 
                  width={210 + (scoreboardLevel * 20)} 
                  height={90 + (scoreboardLevel * 10)} 
                  fill="none" 
                  stroke={scoreboardLevel >= 5 ? "#f59e0b" : "#3b82f6"} 
                  strokeWidth="1" 
                  opacity="0.3" 
                  filter="url(#glow)" 
                  rx="10"
                 />
               )}
            </g>
          </svg>
        </div>

        {/* Upgrade Cards - Center Adjusted Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 w-full">
          {STADIUM_UPGRADES.map(upgrade => {
            const { currentLevel, currentInfo, nextInfo } = getUpgradeState(upgrade);
            const isMax = !nextInfo;

            return (
              <div key={upgrade.id} className="bg-slate-950/50 border border-white/5 p-8 rounded-[2.5rem] flex flex-col justify-between hover:border-white/10 transition-all shadow-xl group/card">
                 <div>
                    <div className="flex justify-between items-start mb-4">
                       <div>
                          <h4 className="text-xl font-sports italic font-black text-white uppercase tracking-tighter leading-none group-hover/card:text-amber-500 transition-colors">{upgrade.name}</h4>
                          <div className="flex gap-1 mt-2">
                             {[1,2,3,4,5].map(lvl => (
                               <div key={lvl} className={`w-6 h-1 rounded-full transition-all duration-500 ${lvl <= currentLevel ? 'bg-amber-500' : 'bg-slate-800'}`} />
                             ))}
                          </div>
                       </div>
                       <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest">TIER_{currentLevel}/5</div>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mb-6 h-12 overflow-hidden">
                       {isMax ? 'MAXIMUM_LEVEL_REACHED' : nextInfo.description}
                    </p>
                    <div className="flex items-center gap-4 mb-8">
                       <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                          <div className="text-[7px] font-black text-slate-600 uppercase tracking-widest mb-1">{currentInfo.bonusLabel}</div>
                          <div className="text-lg font-sports italic text-white leading-none">+{Math.round(currentInfo.bonusValue * 100)}%</div>
                       </div>
                       {!isMax && (
                         <>
                           <div className="text-slate-700">→</div>
                           <div className="bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20">
                              <div className="text-[7px] font-black text-emerald-500/60 uppercase tracking-widest mb-1">{nextInfo.bonusLabel}</div>
                              <div className="text-lg font-sports italic text-emerald-400 leading-none">+{Math.round(nextInfo.bonusValue * 100)}%</div>
                           </div>
                         </>
                       )}
                    </div>
                 </div>

                 <button 
                  disabled={isMax || stats.points < nextInfo.cost}
                  onClick={() => onUpgrade(upgrade.category, nextInfo.cost)}
                  className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all ${
                    isMax ? 'bg-slate-900 text-slate-700 cursor-default' :
                    stats.points >= nextInfo.cost ? 'bg-white text-black hover:bg-amber-400 shadow-xl' :
                    'bg-slate-900 text-slate-600 opacity-50 cursor-not-allowed'
                  }`}
                 >
                    {isMax ? 'INFRASTRUCTURE_PEAK' : `UPGRADE: 🪙 ${nextInfo.cost.toLocaleString()}`}
                 </button>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes sway {
          0%, 100% { transform: rotate(-5deg); transform-origin: top; }
          50% { transform: rotate(5deg); transform-origin: top; }
        }
        @keyframes sway-delayed {
          0%, 100% { transform: rotate(8deg); transform-origin: top; }
          50% { transform: rotate(-8deg); transform-origin: top; }
        }
        @keyframes tech-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.05); }
        }
        .animate-sway {
          animation: sway 6s ease-in-out infinite;
        }
        .animate-sway-delayed {
          animation: sway-delayed 8s ease-in-out infinite;
        }
        .animate-tech-pulse {
          animation: tech-pulse 4s ease-in-out infinite;
          transform-origin: center;
        }
      `}</style>
    </div>
  );
};

export default HomeStadium;
