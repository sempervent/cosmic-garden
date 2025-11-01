/**
 * Seeded PRNG using Mulberry32 algorithm
 * Provides reproducible random number generation for game state
 */

export class SeededRNG {
  private state: number;

  constructor(seed: number) {
    this.state = seed;
  }

  /**
   * Generate next random number between 0 and 1
   */
  next(): number {
    this.state |= 0;
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Generate random integer between min (inclusive) and max (exclusive)
   */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min)) + min;
  }

  /**
   * Generate random float between min (inclusive) and max (exclusive)
   */
  nextFloat(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }

  /**
   * Pick random element from array
   */
  pick<T>(array: T[]): T {
    return array[this.nextInt(0, array.length)];
  }

  /**
   * Shuffle array in place using Fisher-Yates
   */
  shuffle<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = this.nextInt(0, i + 1);
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  /**
   * Generate random boolean with given probability
   */
  chance(probability: number): boolean {
    return this.next() < probability;
  }

  /**
   * Generate random 2D vector within circle
   */
  nextVector2D(maxRadius: number = 1): { x: number; y: number } {
    const angle = this.next() * Math.PI * 2;
    const radius = Math.sqrt(this.next()) * maxRadius;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  }

  /**
   * Generate random 2D vector within rectangle
   */
  nextVector2DRect(width: number, height: number): { x: number; y: number } {
    return {
      x: this.nextFloat(-width / 2, width / 2),
      y: this.nextFloat(-height / 2, height / 2),
    };
  }

  /**
   * Generate gaussian random number using Box-Muller transform
   */
  nextGaussian(mean: number = 0, stdDev: number = 1): number {
    if (this.hasSpare) {
      this.hasSpare = false;
      return this.spare * stdDev + mean;
    }

    this.hasSpare = true;
    const u = this.next();
    const v = this.next();
    const mag = stdDev * Math.sqrt(-2.0 * Math.log(u));
    this.spare = v * mag;
    return this.spare * stdDev + mean;
  }

  private hasSpare = false;
  private spare = 0;

  /**
   * Get current seed
   */
  getSeed(): number {
    return this.state;
  }

  /**
   * Set new seed
   */
  setSeed(seed: number): void {
    this.state = seed;
    this.hasSpare = false;
  }

  /**
   * Create a copy of this RNG
   */
  clone(): SeededRNG {
    const clone = new SeededRNG(this.state);
    clone.hasSpare = this.hasSpare;
    clone.spare = this.spare;
    return clone;
  }
}

/**
 * Global RNG instance
 */
let globalRNG: SeededRNG | null = null;

/**
 * Initialize global RNG with seed
 */
export function initRNG(seed: number): void {
  globalRNG = new SeededRNG(seed);
}

/**
 * Get global RNG instance
 */
export function getRNG(): SeededRNG {
  if (!globalRNG) {
    globalRNG = new SeededRNG(Date.now());
  }
  return globalRNG;
}

/**
 * Generate random seed from current time
 */
export function generateSeed(): number {
  return Date.now() ^ (Math.random() * 0x100000000);
}

/**
 * Utility functions for common random operations
 */
export const random = {
  /**
   * Random number between 0 and 1
   */
  value(): number {
    return getRNG().next();
  },

  /**
   * Random integer between min and max (exclusive)
   */
  int(min: number, max: number): number {
    return getRNG().nextInt(min, max);
  },

  /**
   * Random float between min and max
   */
  float(min: number, max: number): number {
    return getRNG().nextFloat(min, max);
  },

  /**
   * Random boolean with probability
   */
  chance(probability: number): boolean {
    return getRNG().chance(probability);
  },

  /**
   * Pick random element from array
   */
  pick<T>(array: T[]): T {
    return getRNG().pick(array);
  },

  /**
   * Shuffle array
   */
  shuffle<T>(array: T[]): T[] {
    return getRNG().shuffle([...array]);
  },

  /**
   * Random 2D vector
   */
  vector2D(maxRadius: number = 1): { x: number; y: number } {
    return getRNG().nextVector2D(maxRadius);
  },

  /**
   * Random 2D vector in rectangle
   */
  vector2DRect(width: number, height: number): { x: number; y: number } {
    return getRNG().nextVector2DRect(width, height);
  },

  /**
   * Gaussian random number
   */
  gaussian(mean: number = 0, stdDev: number = 1): number {
    return getRNG().nextGaussian(mean, stdDev);
  },
};
