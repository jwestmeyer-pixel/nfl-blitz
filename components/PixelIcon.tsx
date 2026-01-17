
import React from 'react';
import { JerseyPattern, SleevePattern, CustomHelmet } from '../types';

type PixelShape = number[][];

const HELMET_PIXELS: PixelShape = [
  [0,0,0,1,1,1,0,0],
  [0,0,1,1,1,1,1,0],
  [0,2,1,1,1,1,1,1],
  [0,2,1,1,1,1,1,1],
  [2,2,2,1,1,1,1,1],
  [2,0,0,1,1,1,1,1],
  [2,2,2,1,1,1,1,0],
  [0,0,0,1,1,1,0,0],
];

const JERSEY_BASE_PIXELS: PixelShape = [
  [0,3,3,0,0,3,3,0], 
  [4,1,1,1,1,1,1,4], 
  [4,1,1,1,1,1,1,4],
  [0,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,0],
];

const GLOVE_PIXELS: PixelShape = [
  [0,1,0,1,0,1,0,0],
  [0,1,0,1,0,1,0,1],
  [0,1,1,1,1,1,1,1],
  [0,1,1,1,1,1,1,1],
  [0,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,0,0],
  [0,1,1,1,1,1,0,0],
  [0,0,1,1,1,0,0,0],
];

const CARD_PIXELS: PixelShape = [
  [1,1,1,1,1,1,1,1],
  [1,1,2,2,2,2,1,1],
  [1,1,2,2,2,2,1,1],
  [1,1,1,1,1,1,1,1],
  [1,1,2,2,2,2,1,1],
  [1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1],
];

interface PixelIconProps {
  type: string;
  color: string;
  secondaryColor?: string;
  numberColor?: string;
  collarColor?: string;
  collarAccentColor?: string;
  sleeveColor?: string;
  sleevePattern?: SleevePattern;
  size?: number;
  number?: string;
  rarityColor?: string;
  pattern?: JerseyPattern;
  isBack?: boolean;
  name?: string;
  texture?: string | null;
  finish?: CustomHelmet['finish'];
}

const PixelIcon: React.FC<PixelIconProps> = ({ 
  type, color, secondaryColor = '#ffffff', numberColor = '#ffffff', collarColor, collarAccentColor, sleeveColor, sleevePattern = 'solid', size = 64, number, rarityColor, pattern = 'solid', isBack = false, name, texture, finish
}) => {
  let shape = JERSEY_BASE_PIXELS;
  if (type === 'helmet') shape = HELMET_PIXELS;
  if (type === 'gloves') shape = GLOVE_PIXELS;
  if (type === 'card') shape = CARD_PIXELS;

  const pixelSize = size / 8;
  const uniqueId = `p-${Math.random().toString(36).substr(2, 9)}`;

  const getPixelColor = (x: number, y: number, base: number) => {
    if (base === 0) return null;
    
    // Collar Logic (3)
    if (base === 3) {
      if (y === 0 && collarAccentColor) return collarAccentColor;
      return collarColor || secondaryColor;
    }

    // Sleeve Logic (4)
    if (base === 4) {
      const sColor = sleeveColor || color;
      if (sleevePattern === 'cuffs' && y === 2) return secondaryColor;
      if (sleevePattern === 'stripes' && y % 2 === 0) return secondaryColor;
      if (sleevePattern === 'none') return null;
      return sColor;
    }

    if (type !== 'jersey') {
      if (base === 1) return texture ? `url(#${uniqueId})` : color;
      return base === 2 ? '#1a1a1a' : secondaryColor;
    }

    // Body Pattern Logic
    if (pattern === 'stripes' && y % 2 === 1) return secondaryColor;
    if (pattern === 'sash' && (x + y) % 4 < 2) return secondaryColor;
    if (pattern === 'shoulders' && y < 2 && y > 0) return secondaryColor;
    if (pattern === 'gradient' && y > 4) return secondaryColor;
    
    return color;
  };

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="pixel-icon overflow-visible">
      <defs>
        {texture && (
          <pattern id={uniqueId} x="0" y="0" width="1" height="1" patternContentUnits="objectBoundingBox">
            <image href={texture} x="0" y="0" width="1" height="1" preserveAspectRatio="xMidYMid slice" />
          </pattern>
        )}
        <filter id="gearGlow">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <linearGradient id="metallicGrad" x1="0" y1="0" x2="1" y2="1">
           <stop offset="0%" stopColor="white" stopOpacity="0.4" />
           <stop offset="50%" stopColor="white" stopOpacity="0" />
           <stop offset="100%" stopColor="white" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {shape.map((row, y) => 
        row.map((pixel, x) => {
          const fill = getPixelColor(x, y, pixel);
          if (!fill) return null;
          return (
            <g key={`${x}-${y}`}>
              <rect
                x={x * pixelSize}
                y={y * pixelSize}
                width={pixelSize}
                height={pixelSize}
                fill={fill}
                stroke="rgba(0,0,0,0.05)"
                strokeWidth="0.5"
                filter={finish === 'glow' ? 'url(#gearGlow)' : ''}
              />
              {type === 'helmet' && pixel === 1 && finish === 'metallic' && (
                <rect x={x * pixelSize} y={y * pixelSize} width={pixelSize} height={pixelSize} fill="url(#metallicGrad)" opacity="0.6" />
              )}
            </g>
          );
        })
      )}
      {type === 'jersey' && (
        <g style={{ pointerEvents: 'none' }}>
           {isBack && name && (
             <text x="50%" y="30%" textAnchor="middle" fill={numberColor} fontSize={size * 0.12} fontWeight="900" fontFamily="monospace" style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.5))' }}>
                {name}
              </text>
           )}
           {number && (
             <text x="50%" y={isBack ? "68%" : "65%"} textAnchor="middle" fill={numberColor} fontSize={isBack ? size * 0.45 : size * 0.35} fontWeight="900" fontFamily="monospace" style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.5))' }}>
                {number}
              </text>
           )}
        </g>
      )}
    </svg>
  );
};

export default PixelIcon;
