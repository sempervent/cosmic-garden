import { describe, it, expect } from 'vitest';
import { 
  sumSeed, 
  pickArchetype, 
  ascend, 
  applyToxicity, 
  checkToxicityDeath, 
  checkStarvation, 
  checkAscension,
  areIncompatible,
  areCompatible,
  feedSeed,
  feedGod,
  checkGameEnd
} from '../rules';
import type { Seed, God, GameState } from '../../types';

describe('Game Rules', () => {
  describe('sumSeed', () => {
    it('should calculate total nutrients correctly', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: { chaos: 3, order: 2, light: 1 },
        alive: true,
        toxicity: 0,
      };
      
      expect(sumSeed(seed)).toBe(6);
    });

    it('should handle empty nutrients', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: {},
        alive: true,
        toxicity: 0,
      };
      
      expect(sumSeed(seed)).toBe(0);
    });
  });

  describe('pickArchetype', () => {
    it('should pick seraph for light-heavy nutrients', () => {
      const nutrients = { light: 5, order: 2, ember: 1 };
      const archetype = pickArchetype(nutrients);
      expect(archetype).toBe('seraph');
    });

    it('should pick leviathan for tide-heavy nutrients', () => {
      const nutrients = { tide: 4, decay: 2, chaos: 1 };
      const archetype = pickArchetype(nutrients);
      expect(archetype).toBe('leviathan');
    });

    it('should pick oracle for dream-heavy nutrients', () => {
      const nutrients = { dream: 5, light: 1, order: 1 };
      const archetype = pickArchetype(nutrients);
      expect(archetype).toBe('oracle');
    });
  });

  describe('ascend', () => {
    it('should create a god with correct archetype', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 1, y: 1 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: { light: 5, order: 3, ember: 2 },
        alive: true,
        toxicity: 0,
      };

      const god = ascend(seed);
      expect(god.archetype).toBe('seraph');
      expect(god.gridPos).toEqual({ x: 1, y: 1 });
      expect(god.alive).toBe(true);
      expect(god.hunger).toBe(0);
    });
  });

  describe('applyToxicity', () => {
    it('should apply toxicity for toxic pairs', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: { chaos: 2, order: 1 },
        alive: true,
        toxicity: 0,
      };

      const toxicityIncrease = applyToxicity(seed, 'order');
      expect(toxicityIncrease).toBe(3); // chaos + order is toxic
    });

    it('should not apply toxicity for non-toxic combinations', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: { light: 2, ember: 1 },
        alive: true,
        toxicity: 0,
      };

      const toxicityIncrease = applyToxicity(seed, 'light');
      expect(toxicityIncrease).toBe(0);
    });
  });

  describe('checkToxicityDeath', () => {
    it('should return true for high toxicity', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: {},
        alive: true,
        toxicity: 9,
      };

      expect(checkToxicityDeath(seed)).toBe(true);
    });

    it('should return false for low toxicity', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: {},
        alive: true,
        toxicity: 5,
      };

      expect(checkToxicityDeath(seed)).toBe(false);
    });
  });

  describe('checkStarvation', () => {
    it('should return true for old unfed seed', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now() - 70000, // 70 seconds ago
        lastFedAt: Date.now() - 70000,
        nutrients: {},
        alive: true,
        toxicity: 0,
      };

      const config = { seedStarveMinMs: 30000, seedStarveMaxMs: 60000 };
      expect(checkStarvation(seed, config)).toBe(true);
    });

    it('should return false for recently fed seed', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now() - 70000,
        lastFedAt: Date.now() - 10000, // Fed 10 seconds ago
        nutrients: {},
        alive: true,
        toxicity: 0,
      };

      const config = { seedStarveMinMs: 30000, seedStarveMaxMs: 60000 };
      expect(checkStarvation(seed, config)).toBe(false);
    });
  });

  describe('checkAscension', () => {
    it('should return true when nutrient sum meets threshold', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: { chaos: 5, order: 3, light: 3 },
        alive: true,
        toxicity: 0,
      };

      expect(checkAscension(seed, 11)).toBe(true);
    });

    it('should return false when nutrient sum is below threshold', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: { chaos: 3, order: 2 },
        alive: true,
        toxicity: 0,
      };

      expect(checkAscension(seed, 11)).toBe(false);
    });
  });

  describe('compatibility', () => {
    const god1: God = {
      id: 'god1',
      gridPos: { x: 0, y: 0 },
      bornAt: Date.now(),
      hunger: 0,
      archetype: 'seraph',
      demand: {},
      stock: {},
      alive: true,
    };

    const god2: God = {
      id: 'god2',
      gridPos: { x: 1, y: 0 },
      bornAt: Date.now(),
      hunger: 0,
      archetype: 'umbra',
      demand: {},
      stock: {},
      alive: true,
    };

    it('should detect incompatible gods', () => {
      expect(areIncompatible(god1, god2)).toBe(true);
    });

    it('should detect compatible gods', () => {
      const compatibleGod: God = {
        ...god2,
        archetype: 'engine',
      };
      expect(areCompatible(god1, compatibleGod)).toBe(true);
    });
  });

  describe('feedSeed', () => {
    it('should add nutrients to seed', () => {
      const now = Date.now();
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: now,
        lastFedAt: now - 1000, // 1 second ago
        nutrients: { chaos: 2 },
        alive: true,
        toxicity: 0,
      };

      const fedSeed = feedSeed(seed, 'chaos', 1);
      expect(fedSeed.nutrients.chaos).toBe(3);
      expect(fedSeed.lastFedAt).toBeGreaterThan(seed.lastFedAt);
    });

    it('should apply toxicity for toxic combinations', () => {
      const seed: Seed = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        lastFedAt: Date.now(),
        nutrients: { chaos: 2 },
        alive: true,
        toxicity: 0,
      };

      const fedSeed = feedSeed(seed, 'order', 1);
      expect(fedSeed.toxicity).toBe(3); // chaos + order is toxic
    });
  });

  describe('feedGod', () => {
    it('should add nutrients to god stock', () => {
      const god: God = {
        id: 'test',
        gridPos: { x: 0, y: 0 },
        bornAt: Date.now(),
        hunger: 50,
        archetype: 'seraph',
        demand: { light: 0.5 },
        stock: { light: 2 },
        alive: true,
      };

      const fedGod = feedGod(god, 'light', 1);
      expect(fedGod.stock.light).toBe(3);
      expect(fedGod.hunger).toBeLessThan(god.hunger);
    });
  });

  describe('checkGameEnd', () => {
    it('should return win for 11 compatible gods', () => {
      const gods: God[] = Array.from({ length: 11 }, (_, i) => ({
        id: `god${i}`,
        gridPos: { x: i % 7, y: Math.floor(i / 7) },
        bornAt: Date.now(),
        hunger: 0,
        archetype: 'seraph', // All same archetype = compatible
        demand: {},
        stock: {},
        alive: true,
      }));

      const state: GameState = {
        grid: { cols: 7, rows: 5, cell: 80 },
        seeds: [],
        gods,
        nutrients: [],
        storyTag: '',
        log: [],
        config: {
          hybridMode: false,
          entropySeedCap: 7,
          seedStarveMinMs: 30000,
          seedStarveMaxMs: 60000,
          ascensionThreshold: 11,
          maxNutrientsPerKind: 11,
          spawnIntervalMs: [2000, 5000],
          toxicPairs: [],
        },
        rngSeed: 12345,
        audioEnabled: true,
      };

      expect(checkGameEnd(state)).toBe('win');
    });

    it('should return lose for no seeds and no gods', () => {
      const state: GameState = {
        grid: { cols: 7, rows: 5, cell: 80 },
        seeds: [],
        gods: [],
        nutrients: [],
        storyTag: '',
        log: [],
        config: {
          hybridMode: false,
          entropySeedCap: 7,
          seedStarveMinMs: 30000,
          seedStarveMaxMs: 60000,
          ascensionThreshold: 11,
          maxNutrientsPerKind: 11,
          spawnIntervalMs: [2000, 5000],
          toxicPairs: [],
        },
        rngSeed: 12345,
        audioEnabled: true,
      };

      expect(checkGameEnd(state)).toBe('lose');
    });
  });
});
