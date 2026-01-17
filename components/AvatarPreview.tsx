
import React from 'react';
import { UserStats, ShopItem } from '../types';
import { SHOP_ITEMS } from '../constants';

interface AvatarPreviewProps {
  stats: UserStats;
}

const AvatarPreview: React.FC<AvatarPreviewProps> = ({ stats }) => {
  const getS = (id: string | null) => SHOP_ITEMS.find(item => item.id === id);

  const h = getS(stats.equipped.helmet);
  const j = getS(stats.equipped.jersey);
  const p = getS(stats.equipped.pants);
  const c = getS(stats.equipped.cleats);
  const g = getS(stats.equipped.gloves);
  const a = getS(stats.equipped.accessory);

  const isCustomHelmet = h?.id === 'h_custom';
  const hColor = isCustomHelmet ? stats.customHelmet.primaryColor : (h?.color || '#ffffff');
  const hFinish = isCustomHelmet ? stats.customHelmet.finish : (h?.specialEffect || 'matte');
  const hTexture = isCustomHelmet ? stats.customHelmet.texture : null;

  return (
    <div className="relative w-full aspect-[3/4] bg-[#050a18] rounded-[2.5rem] border border-white/5 overflow-hidden flex items-center justify-center p-4">
      {/* Background Lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(59,130,246,0.15),transparent_75%)]" />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
      
      {/* Dynamic Floor Shadow */}
      <div className="absolute bottom-[12%] left-1/2 -translate-x-1/2 w-[60%] h-4 bg-black/40 blur-md rounded-full" />

      <svg viewBox="0 0 240 320" className="w-full h-full drop-shadow-[0_25px_50px_rgba(0,0,0,0.7)] z-10">
        <defs>
          <linearGradient id="skinTone" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#eecbad" />
            <stop offset="100%" stopColor="#d1a07d" />
          </linearGradient>
          <linearGradient id="jerseyBase" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={j?.color || '#ffffff'} />
            <stop offset="100%" stopColor={j?.secondaryColor || '#cbd5e1'} />
          </linearGradient>
          <filter id="gearGlow">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>

          {/* Custom Helmet Texture Pattern */}
          {hTexture && (
            <pattern id="helmetTexture" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <image href={hTexture} x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" />
            </pattern>
          )}

          <linearGradient id="metallicEffect" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="0.4" />
            <stop offset="50%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="white" stopOpacity="0.3" />
          </linearGradient>

          <pattern id="carbonPattern" x="0" y="0" width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="4" fill="rgba(0,0,0,0.2)" />
            <path d="M0 4 L4 0 M-1 1 L1 -1 M3 5 L5 3" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
          </pattern>
        </defs>

        {/* --- HUMAN BODY BASE --- */}
        <g id="musculature">
          <path d="M100 85 Q120 70 140 85 L145 105 Q120 110 95 105 Z" fill="url(#skinTone)" />
          <g id="arms">
            <path d="M48 110 Q30 140 38 185 L56 185 Q48 140 65 110 Z" fill="url(#skinTone)" />
            <path d="M192 110 Q210 140 202 185 L184 185 Q192 140 175 110 Z" fill="url(#skinTone)" />
          </g>
          <g id="legs">
            <path d="M90 230 L85 290 Q95 295 112 290 L110 230 Z" fill="url(#skinTone)" />
            <path d="M150 230 L155 290 Q145 295 128 290 L130 230 Z" fill="url(#skinTone)" />
          </g>
        </g>

        {/* --- FACE --- */}
        <g id="face-anatomy">
          <ellipse cx="120" cy="55" rx="28" ry="32" fill="url(#skinTone)" />
        </g>

        {/* --- PANTS --- */}
        {p && (
          <path d="M75 180 L165 180 L170 245 Q170 265 145 260 L125 260 Q120 195 115 260 L95 260 Q70 265 70 245 Z" 
                fill={p.color} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
        )}

        {/* --- JERSEY --- */}
        <g id="jersey-pro-fit">
          <path d="M45 105 Q120 85 195 105 L210 185 Q120 205 30 185 Z" fill="url(#jerseyBase)" stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" />
          <path d="M45 105 L28 150 L62 165 Z" fill={j?.color || '#ffffff'} />
          <path d="M195 105 L212 150 L178 165 Z" fill={j?.color || '#ffffff'} />
          <text x="120" y="162" textAnchor="middle" fill={j?.secondaryColor || '#1e3a8a'} fontSize="64" fontWeight="900" className="font-sports italic">{stats.customJersey.number}</text>
        </g>

        {/* --- GLOVES --- */}
        {g && (
           <g id="gloves-hand-shaped" filter={g.specialEffect === 'neon' ? 'url(#gearGlow)' : ''}>
              <g transform="translate(32, 185) scale(0.6)">
                <path d="M5,0 L15,0 L15,20 L5,20 Z" fill={g.color} />
                <path d="M20,0 L30,0 L30,25 L20,25 Z" fill={g.color} />
                <path d="M35,5 L45,5 L45,22 L35,22 Z" fill={g.color} />
                <path d="M0,15 L10,15 L10,35 L0,35 Z" transform="rotate(-30)" fill={g.color} />
                <path d="M0,25 Q25,45 50,25 L50,60 Q25,75 0,60 Z" fill={g.color} />
              </g>
              <g transform="translate(208, 185) scale(-0.6, 0.6)">
                <path d="M5,0 L15,0 L15,20 L5,20 Z" fill={g.color} />
                <path d="M20,0 L30,0 L30,25 L20,25 Z" fill={g.color} />
                <path d="M35,5 L45,5 L45,22 L35,22 Z" fill={g.color} />
                <path d="M0,15 L10,15 L10,35 L0,35 Z" transform="rotate(-30)" fill={g.color} />
                <path d="M0,25 Q25,45 50,25 L50,60 Q25,75 0,60 Z" fill={g.color} />
              </g>
           </g>
        )}

        {/* --- CLEATS --- */}
        {c && (
           <g id="cleats-performance">
              <path d="M80 290 L115 290 L122 312 L75 312 Q70 305 80 290" fill={c.color} />
              <path d="M125 290 L160 290 L165 312 Q160 318 118 312 Z" fill={c.color} />
           </g>
        )}

        {/* --- HELMET --- */}
        <g id="helmet-profile-left">
           {/* Primary Shell */}
           <path d="M85 10 Q145 10 165 55 L165 85 Q145 110 85 105 L65 85 Q55 55 85 10 Z" fill={hColor} filter={hFinish === 'glow' || hFinish === 'neon' ? 'url(#gearGlow)' : ''} />
           
           {/* Texture Overlay */}
           {hTexture && (
             <path d="M85 10 Q145 10 165 55 L165 85 Q145 110 85 105 L65 85 Q55 55 85 10 Z" fill="url(#helmetTexture)" opacity="0.6" />
           )}

           {/* Material Finish Overlays */}
           {hFinish === 'metallic' && (
             <path d="M85 10 Q145 10 165 55 L165 85 Q145 110 85 105 L65 85 Q55 55 85 10 Z" fill="url(#metallicEffect)" />
           )}
           {hFinish === 'carbon' && (
             <path d="M85 10 Q145 10 165 55 L165 85 Q145 110 85 105 L65 85 Q55 55 85 10 Z" fill="url(#carbonPattern)" />
           )}

           {/* Facemask Profile */}
           <path d="M65 65 L45 65 L45 95 L85 95 M45 75 L75 75 M45 85 L75 85" fill="none" stroke="#2c3e50" strokeWidth="4" strokeLinecap="round" />
           {/* Earhole */}
           <circle cx="115" cy="75" r="8" fill="#1a1a1a" />
        </g>

        {/* --- VISOR --- */}
        {a?.id.includes('visor') && (
           <path d="M68 55 Q95 50 135 55 L135 70 Q95 65 68 70 Z" fill={a.color} opacity="0.85" />
        )}
      </svg>
    </div>
  );
};

export default AvatarPreview;
