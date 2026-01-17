
import { ShopItem, PlayType, UserStats, Card, PackType, StadiumUpgrade } from './types';

export const PLAY_OPTIONS = [
  { id: PlayType.RUN, label: 'Rush/Run', icon: '🏃', color: 'bg-emerald-600', points: 100 },
  { id: PlayType.PASS, label: 'Pass/Throw', icon: '🏈', color: 'bg-blue-600', points: 100 },
  { id: PlayType.FIELD_GOAL, label: 'Field Goal', icon: '🙌', color: 'bg-amber-500', points: 250 },
  { id: PlayType.PUNT, label: 'Punt', icon: '🦶', color: 'bg-slate-500', points: 150 },
];

export const DIVISIONS = [
  { level: 1, name: 'ROOKIE_LEAGUE', xpRequired: 0, multiplier: 1.0, color: '#94a3b8' },
  { level: 2, name: 'VARSITY_PRO', xpRequired: 500, multiplier: 1.1, color: '#4ade80' },
  { level: 3, name: 'ELITE_DIVISION', xpRequired: 1500, multiplier: 1.25, color: '#60a5fa' },
  { level: 4, name: 'ALL_PRO_CIRCUIT', xpRequired: 3500, multiplier: 1.5, color: '#fbbf24' },
  { level: 5, name: 'LEGENDS_CIRCLE', xpRequired: 7500, multiplier: 2.0, color: '#f472b6' },
];

export const SHELF_UPGRADES = [
  { level: 1, slots: 6, cost: 0, label: 'STARTER_CASE' },
  { level: 2, slots: 9, cost: 2500, label: 'ELITE_CABINET' },
  { level: 3, slots: 12, cost: 7500, label: 'HOF_PAVILION' },
];

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'h_standard', name: 'Standard Pro', category: 'helmet', price: 0, color: '#f8fafc', specialEffect: 'matte' },
  { id: 'h_chrome', name: 'Titanium Chrome', category: 'helmet', price: 1200, color: '#94a3b8', specialEffect: 'metallic', multiplier: 0.05 },
  { id: 'h_gold', name: 'Legacy Gold', category: 'helmet', price: 3500, color: '#fbbf24', specialEffect: 'metallic', multiplier: 0.15 },
  { id: 'h_neon', name: 'Cyber Pulse', category: 'helmet', price: 2200, color: '#22c55e', specialEffect: 'neon', multiplier: 0.10 },
  { id: 'h_custom', name: 'Studio Build', category: 'helmet', price: 0, color: '#ffffff', specialEffect: 'matte' },
  
  { id: 'j_standard', name: 'Home White', category: 'jersey', price: 0, color: '#ffffff', secondaryColor: '#1e3a8a' },
  { id: 'j_blue', name: 'Elite Blue', category: 'jersey', price: 500, color: '#1d4ed8', secondaryColor: '#ffffff', multiplier: 0.02 },
  { id: 'j_black', name: 'Blackout', category: 'jersey', price: 1500, color: '#000000', secondaryColor: '#fbbf24', multiplier: 0.08 },
  { id: 'j_custom', name: 'Custom Design', category: 'jersey', price: 0, color: '#ff0000', secondaryColor: '#ffffff' },
  
  { id: 'logo_pit', name: 'Steel City Legacy', category: 'trophy', price: 2500, color: '#000000', secondaryColor: '#ffb612', image: '⚒️', specialEffect: 'metallic' },
  { id: 'logo_dal', name: 'Lone Star Icon', category: 'trophy', price: 2500, color: '#003594', secondaryColor: '#869397', image: '⭐', specialEffect: 'metallic' },
  { id: 'logo_kc', name: 'Chief Arrowhead', category: 'trophy', price: 2500, color: '#e31837', secondaryColor: '#ffb81c', image: '🏹', specialEffect: 'glow' },
  { id: 'logo_sf', name: 'Golden Gate Red', category: 'trophy', price: 2500, color: '#aa0000', secondaryColor: '#b3995d', image: '🌉', specialEffect: 'metallic' },
  { id: 'logo_phi', name: 'Midnight Talon', category: 'trophy', price: 2200, color: '#004c54', secondaryColor: '#a5acaf', image: '🦅', specialEffect: 'matte' },
  { id: 'logo_gb', name: 'Frozen G', category: 'trophy', price: 2200, color: '#203731', secondaryColor: '#ffb612', image: '🧀', specialEffect: 'matte' },
  
  { id: 't_mvp', name: 'MVP Trophy', category: 'trophy', price: 5000, color: '#fbbf24', specialEffect: 'metallic', image: '🏆' },
  { id: 't_ball_silver', name: 'Silver Ball', category: 'trophy', price: 2000, color: '#94a3b8', specialEffect: 'metallic', image: '🏈' },
  { id: 't_ring', name: 'Blitz Ring', category: 'trophy', price: 8000, color: '#fbbf24', specialEffect: 'glow', image: '💍' },
  
  { id: 's_wood', name: 'Oak Shelf', category: 'shelf_style', price: 0, color: '#451a03' },
  { id: 's_steel', name: 'Brushed Steel', category: 'shelf_style', price: 1000, color: '#475569', specialEffect: 'metallic' },
  { id: 's_carbon', name: 'Carbon Fiber', category: 'shelf_style', price: 2500, color: '#0f172a', specialEffect: 'matte' },
];

export const COLLECTABLE_CARDS: Card[] = [
  // --- DIAMONDS ---
  { id: 'c_brady', name: 'Tom Brady', rarity: 'DIAMOND', type: 'PLAYER', stat: 'RINGS', value: '7', image: '👑' },
  { id: 'c_rice', name: 'Jerry Rice', rarity: 'DIAMOND', type: 'PLAYER', stat: 'TDs', value: '208', image: '🐐' },
  { id: 'c_sanders', name: 'Deion Sanders', rarity: 'DIAMOND', type: 'PLAYER', stat: 'SPD', value: '99', image: '🕶️' },
  { id: 'c_lewis', name: 'Ray Lewis', rarity: 'DIAMOND', type: 'PLAYER', stat: 'TKL', value: '2059', image: '⚔️' },
  { id: 'c_tucker', name: 'Justin Tucker', rarity: 'DIAMOND', type: 'KICKER', stat: 'FGM', value: '66yd', image: '🎯' },
  
  // --- PLATINUM ---
  { id: 'c_mahomes', name: 'Pat Mahomes', rarity: 'PLATINUM', type: 'PLAYER', stat: 'MVP', value: '3', image: '⚡' },
  { id: 'c_kelce', name: 'Travis Kelce', rarity: 'PLATINUM', type: 'PLAYER', stat: 'RECP', value: '900+', image: '🏹' },
  { id: 'c_donald', name: 'Aaron Donald', rarity: 'PLATINUM', type: 'PLAYER', stat: 'SACK', value: '111', image: '🦍' },
  { id: 'c_manning', name: 'Peyton Manning', rarity: 'PLATINUM', type: 'PLAYER', stat: 'IQ', value: '99', image: '🧠' },
  { id: 'c_moss', name: 'Randy Moss', rarity: 'PLATINUM', type: 'PLAYER', stat: 'JUMP', value: '99', image: '🛸' },
  { id: 'c_chiefs', name: 'KC Chiefs', rarity: 'PLATINUM', type: 'TEAM', stat: 'WINS', value: '14', image: '🏟️' },
  { id: 'c_butker', name: 'Harrison Butker', rarity: 'PLATINUM', type: 'KICKER', stat: 'CLUTCH', value: '99', image: '🦵' },
  
  // --- GOLD ---
  { id: 'c_jackson', name: 'Lamar Jackson', rarity: 'GOLD', type: 'PLAYER', stat: 'SPD', value: '96', image: '🏃' },
  { id: 'c_jefferson', name: 'J. Jefferson', rarity: 'GOLD', type: 'PLAYER', stat: 'YDS', value: '1809', image: '✈️' },
  { id: 'c_mccaffrey', name: 'C. McCaffrey', rarity: 'GOLD', type: 'PLAYER', stat: 'TD', value: '21', image: '🌪️' },
  { id: 'c_hill', name: 'Tyreek Hill', rarity: 'GOLD', type: 'PLAYER', stat: 'MPH', value: '23.2', image: '🐆' },
  { id: 'c_parsons', name: 'Micah Parsons', rarity: 'GOLD', type: 'PLAYER', stat: 'PRS', value: '106', image: '🦁' },
  { id: 'c_stroud', name: 'C.J. Stroud', rarity: 'GOLD', type: 'PLAYER', stat: 'PASS', value: '4108', image: '🎯' },
  { id: 'c_aubrey', name: 'Brandon Aubrey', rarity: 'GOLD', type: 'KICKER', stat: 'ACC', value: '95%', image: '🌟' },
  
  // --- SILVER ---
  { id: 'c_purdy', name: 'Brock Purdy', rarity: 'SILVER', type: 'PLAYER', stat: 'RAT', value: '113', image: '🍀' },
  { id: 'c_metcalf', name: 'DK Metcalf', rarity: 'SILVER', type: 'PLAYER', stat: 'STR', value: '99', image: '💪' },
  { id: 'c_sauce', name: 'Sauce Gardner', rarity: 'SILVER', type: 'PLAYER', stat: 'INT', value: '🔒', image: '🧴' },
  { id: 'c_diggs', name: 'Stefon Diggs', rarity: 'SILVER', type: 'PLAYER', stat: 'RTE', value: '95', image: '🥢' },
  { id: 'c_ravens', name: 'Balt Ravens', rarity: 'SILVER', type: 'TEAM', stat: 'DEF', value: '#1', image: '🐦' },
  
  // --- BRONZE ---
  { id: 'c_mayfield', name: 'Baker Mayfield', rarity: 'BRONZE', type: 'PLAYER', stat: 'COMP', value: '64%', image: '👨‍🍳' },
  { id: 'c_henry', name: 'Derrick Henry', rarity: 'BRONZE', type: 'PLAYER', stat: 'RUSH', value: '1167', image: '🚜' },
  { id: 'c_jets', name: 'NY Jets', rarity: 'BRONZE', type: 'TEAM', stat: 'CITY', value: 'NYC', image: '🏙️' },
  { id: 'c_bears', name: 'Chi Bears', rarity: 'BRONZE', type: 'TEAM', stat: 'HIST', value: 'OLD', image: '🐻' },
  { id: 'c_pacheco', name: 'Isiah Pacheco', rarity: 'BRONZE', type: 'PLAYER', stat: 'AGG', value: '99', image: '💢' },
  { id: 'c_boswell', name: 'Chris Boswell', rarity: 'BRONZE', type: 'KICKER', stat: 'FG', value: '88%', image: '🛠️' },
];

export const PACK_TYPES: PackType[] = [
  { id: 'p_rookie', name: 'ROOKIE_PACK', cost: 200, cardCount: 1, description: 'Budget friendly start. (1 Card)', color: '#4ade80', probabilities: { BRONZE: 70, SILVER: 25, GOLD: 5, PLATINUM: 0, DIAMOND: 0 } },
  { id: 'p_vet', name: 'VETERAN_PACK', cost: 750, cardCount: 3, description: 'Solid starters inside. (3 Cards)', color: '#60a5fa', probabilities: { BRONZE: 30, SILVER: 50, GOLD: 15, PLATINUM: 5, DIAMOND: 0 } },
  { id: 'p_allpro', name: 'ALL_PRO_PACK', cost: 1800, cardCount: 5, description: 'Guaranteed Gold or better. (5 Cards)', color: '#fbbf24', probabilities: { BRONZE: 0, SILVER: 10, GOLD: 70, PLATINUM: 15, DIAMOND: 5 } },
  { id: 'p_hof', name: 'HOF_PACK', cost: 5000, cardCount: 6, description: 'The elite selection. (6 Cards)', color: '#f472b6', probabilities: { BRONZE: 0, SILVER: 0, GOLD: 0, PLATINUM: 70, DIAMOND: 30 } },
];

// Definition of stadium infrastructure upgrade paths
export const STADIUM_UPGRADES: StadiumUpgrade[] = [
  {
    id: 's_field',
    category: 'field',
    name: 'Playing Surface',
    levels: [
      { level: 1, cost: 0, description: 'Basic dirt & patchy grass', bonusLabel: 'XP_BOOST', bonusValue: 0 },
      { level: 2, cost: 1000, description: 'Standard high-school turf', bonusLabel: 'XP_BOOST', bonusValue: 0.05 },
      { level: 3, cost: 2500, description: 'Professional hybrid grass', bonusLabel: 'XP_BOOST', bonusValue: 0.1 },
      { level: 4, cost: 5000, description: 'Heated pro-grade surface', bonusLabel: 'XP_BOOST', bonusValue: 0.15 },
      { level: 5, cost: 10000, description: 'Smart-sensor kinetic turf', bonusLabel: 'XP_BOOST', bonusValue: 0.25 },
    ]
  },
  {
    id: 's_scoreboard',
    category: 'scoreboard',
    name: 'Digital Display',
    levels: [
      { level: 1, cost: 0, description: 'Manual number flip boards', bonusLabel: 'COIN_BOOST', bonusValue: 0 },
      { level: 2, cost: 1500, description: 'Basic 480p LED display', bonusLabel: 'COIN_BOOST', bonusValue: 0.05 },
      { level: 3, cost: 3000, description: 'HD Widescreen Jumbotron', bonusLabel: 'COIN_BOOST', bonusValue: 0.1 },
      { level: 4, cost: 6000, description: '4K Panoramic Display', bonusLabel: 'COIN_BOOST', bonusValue: 0.15 },
      { level: 5, cost: 12000, description: 'Holographic Sphere Projection', bonusLabel: 'COIN_BOOST', bonusValue: 0.25 },
    ]
  },
  {
    id: 's_seating',
    category: 'seating',
    name: 'Spectator Bowl',
    levels: [
      { level: 1, cost: 0, description: 'Open field standing room', bonusLabel: 'XP_BOOST', bonusValue: 0 },
      { level: 2, cost: 2000, description: 'Aluminum bleachers', bonusLabel: 'XP_BOOST', bonusValue: 0.05 },
      { level: 3, cost: 4500, description: 'Double-tier concrete bowl', bonusLabel: 'XP_BOOST', bonusValue: 0.1 },
      { level: 4, cost: 9000, description: 'Climate controlled luxury', bonusLabel: 'XP_BOOST', bonusValue: 0.15 },
      { level: 5, cost: 18000, description: 'Floating skybox sanctuary', bonusLabel: 'XP_BOOST', bonusValue: 0.25 },
    ]
  },
  {
    id: 's_lights',
    category: 'lights',
    name: 'Floodlight System',
    levels: [
      { level: 1, cost: 0, description: 'Single lamp generators', bonusLabel: 'STREAK_BUFF', bonusValue: 0 },
      { level: 2, cost: 1200, description: 'Halogen mast arrays', bonusLabel: 'STREAK_BUFF', bonusValue: 0.05 },
      { level: 3, cost: 2800, description: 'High-intensity HID arrays', bonusLabel: 'STREAK_BUFF', bonusValue: 0.1 },
      { level: 4, cost: 5500, description: 'Smart LED synchronized RGB', bonusLabel: 'STREAK_BUFF', bonusValue: 0.15 },
      { level: 5, cost: 11000, description: 'Solar-flare atmospheric beams', bonusLabel: 'STREAK_BUFF', bonusValue: 0.25 },
    ]
  }
];

export const INITIAL_STATS: UserStats = {
  points: 500,
  xp: 0,
  division: 1,
  predictionStreak: 0,
  correctPredictions: 0,
  dailyLoungePoints: 0,
  dailyOpinionsCount: 0,
  dailyUniformsCount: 0,
  dailyScoutingSpent: 0,
  lastResetDate: new Date().toDateString(),
  inventory: ['h_standard', 'h_custom', 'j_standard', 'j_custom', 's_wood'],
  cards: [], 
  equipped: { helmet: 'h_standard', jersey: 'j_standard', pants: null, cleats: null, gloves: null, accessory: null },
  shelf: { styleId: 's_wood', slots: [null, null, null, null, null, null], level: 1 },
  customJersey: { 
    primaryColor: '#1d4ed8', 
    secondaryColor: '#ffffff', 
    numberColor: '#ffffff',
    collarColor: '#1e3a8a',
    collarAccentColor: '#ffffff',
    sleeveColor: '#1d4ed8',
    sleevePattern: 'solid',
    pattern: 'solid', 
    number: '88', 
    name: 'ROOKIE' 
  },
  customHelmet: {
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    texture: null,
    finish: 'matte'
  },
  // Default stadium levels
  stadium: {
    field: 1,
    scoreboard: 1,
    seating: 1,
    lights: 1
  }
};

export const DAILY_OPINION_LIMIT = 3;
export const DAILY_UNIFORM_LIMIT = 3;
export const OPINION_REWARD = 35;
export const UNIFORM_REWARD = 35;
