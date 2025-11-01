import type { GodArchetype, NutrientId, GodNutrientId, NutrientVisual, GodVisual } from './types';

// Base nutrients (available from start)
export const BASE_NUTRIENTS: NutrientId[] = [
  "chaos", "order", "dream", "decay", "light", "ember", "tide"
];

// God-only nutrients (unlocked after ascension)
export const GOD_NUTRIENTS: GodNutrientId[] = [
  "void_salt", "sun_blood", "echo", "prism", "wyrm", "halo", "rift"
];

// All nutrients combined
export const ALL_NUTRIENTS = [...BASE_NUTRIENTS, ...GOD_NUTRIENTS];

// Archetype rules for ascension
export const ARCHETYPE_RULES = [
  { archetype: "seraph" as GodArchetype, weights: { light: 3, order: 2, ember: 2 } },
  { archetype: "leviathan" as GodArchetype, weights: { tide: 3, decay: 2, chaos: 1 } },
  { archetype: "oracle" as GodArchetype, weights: { dream: 3, light: 1, order: 1 } },
  { archetype: "engine" as GodArchetype, weights: { order: 3, ember: 2 } },
  { archetype: "umbra" as GodArchetype, weights: { decay: 3, chaos: 2 } },
  { archetype: "wyrd" as GodArchetype, weights: { dream: 2, chaos: 2, tide: 1 } },
  { archetype: "haruspex" as GodArchetype, weights: { ember: 2, light: 1, decay: 1 } },
] as const;

// God compatibility matrix
export const COMPATIBILITY: Record<GodArchetype, GodArchetype[]> = {
  seraph: ["engine", "oracle"],
  leviathan: ["umbra", "wyrd"],
  oracle: ["seraph", "wyrd"],
  engine: ["seraph", "haruspex"],
  wyrd: ["oracle", "leviathan"],
  umbra: ["leviathan", "haruspex"],
  haruspex: ["engine", "umbra"],
};

// Incompatible god pairs (trigger wars)
export const INCOMPATIBLE: Array<[GodArchetype, GodArchetype]> = [
  ["seraph", "umbra"],
  ["engine", "leviathan"],
  ["oracle", "engine"],
];

// Toxic nutrient pairs (instant toxicity)
export const TOXIC_PAIRS: Array<[NutrientId, NutrientId]> = [
  ["chaos", "order"],
  ["light", "decay"],
  ["dream", "ember"],
];

// Game configuration defaults
export const DEFAULT_CONFIG = {
  hybridMode: false,
  entropySeedCap: 7,
  seedStarveMinMs: 90000, // 90 seconds
  seedStarveMaxMs: 90000, // 90 seconds (fixed at 90s)
  ascensionThreshold: 11,
  maxNutrientsPerKind: 11,
  spawnIntervalMs: [500, 1000] as [number, number], // Faster continuous spawning
  nutrientTargetOnscreen: 7,
  maxConcurrentNutrientSpawn: 7,
  seedTargetOnBoard: 12,
  seedSpawnIntervalMs: [12000, 22000] as [number, number],
  toxicPairs: TOXIC_PAIRS,
};

// Visual properties for gods
export const GOD_VISUALS: Record<GodArchetype, GodVisual> = {
  seraph: { glyph: '☀', color: '#F59E0B', animation: 'pulse', complexity: 3 },
  leviathan: { glyph: '🌊', color: '#10B981', animation: 'wave', complexity: 4 },
  oracle: { glyph: '👁', color: '#8B5CF6', animation: 'pulse', complexity: 2 },
  engine: { glyph: '⚙', color: '#6B7280', animation: 'rotate', complexity: 3 },
  umbra: { glyph: '🌑', color: '#1F2937', animation: 'static', complexity: 2 },
  wyrd: { glyph: '🌀', color: '#EC4899', animation: 'wave', complexity: 5 },
  haruspex: { glyph: '🔮', color: '#7C3AED', animation: 'pulse', complexity: 3 },
};

// Story templates for different events
export const STORY_TEMPLATES = {
  seed_fed: [
    "The {nutrient} whispers to the seed...",
    "Life force flows through {nutrient}...",
    "The seed hungers for more {nutrient}...",
  ],
  seed_death: [
    "The seed withers in the cosmic void...",
    "Life fades from the garden...",
    "Another soul lost to entropy...",
  ],
  seed_ascension: [
    "The seed transcends mortal form!",
    "A new god awakens in the garden...",
    "Divine energy surges through the cosmos...",
  ],
  god_birth: [
    "A {archetype} emerges from the chaos...",
    "The {archetype} god takes its place...",
    "Divine power manifests as {archetype}...",
  ],
  god_death: [
    "The {archetype} god falls...",
    "Divine light fades from the garden...",
    "The {archetype} returns to the void...",
  ],
  god_war: [
    "The {archetype1} and {archetype2} clash!",
    "Divine war erupts in the garden...",
    "The gods battle for supremacy...",
  ],
  toxic_shock: [
    "Toxic energies collide!",
    "The seed recoils from poison...",
    "Chaos and order cannot coexist...",
  ],
  pantheon_milestone: [
    "The pantheon grows stronger...",
    "Divine harmony resonates...",
    "The cosmic balance shifts...",
  ],
  game_end: [
    "The garden reaches its final form...",
    "The cosmic cycle completes...",
    "All returns to the void...",
  ],
};

// Audio configuration
export const AUDIO_CONFIG = {
  sampleRate: 44100,
  bufferSize: 4096,
  masterGain: 0.3,
  godVoices: {
    seraph: { frequency: 880, type: 'sine' },
    leviathan: { frequency: 110, type: 'sawtooth' },
    oracle: { frequency: 440, type: 'triangle' },
    engine: { frequency: 220, type: 'square' },
    umbra: { frequency: 55, type: 'sawtooth' },
    wyrd: { frequency: 330, type: 'sine' },
    haruspex: { frequency: 660, type: 'triangle' },
  },
};

// Grid configuration
export const GRID_CONFIG = {
  defaultCols: 7,
  defaultRows: 7,
  cellSize: 80,
  padding: 20,
  seedPositions: [
    // a wider spread across a 7x7 board
    { x: 1, y: 1 }, { x: 3, y: 1 }, { x: 5, y: 1 },
    { x: 0, y: 3 }, { x: 2, y: 3 }, { x: 4, y: 3 }, { x: 6, y: 3 },
    { x: 1, y: 5 }, { x: 3, y: 5 }, { x: 5, y: 5 },
    { x: 2, y: 6 }, { x: 4, y: 6 }
  ],
};

// Animation timing
export const ANIMATION_TIMING = {
  fast: 150,
  normal: 300,
  slow: 500,
  verySlow: 1000,
};

// Nutrient visuals - MASSIVE for visibility
export const NUTRIENT_VISUALS: Record<NutrientId | GodNutrientId, NutrientVisual> = {
  // Base nutrients - HUGE for easy clicking
  chaos: { shape: 'circle', size: 64, color: '#ff6b6b', glowIntensity: 1.0 },
  order: { shape: 'diamond', size: 64, color: '#4ecdc4', glowIntensity: 1.0 },
  dream: { shape: 'triangle', size: 64, color: '#45b7d1', glowIntensity: 1.0 },
  decay: { shape: 'hexagon', size: 64, color: '#96ceb4', glowIntensity: 1.0 },
  light: { shape: 'circle', size: 64, color: '#feca57', glowIntensity: 1.0 },
  ember: { shape: 'triangle', size: 64, color: '#ff9ff3', glowIntensity: 1.0 },
  tide: { shape: 'diamond', size: 64, color: '#54a0ff', glowIntensity: 1.0 },
  
  // God nutrients - even larger
  void_salt: { shape: 'hexagon', size: 72, color: '#2c2c54', glowIntensity: 1.0 },
  sun_blood: { shape: 'circle', size: 72, color: '#ff6348', glowIntensity: 1.0 },
  echo: { shape: 'triangle', size: 72, color: '#a55eea', glowIntensity: 1.0 },
  prism: { shape: 'diamond', size: 72, color: '#26de81', glowIntensity: 1.0 },
  wyrm: { shape: 'hexagon', size: 72, color: '#fd79a8', glowIntensity: 1.0 },
  halo: { shape: 'circle', size: 72, color: '#fdcb6e', glowIntensity: 1.0 },
  rift: { shape: 'triangle', size: 72, color: '#6c5ce7', glowIntensity: 1.0 },
};

// Game physics - smooth arcing motion
export const PHYSICS = {
  nutrientDriftSpeed: 0.005, // Slow smooth motion (0.005 = 5px/s at dt=1000) - slower for easier clicking
  nutrientJitter: 0.08, // Small Brownian jitter for arcs
  nutrientDamping: 0.998, // Gentle damping
  nutrientAngularVelocity: 0.003, // Rotation for arc-like motion
  godHungerRate: 0.1, // per second
  godDamageRate: 0.05, // per second when hungry
  warResolutionTime: 2000, // ms
};