
export enum PlayType {
  PASS = 'PASS',
  RUN = 'RUN',
  FIELD_GOAL = 'FIELD_GOAL',
  PUNT = 'PUNT',
  TURNOVER = 'TURNOVER'
}

export interface GameSituation {
  possession: string;
  down: number;
  distance: string;
  yardLine: string;
  quarter: number;
  timeRemaining: string;
  score: {
    home: number;
    away: number;
  };
  context: string;
}

export interface TeamStats {
  name: string;
  record: string;
  offenseRank: string;
  defenseRank: string;
  keyPlayer: string;
  logo: string;
}

export interface GamePreview {
  id: string;
  homeTeam: TeamStats;
  awayTeam: TeamStats;
  kickoffTime: string;
  venue: string;
  broadcast: string;
}

export interface PlayResult {
  actualPlay: PlayType;
  description: string;
  yardsGained: number;
  isTouchdown: boolean;
  commentary: string;
}

export type ItemCategory = 'helmet' | 'jersey' | 'pants' | 'cleats' | 'gloves' | 'accessory' | 'trophy' | 'shelf_style' | 'card';

export interface ShopItem {
  id: string;
  name: string;
  category: ItemCategory;
  price: number;
  color: string;
  secondaryColor?: string;
  specialEffect?: 'glow' | 'metallic' | 'matte' | 'neon';
  image?: string; 
  multiplier?: number; 
}

export type CardRarity = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';

export interface Card {
  id: string;
  name: string;
  rarity: CardRarity;
  type: 'PLAYER' | 'TEAM' | 'KICKER';
  stat: string;
  value: string;
  image: string;
}

export interface PackType {
  id: string;
  name: string;
  cost: number;
  description: string;
  color: string;
  cardCount: number;
  probabilities: Record<CardRarity, number>;
}

export type JerseyPattern = 'solid' | 'stripes' | 'sash' | 'shoulders' | 'gradient';
export type SleevePattern = 'none' | 'cuffs' | 'stripes' | 'solid';

export interface CustomJersey {
  primaryColor: string;
  secondaryColor: string;
  numberColor: string;
  collarColor: string;
  collarAccentColor: string;
  sleeveColor: string;
  sleevePattern: SleevePattern;
  pattern: JerseyPattern;
  number: string;
  name: string;
}

export interface CustomHelmet {
  primaryColor: string;
  secondaryColor: string;
  texture: string | null; // base64 string
  finish: 'matte' | 'metallic' | 'glow' | 'carbon';
}

// Stadium infrastructure level details
export interface StadiumLevel {
  level: number;
  cost: number;
  description: string;
  bonusLabel: string;
  bonusValue: number;
}

// Stadium upgrade category and progression
export interface StadiumUpgrade {
  id: string;
  category: 'field' | 'scoreboard' | 'seating' | 'lights';
  name: string;
  levels: StadiumLevel[];
}

export interface UserStats {
  points: number;
  xp: number;
  division: number;
  predictionStreak: number;
  correctPredictions: number;
  dailyLoungePoints: number;
  dailyOpinionsCount: number;
  dailyUniformsCount: number;
  dailyScoutingSpent: number; 
  lastResetDate: string;
  inventory: string[]; 
  cards: string[]; 
  equipped: {
    helmet: string | null;
    jersey: string | null;
    pants: string | null;
    cleats: string | null;
    gloves: string | null;
    accessory: string | null;
  };
  shelf: {
    styleId: string;
    slots: (string | null)[]; 
    level: number;
  };
  customJersey: CustomJersey;
  customHelmet: CustomHelmet;
  // Progress of stadium infrastructure
  stadium: {
    field: number;
    scoreboard: number;
    seating: number;
    lights: number;
  };
}

export interface Poll {
  id: string;
  question: string;
  options: string[];
}

export interface UniformSet {
  id: string;
  teamA: { name: string; description: string; colors: string[] };
  teamB: { name: string; description: string; colors: string[] };
}
