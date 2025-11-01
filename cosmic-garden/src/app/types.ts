export type NutrientId =
  | "chaos" | "order" | "dream" | "decay" | "light" | "ember" | "tide";

// Seven god-only nutrients, unlocked post-ascension
export type GodNutrientId =
  | "void_salt" | "sun_blood" | "echo" | "prism" | "wyrm" | "halo" | "rift";

export type NutrientShape = 'circle' | 'triangle' | 'diamond' | 'hexagon';

export interface NutrientVisual {
  shape: NutrientShape;
  size: number;
  color: string;
  glowIntensity: number;
}

export interface Vec2 { 
  x: number; 
  y: number; 
}

export interface GridSpec { 
  cols: number; 
  rows: number; 
  cell: number; 
}

export interface Seed {
  id: string;
  gridPos: Vec2;               // fixed node on grid
  bornAt: number;              // ms
  lastFedAt: number;           // ms
  nutrients: Partial<Record<NutrientId, number>>; // cumulative
  alive: boolean;
  toxicity: number;            // accum toxic points
}

export type GodArchetype =
  | "haruspex" | "leviathan" | "seraph" | "engine" | "oracle" | "wyrd" | "umbra";

export interface God {
  id: string;
  gridPos: Vec2;
  bornAt: number;
  hunger: number; // 0..100
  archetype: GodArchetype;
  demand: Partial<Record<NutrientId | GodNutrientId, number>>; // desired ratios
  stock: Partial<Record<NutrientId | GodNutrientId, number>>;   // fed amounts
  alive: boolean;
}

export interface Nutrient {
  id: string;
  kind: NutrientId | GodNutrientId;
  pos: Vec2;          // absolute px within garden SVG
  vel: Vec2;          // drift
  angle: number;      // rotation for arc-like motion
  bornAt: number;
  ttlMs: number;      // decay time
}

export interface StoryEvent { 
  time: number; 
  tag: string; 
  text: string; 
}

export interface GameConfig {
  hybridMode: boolean;
  entropySeedCap: number;      // 7
  seedStarveMinMs: number;     // 30_000
  seedStarveMaxMs: number;     // 60_000
  ascensionThreshold: number;  // sum(nutrients) >= 11
  maxNutrientsPerKind: number; // 11 on-screen
  spawnIntervalMs: [number, number]; // random between
  toxicPairs: Array<[NutrientId, NutrientId]>; // instant toxicity hits
  // New gameplay tuning
  nutrientTargetOnscreen?: number;      // desired concurrent nutrients visible
  maxConcurrentNutrientSpawn?: number;  // burst per tick
  seedTargetOnBoard?: number;           // desired seeds present for progression
  seedSpawnIntervalMs?: [number, number];
}

export interface GameState {
  grid: GridSpec;
  seeds: Seed[];
  gods: God[];
  nutrients: Nutrient[];
  storyTag: string;
  log: StoryEvent[]; // newest first
  config: GameConfig;
  rngSeed: number;
  audioEnabled: boolean;
}

// Additional types for game mechanics
export interface DragState {
  isDragging: boolean;
  draggedNutrient: string | null;
  dragOffset: Vec2;
}

export interface AudioState {
  masterGain: number;
  isMuted: boolean;
  godRatios: Record<GodArchetype, number>;
}

export interface GameStats {
  totalSeeds: number;
  totalGods: number;
  totalDeaths: number;
  peakGods: number;
  startTime: number;
  lastSaveTime: number;
}

// Event types for story system
export type StoryEventType = 
  | "seed_fed" 
  | "seed_death" 
  | "seed_ascension" 
  | "god_birth" 
  | "god_death" 
  | "god_war" 
  | "toxic_shock" 
  | "pantheon_milestone"
  | "game_end";

// Nutrient visual properties
export interface NutrientVisual {
  shape: 'circle' | 'triangle' | 'diamond' | 'hexagon';
  color: string;
  size: number;
  glowIntensity: number;
}

// God visual properties
export interface GodVisual {
  glyph: string;
  color: string;
  animation: 'pulse' | 'rotate' | 'wave' | 'static';
  complexity: number;
}
