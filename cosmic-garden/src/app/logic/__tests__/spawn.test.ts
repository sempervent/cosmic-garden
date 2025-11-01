import { describe, it, expect } from 'vitest';
import { generateSpawnPosition, shouldSpawnNutrient } from '../../logic/spawn';

// Minimal shapes of the state needed by these functions
interface GridLike {
  cols: number;
  rows: number;
  cell: number;
}

interface ConfigLike {
  spawnIntervalMs: [number, number];
  maxNutrientsPerKind: number;
}

describe('spawn', () => {
  it('generateSpawnPosition returns coordinates within the visible grid bounds', () => {
    const grid: GridLike = { cols: 10, rows: 8, cell: 50 };
    const config: ConfigLike = { spawnIntervalMs: [1000, 2000], maxNutrientsPerKind: 5 };

    const state: any = {
      grid,
      config,
      nutrients: [],
    };

    const containerWidth = 1000;
    const containerHeight = 800;

    const gridWidth = grid.cols * grid.cell;
    const gridHeight = grid.rows * grid.cell;
    const offsetX = (containerWidth - gridWidth) / 2;
    const offsetY = (containerHeight - gridHeight) / 2;

    const { x, y } = generateSpawnPosition(state, containerWidth, containerHeight);

    expect(x).toBeGreaterThanOrEqual(offsetX);
    expect(x).toBeLessThanOrEqual(offsetX + gridWidth);
    expect(y).toBeGreaterThanOrEqual(offsetY);
    expect(y).toBeLessThanOrEqual(offsetY + gridHeight);
  });

  it('shouldSpawnNutrient works when state.nutrients is undefined', () => {
    const grid: GridLike = { cols: 10, rows: 8, cell: 50 };
    const config: ConfigLike = { spawnIntervalMs: [1000, 2000], maxNutrientsPerKind: 5 };

    const state: any = {
      grid,
      config,
      // nutrients intentionally undefined to verify defensive handling
    };

    // A large "now" ensures timeSinceLastSpawn >> spawnInterval
    const now = 100_000;
    const result = shouldSpawnNutrient(state, now);

    expect(typeof result).toBe('boolean');
    expect(result).toBe(true);
  });
});
