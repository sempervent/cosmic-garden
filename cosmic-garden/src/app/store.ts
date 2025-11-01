import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { 
  GameState, 
  Seed, 
  God, 
  Nutrient, 
  Vec2, 
  GridSpec, 
  GameConfig,
  DragState,
  AudioState,
  GameStats
} from './types';
import { DEFAULT_CONFIG, GRID_CONFIG } from './constants';
import { initRNG, generateSeed } from './rng';

interface GameStore extends GameState {
  // Drag state
  dragState: DragState;
  
  // Audio state
  audioState: AudioState;
  
  // Game stats
  stats: GameStats;
  
  // Actions
  setGrid: (grid: GridSpec) => void;
  addSeed: (seed: Omit<Seed, 'id'>) => void;
  removeSeed: (id: string) => void;
  updateSeed: (id: string, updates: Partial<Seed>) => void;
  addGod: (god: Omit<God, 'id'>) => void;
  removeGod: (id: string) => void;
  updateGod: (id: string, updates: Partial<God>) => void;
  addNutrient: (nutrient: Omit<Nutrient, 'id'>) => void;
  removeNutrient: (id: string) => void;
  updateNutrient: (id: string, updates: Partial<Nutrient>) => void;
  setStoryTag: (tag: string) => void;
  addLogEvent: (event: { tag: string; text: string }) => void;
  updateConfig: (config: Partial<GameConfig>) => void;
  setRngSeed: (seed: number) => void;
  setAudioEnabled: (enabled: boolean) => void;
  
  // Drag actions
  startDrag: (nutrientId: string, offset: Vec2) => void;
  updateDrag: (pos: Vec2) => void;
  endDrag: () => void;
  
  // Audio actions
  setMasterGain: (gain: number) => void;
  setMuted: (muted: boolean) => void;
  updateGodRatios: (ratios: Record<string, number>) => void;
  
  // Game actions
  resetGame: () => void;
  initializeGame: () => void;
  
  // Stats actions
  updateStats: (updates: Partial<GameStats>) => void;
}

const createInitialSeeds = (grid: GridSpec): Seed[] => {
  const seeds: Seed[] = [];
  const now = Date.now();
  
  GRID_CONFIG.seedPositions.forEach((pos) => {
    if (pos.x < grid.cols && pos.y < grid.rows) {
      seeds.push({
        id: nanoid(),
        gridPos: pos,
        bornAt: now,
        lastFedAt: now,
        nutrients: {},
        alive: true,
        toxicity: 0,
      });
    }
  });
  
  return seeds;
};

const createInitialGrid = (): GridSpec => {
  return {
    cols: GRID_CONFIG.defaultCols,
    rows: GRID_CONFIG.defaultRows,
    cell: GRID_CONFIG.cellSize,
  };
};

export const useGameStore = create<GameStore>((set, get) => ({
  // Initial state
  grid: createInitialGrid(),
  seeds: [],
  gods: [],
  nutrients: [],
  storyTag: "The cosmic garden awakens...",
  log: [],
  config: { ...DEFAULT_CONFIG },
  rngSeed: generateSeed(),
  audioEnabled: true,
  
  // Drag state
  dragState: {
    isDragging: false,
    draggedNutrient: null,
    dragOffset: { x: 0, y: 0 },
  },
  
  // Audio state
  audioState: {
    masterGain: 0.3,
    isMuted: false,
    godRatios: {
      seraph: 0,
      leviathan: 0,
      oracle: 0,
      engine: 0,
      umbra: 0,
      wyrd: 0,
      haruspex: 0,
    },
  },
  
  // Game stats
  stats: {
    totalSeeds: 0,
    totalGods: 0,
    totalDeaths: 0,
    peakGods: 0,
    startTime: Date.now(),
    lastSaveTime: Date.now(),
  },
  
  // Actions
  setGrid: (grid) => set({ grid }),
  
  addSeed: (seedData) => set((state) => ({
    seeds: [...state.seeds, { ...seedData, id: nanoid() }],
    stats: {
      ...state.stats,
      totalSeeds: state.stats.totalSeeds + 1,
    },
  })),
  
  removeSeed: (id) => set((state) => ({
    seeds: state.seeds.filter(seed => seed.id !== id),
  })),
  
  updateSeed: (id, updates) => set((state) => ({
    seeds: state.seeds.map(seed => 
      seed.id === id ? { ...seed, ...updates } : seed
    ),
  })),
  
  addGod: (godData) => set((state) => {
    const newGod = { ...godData, id: nanoid() };
    return {
      gods: [...state.gods, newGod],
      stats: {
        ...state.stats,
        totalGods: state.stats.totalGods + 1,
        peakGods: Math.max(state.stats.peakGods, state.gods.length + 1),
      },
    };
  }),
  
  removeGod: (id) => set((state) => ({
    gods: state.gods.filter(god => god.id !== id),
  })),
  
  updateGod: (id, updates) => set((state) => ({
    gods: state.gods.map(god => 
      god.id === id ? { ...god, ...updates } : god
    ),
  })),
  
  addNutrient: (nutrientData) => set((state) => {
    // Ensure angle is always valid
    const angle = nutrientData.angle !== undefined && !Number.isNaN(nutrientData.angle) 
      ? nutrientData.angle 
      : 0;
    return {
      nutrients: [...state.nutrients, { ...nutrientData, id: nanoid(), angle }],
    };
  }),
  
  removeNutrient: (id) => set((state) => ({
    nutrients: state.nutrients.filter(nutrient => nutrient.id !== id),
  })),
  
  updateNutrient: (id, updates) => set((state) => ({
    nutrients: state.nutrients.map(nutrient => {
      if (nutrient.id === id) {
        const updated = { ...nutrient, ...updates };
        // Ensure angle is always valid
        if (updated.angle === undefined || Number.isNaN(updated.angle)) {
          updated.angle = 0;
        }
        return updated;
      }
      // Ensure all nutrients have valid angle
      if (nutrient.angle === undefined || Number.isNaN(nutrient.angle)) {
        return { ...nutrient, angle: 0 };
      }
      return nutrient;
    }),
  })),
  
  setStoryTag: (tag) => set({ storyTag: tag }),
  
  addLogEvent: (event) => set((state) => ({
    log: [
      {
        time: Date.now(),
        tag: event.tag,
        text: event.text,
      },
      ...state.log.slice(0, 199), // Keep max 200 events
    ],
  })),
  
  updateConfig: (config) => set((state) => ({
    config: { ...state.config, ...config },
  })),
  
  setRngSeed: (seed) => {
    set({ rngSeed: seed });
    initRNG(seed);
  },
  
  setAudioEnabled: (enabled) => set({ audioEnabled: enabled }),
  
  // Drag actions
  startDrag: (nutrientId, offset) => set({
    dragState: {
      isDragging: true,
      draggedNutrient: nutrientId,
      dragOffset: offset,
    },
  }),
  
  updateDrag: (pos) => set((state) => {
    if (!state.dragState.isDragging || !state.dragState.draggedNutrient) {
      return state;
    }
    
    const nutrientId = state.dragState.draggedNutrient;
    return {
      nutrients: state.nutrients.map(nutrient =>
        nutrient.id === nutrientId
          ? { ...nutrient, pos: { x: pos.x - state.dragState.dragOffset.x, y: pos.y - state.dragState.dragOffset.y }, vel: { x: 0, y: 0 } }
          : nutrient
      ),
    };
  }),
  
  endDrag: () => set({
    dragState: {
      isDragging: false,
      draggedNutrient: null,
      dragOffset: { x: 0, y: 0 },
    },
  }),
  
  // Audio actions
  setMasterGain: (gain) => set((state) => ({
    audioState: { ...state.audioState, masterGain: gain },
  })),
  
  setMuted: (muted) => set((state) => ({
    audioState: { ...state.audioState, isMuted: muted },
  })),
  
  updateGodRatios: (ratios) => set((state) => ({
    audioState: { ...state.audioState, godRatios: ratios },
  })),
  
  // Game actions
  resetGame: () => {
    const newSeed = generateSeed();
    set({
      grid: createInitialGrid(),
      seeds: createInitialSeeds(createInitialGrid()),
      gods: [],
      nutrients: [],
      storyTag: "The cosmic garden awakens...",
      log: [],
      config: { ...DEFAULT_CONFIG },
      rngSeed: newSeed,
      audioEnabled: true,
      dragState: {
        isDragging: false,
        draggedNutrient: null,
        dragOffset: { x: 0, y: 0 },
      },
      audioState: {
        masterGain: 0.3,
        isMuted: false,
        godRatios: {
          seraph: 0,
          leviathan: 0,
          oracle: 0,
          engine: 0,
          umbra: 0,
          wyrd: 0,
          haruspex: 0,
        },
      },
      stats: {
        totalSeeds: 0,
        totalGods: 0,
        totalDeaths: 0,
        peakGods: 0,
        startTime: Date.now(),
        lastSaveTime: Date.now(),
      },
    });
    initRNG(newSeed);
  },
  
  initializeGame: () => {
    const state = get();
    const grid = createInitialGrid();
    const seeds = createInitialSeeds(grid);
    const seed = generateSeed();
    
    set({
      grid,
      seeds,
      rngSeed: seed,
      stats: {
        ...state.stats,
        totalSeeds: seeds.length,
        startTime: Date.now(),
        lastSaveTime: Date.now(),
      },
    });
    
    initRNG(seed);
  },
  
  // Stats actions
  updateStats: (updates) => set((state) => ({
    stats: { ...state.stats, ...updates },
  })),
}));

// Initialize the game when the store is created
useGameStore.getState().initializeGame();
