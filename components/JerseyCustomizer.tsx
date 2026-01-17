
import React, { useState, useRef } from 'react';
import { UserStats, CustomJersey, CustomHelmet, JerseyPattern, SleevePattern } from '../types';
import PixelIcon from './PixelIcon';

interface JerseyCustomizerProps {
  stats: UserStats;
  onUpdateJersey: (custom: CustomJersey) => void;
  onUpdateHelmet: (custom: CustomHelmet) => void;
}

const COLORS = [
  '#1d4ed8', '#1e3a8a', '#dc2626', '#b91c1c', '#16a34a', '#15803d', 
  '#000000', '#ffffff', '#fbbf24', '#f59e0b', '#7c3aed', '#9333ea',
  '#0ea5e9', '#0891b2', '#f43f5e', '#e11d48', '#cbd5e1', '#94a3b8',
  '#c60c30', '#00338d', '#004c54', '#a5acaf', '#000000', '#b3995d'
];

const PATTERNS: { id: JerseyPattern; label: string; icon: string }[] = [
  { id: 'solid', label: 'SOLID_CLASSIC', icon: '👕' },
  { id: 'stripes', label: 'ELITE_STRIPES', icon: '🏁' },
  { id: 'sash', label: 'ALL_PRO_SASH', icon: '🎗️' },
  { id: 'shoulders', label: 'PRO_CAPS', icon: '🧥' },
  { id: 'gradient', label: 'CYBER_FADE', icon: '🌑' },
];

const SLEEVE_PATTERNS: { id: SleevePattern; label: string }[] = [
  { id: 'solid', label: 'SOLID' },
  { id: 'cuffs', label: 'CUFFED' },
  { id: 'stripes', label: 'STRIPES' },
  { id: 'none', label: 'CLEAN' },
];

const HELMET_FINISHES: { id: CustomHelmet['finish']; label: string }[] = [
  { id: 'matte', label: 'MATTE_FINISH' },
  { id: 'metallic', label: 'CHROME_PLATE' },
  { id: 'carbon', label: 'CARBON_FIBER' },
  { id: 'glow', label: 'NEON_GLOW' },
];

const JerseyCustomizer: React.FC<JerseyCustomizerProps> = ({ stats, onUpdateJersey, onUpdateHelmet }) => {
  const { customJersey, customHelmet } = stats;
  const [activeTab, setActiveTab] = useState<'jersey' | 'helmet'>('jersey');
  const [isPreviewBack, setIsPreviewBack] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleJerseyChange = (field: keyof CustomJersey, value: string) => {
    onUpdateJersey({ ...customJersey, [field]: value });
  };

  const handleHelmetChange = (field: keyof CustomHelmet, value: any) => {
    onUpdateHelmet({ ...customHelmet, [field]: value });
  };

  const handleTextureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        handleHelmetChange('texture', event.target?.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const ColorPicker = ({ label, current, onSelect }: { label: string, current: string, onSelect: (c: string) => void }) => (
    <div>
      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-3">{label}</label>
      <div className="flex flex-wrap gap-2">
        {COLORS.map(c => (
          <button 
            key={c}
            onClick={() => onSelect(c)}
            className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${current === c ? 'border-white scale-110 shadow-lg' : 'border-transparent'}`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-slate-900 border border-white/5 p-10 rounded-[3rem] shadow-2xl animate-in zoom-in-95 duration-300">
      <div className="flex flex-col xl:flex-row gap-12">
        <div className="flex-1 space-y-10">
           <div className="flex justify-between items-start">
              <div>
                <h2 className="text-4xl font-sports italic font-black text-white tracking-tighter uppercase leading-tight">LOCKER_ROOM_STUDIO</h2>
                <div className="flex bg-slate-950 p-1 rounded-xl mt-4 border border-white/5">
                  <button onClick={() => setActiveTab('jersey')} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'jersey' ? 'bg-white text-black' : 'text-slate-500 hover:text-white'}`}>JERSEY_LAB</button>
                  <button onClick={() => setActiveTab('helmet')} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'helmet' ? 'bg-white text-black' : 'text-slate-500 hover:text-white'}`}>HELMET_LAB</button>
                </div>
              </div>
           </div>

           <div className="space-y-8 h-[550px] overflow-y-auto pr-4 custom-scrollbar">
              {activeTab === 'jersey' ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">BODY_PATTERN</label>
                      <div className="grid grid-cols-3 gap-2">
                          {PATTERNS.map(p => (
                            <button key={p.id} onClick={() => handleJerseyChange('pattern', p.id)} className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${customJersey.pattern === p.id ? 'bg-white border-white' : 'bg-slate-950 border-white/5 hover:border-white/20'}`}>
                              <span className="text-lg">{p.icon}</span>
                              <span className={`text-[7px] font-black uppercase text-center ${customJersey.pattern === p.id ? 'text-black' : 'text-slate-500'}`}>{p.label}</span>
                            </button>
                          ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">SLEEVE_STYLE</label>
                      <div className="grid grid-cols-2 gap-2">
                          {SLEEVE_PATTERNS.map(p => (
                            <button key={p.id} onClick={() => handleJerseyChange('sleevePattern', p.id)} className={`p-3 rounded-xl border-2 transition-all font-black text-[8px] uppercase tracking-widest ${customJersey.sleevePattern === p.id ? 'bg-blue-500 border-blue-500 text-white' : 'bg-slate-950 border-white/5 text-slate-500'}`}>
                              {p.label}
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-white/5">
                    <div className="space-y-6">
                        <ColorPicker label="BODY_PRIMARY" current={customJersey.primaryColor} onSelect={(c) => handleJerseyChange('primaryColor', c)} />
                        <ColorPicker label="BODY_ACCENT" current={customJersey.secondaryColor} onSelect={(c) => handleJerseyChange('secondaryColor', c)} />
                        <ColorPicker label="SLEEVE_BASE" current={customJersey.sleeveColor} onSelect={(c) => handleJerseyChange('sleeveColor', c)} />
                    </div>
                    <div className="space-y-6">
                        <ColorPicker label="NUMBER_COLOR" current={customJersey.numberColor} onSelect={(c) => handleJerseyChange('numberColor', c)} />
                        <ColorPicker label="COLLAR_BASE" current={customJersey.collarColor} onSelect={(c) => handleJerseyChange('collarColor', c)} />
                        <ColorPicker label="COLLAR_ACCENT" current={customJersey.collarAccentColor} onSelect={(c) => handleJerseyChange('collarAccentColor', c)} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/5">
                    <div>
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-3">PLAYER_NUM</label>
                        <input type="text" maxLength={2} value={customJersey.number} onChange={(e) => handleJerseyChange('number', e.target.value.replace(/\D/g,''))} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 font-sports text-white italic text-xl focus:border-amber-500 outline-none" />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-3">PLAYER_NAME</label>
                        <input type="text" maxLength={12} value={customJersey.name} onChange={(e) => handleJerseyChange('name', e.target.value.toUpperCase())} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 font-sports text-white italic text-lg focus:border-amber-500 outline-none" />
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-10 animate-in fade-in duration-300">
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">SHELL_FINISH</label>
                    <div className="grid grid-cols-2 gap-3">
                      {HELMET_FINISHES.map(f => (
                        <button key={f.id} onClick={() => handleHelmetChange('finish', f.id)} className={`p-4 rounded-xl border-2 transition-all font-black text-[10px] uppercase tracking-widest ${customHelmet.finish === f.id ? 'bg-white text-black border-white' : 'bg-slate-950 text-slate-500 border-white/5'}`}>
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-8 border-t border-white/5">
                    <ColorPicker label="SHELL_PRIMARY" current={customHelmet.primaryColor} onSelect={(c) => handleHelmetChange('primaryColor', c)} />
                  </div>

                  <div className="pt-8 border-t border-white/5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">CUSTOM_TEXTURE_MAP</label>
                    <div className="flex flex-col gap-4">
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleTextureUpload}
                        className="hidden"
                      />
                      <div className="flex gap-4">
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="flex-1 py-4 bg-blue-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl"
                        >UPLOAD_IMAGE_MAP</button>
                        {customHelmet.texture && (
                          <button 
                            onClick={() => handleHelmetChange('texture', null)}
                            className="px-6 py-4 bg-red-600/20 text-red-500 border border-red-500/30 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all"
                          >WIPE</button>
                        )}
                      </div>
                      <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">Recommended size: 512x512 PNG/JPG. Image will be tiled across the helmet shell.</p>
                    </div>
                  </div>
                </div>
              )}
           </div>
        </div>

        <div className="w-full xl:w-96 flex flex-col items-center justify-center p-12 bg-slate-950/50 rounded-[3rem] border border-white/5 relative group">
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(59,130,246,0.1),transparent_70%)]" />
           {activeTab === 'jersey' && (
             <div className="absolute top-8 right-8 flex bg-slate-900 rounded-xl p-1 border border-white/10 z-20">
                <button onClick={() => setIsPreviewBack(false)} className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase transition-all ${!isPreviewBack ? 'bg-white text-black' : 'text-slate-500'}`}>FRONT</button>
                <button onClick={() => setIsPreviewBack(true)} className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase transition-all ${isPreviewBack ? 'bg-white text-black' : 'text-slate-500'}`}>BACK</button>
             </div>
           )}

           <div className="relative z-10 space-y-8 flex flex-col items-center">
              <div className="drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)] transform group-hover:scale-105 transition-transform duration-500">
                <PixelIcon 
                  type={activeTab} 
                  color={activeTab === 'jersey' ? customJersey.primaryColor : customHelmet.primaryColor} 
                  secondaryColor={activeTab === 'jersey' ? customJersey.secondaryColor : customHelmet.secondaryColor} 
                  numberColor={customJersey.numberColor}
                  collarColor={customJersey.collarColor}
                  collarAccentColor={customJersey.collarAccentColor}
                  sleeveColor={customJersey.sleeveColor}
                  sleevePattern={customJersey.sleevePattern}
                  size={200} 
                  number={activeTab === 'jersey' ? customJersey.number : undefined}
                  pattern={customJersey.pattern}
                  isBack={isPreviewBack}
                  name={customJersey.name}
                  texture={activeTab === 'helmet' ? customHelmet.texture : null}
                  finish={activeTab === 'helmet' ? customHelmet.finish : undefined}
                />
              </div>
              <div className="text-center">
                 <div className="text-3xl font-sports italic font-black text-white">{activeTab === 'jersey' ? customJersey.name : 'ELITE_HELMET'}</div>
                 <div className="flex items-center gap-2 justify-center mt-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">ROSTER_FIT_READY</div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default JerseyCustomizer;
