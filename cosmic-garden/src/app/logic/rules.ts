import type { Seed, God, GodArchetype, NutrientId, GameState } from '../types';
import { ARCHETYPE_RULES, TOXIC_PAIRS, INCOMPATIBLE } from '../constants';
import { random } from '../rng';

/**
 * Calculate the sum of all nutrients in a seed
 */
export function sumSeed(seed: Seed): number {
  return Object.values(seed.nutrients).reduce((sum, amount) => sum + (amount || 0), 0);
}

/**
 * Pick archetype based on nutrient ratios
 */
export function pickArchetype(nutrients: Partial<Record<NutrientId, number>>): GodArchetype {
  // Calculate weighted scores for each archetype
  const scores: Record<GodArchetype, number> = {
    seraph: 0,
    leviathan: 0,
    oracle: 0,
    engine: 0,
    umbra: 0,
    wyrd: 0,
    haruspex: 0,
  };
  
  // Apply weights from archetype rules
  for (const rule of ARCHETYPE_RULES) {
    let score = 0;
    for (const [nutrient, weight] of Object.entries(rule.weights)) {
      const amount = nutrients[nutrient as NutrientId] || 0;
      score += amount * weight;
    }
    scores[rule.archetype] = score;
  }
  
  // Find the archetype with the highest score
  let bestScore = scores.seraph;
  
  for (const [, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
    }
  }
  
  // If there's a tie, pick randomly among tied archetypes
  const tiedArchetypes = Object.entries(scores)
    .filter(([, score]) => score === bestScore)
    .map(([archetype]) => archetype as GodArchetype);
  
  return random.pick(tiedArchetypes);
}

/**
 * Create a god from an ascended seed
 */
export function ascend(seed: Seed): Omit<God, 'id'> {
  const archetype = pickArchetype(seed.nutrients);
  
  // Create demand ratios based on the seed's nutrient profile
  const totalNutrients = sumSeed(seed);
  const demand: Partial<Record<NutrientId, number>> = {};
  
  for (const [nutrient, amount] of Object.entries(seed.nutrients)) {
    if (amount && amount > 0) {
      demand[nutrient as NutrientId] = amount / totalNutrients;
    }
  }
  
  return {
    gridPos: seed.gridPos,
    bornAt: Date.now(),
    hunger: 0,
    archetype,
    demand,
    stock: {},
    alive: true,
  };
}

/**
 * Apply toxicity to a seed based on nutrient combinations
 */
export function applyToxicity(seed: Seed, nutrientKind: NutrientId): number {
  let toxicityIncrease = 0;
  
  // Check for toxic pairs
  for (const [nutrient1, nutrient2] of TOXIC_PAIRS) {
    if (
      (nutrient1 === nutrientKind && seed.nutrients[nutrient2] && seed.nutrients[nutrient2]! > 0) ||
      (nutrient2 === nutrientKind && seed.nutrients[nutrient1] && seed.nutrients[nutrient1]! > 0)
    ) {
      toxicityIncrease += 3; // Instant toxicity spike
    }
  }
  
  return toxicityIncrease;
}

/**
 * Check if a seed should die from toxicity
 */
export function checkToxicityDeath(seed: Seed): boolean {
  return seed.toxicity >= 9; // 3 toxic pairs = death
}

/**
 * Check if a seed should starve
 */
export function checkStarvation(seed: Seed, config: { seedStarveMinMs: number; seedStarveMaxMs: number }): boolean {
  if (!seed.alive) return false;
  
  const timeSinceLastFed = Date.now() - seed.lastFedAt;
  const starveTime = random.int(config.seedStarveMinMs, config.seedStarveMaxMs);
  
  return timeSinceLastFed > starveTime;
}

/**
 * Check if a seed is ready for ascension
 */
export function checkAscension(seed: Seed, threshold: number): boolean {
  return seed.alive && sumSeed(seed) >= threshold;
}

/**
 * Check if two gods are incompatible
 */
export function areIncompatible(god1: God, god2: God): boolean {
  return INCOMPATIBLE.some(([type1, type2]) => 
    (god1.archetype === type1 && god2.archetype === type2) ||
    (god1.archetype === type2 && god2.archetype === type1)
  );
}

/**
 * Check if two gods are compatible
 */
export function areCompatible(god1: God, god2: God): boolean {
  return !areIncompatible(god1, god2);
}

/**
 * Resolve war between two incompatible gods
 */
export function resolveWar(god1: God, god2: God): { winner: God; loser: God } {
  // Calculate advantage based on stock total and time alive
  const god1Advantage = Object.values(god1.stock).reduce((sum, amount) => sum + (amount || 0), 0) + 
                       (Date.now() - god1.bornAt) / 1000;
  const god2Advantage = Object.values(god2.stock).reduce((sum, amount) => sum + (amount || 0), 0) + 
                       (Date.now() - god2.bornAt) / 1000;
  
  // Add some randomness
  const god1Roll = god1Advantage + random.float(-10, 10);
  const god2Roll = god2Advantage + random.float(-10, 10);
  
  if (god1Roll > god2Roll) {
    return { winner: god1, loser: god2 };
  } else {
    return { winner: god2, loser: god1 };
  }
}

/**
 * Calculate god hunger increase rate
 */
export function calculateHungerRate(god: God): number {
  // Base hunger rate
  let rate = 0.1;
  
  // Increase rate if demand is not met
  const unmetDemand = Object.entries(god.demand).some(([nutrient, required]) => {
    const current = god.stock[nutrient as NutrientId] || 0;
    return current < (required || 0) * 0.5; // Less than 50% of required
  });
  
  if (unmetDemand) {
    rate *= 2; // Double hunger rate if demand not met
  }
  
  return rate;
}

/**
 * Calculate god damage from hunger
 */
export function calculateHungerDamage(god: God): number {
  if (god.hunger < 80) return 0; // No damage until very hungry
  
  const damageRate = (god.hunger - 80) / 20; // 0-1 based on hunger level
  return damageRate * 0.05; // 5% max damage per second
}

/**
 * Check if a god should die from hunger
 */
export function checkGodDeath(god: God): boolean {
  return god.hunger >= 100;
}

/**
 * Feed a seed with a nutrient
 */
export function feedSeed(seed: Seed, nutrientKind: NutrientId, amount: number = 1): Seed {
  const newNutrients = { ...seed.nutrients };
  newNutrients[nutrientKind] = (newNutrients[nutrientKind] || 0) + amount;
  
  // Apply toxicity
  const toxicityIncrease = applyToxicity(seed, nutrientKind);
  const newToxicity = seed.toxicity + toxicityIncrease;
  
  return {
    ...seed,
    nutrients: newNutrients,
    toxicity: newToxicity,
    lastFedAt: Date.now(),
    alive: newToxicity < 9, // Die if toxicity too high
  };
}

/**
 * Feed a god with a nutrient
 */
export function feedGod(god: God, nutrientKind: NutrientId | string, amount: number = 1): God {
  const newStock = { ...god.stock };
  newStock[nutrientKind as keyof typeof newStock] = (newStock[nutrientKind as keyof typeof newStock] || 0) + amount;
  
  // Reduce hunger based on how well this matches demand
  const demand = god.demand[nutrientKind as keyof typeof god.demand] || 0;
  const hungerReduction = amount * (1 + demand) * 10; // More reduction if it matches demand
  
  return {
    ...god,
    stock: newStock,
    hunger: Math.max(0, god.hunger - hungerReduction),
  };
}

/**
 * Check if the game has ended
 */
export function checkGameEnd(state: GameState): 'win' | 'lose' | 'stalemate' | 'continue' {
  const aliveSeeds = state.seeds.filter(seed => seed.alive);
  const aliveGods = state.gods.filter(god => god.alive);
  
  // Win condition: 11 compatible gods
  if (aliveGods.length >= 11) {
    // Check if all gods are compatible
    let allCompatible = true;
    for (let i = 0; i < aliveGods.length; i++) {
      for (let j = i + 1; j < aliveGods.length; j++) {
        if (areIncompatible(aliveGods[i], aliveGods[j])) {
          allCompatible = false;
          break;
        }
      }
      if (!allCompatible) break;
    }
    
    if (allCompatible) {
      return 'win';
    }
  }
  
  // Lose condition: no seeds and no gods
  if (aliveSeeds.length === 0 && aliveGods.length === 0) {
    return 'lose';
  }
  
  // Stalemate condition: too many wars reducing god count
  if (aliveGods.length < 3 && aliveSeeds.length === 0) {
    return 'stalemate';
  }
  
  return 'continue';
}

/**
 * Get all incompatible god pairs in the current state
 */
export function getIncompatiblePairs(gods: God[]): Array<[God, God]> {
  const pairs: Array<[God, God]> = [];
  
  for (let i = 0; i < gods.length; i++) {
    for (let j = i + 1; j < gods.length; j++) {
      if (gods[i].alive && gods[j].alive && areIncompatible(gods[i], gods[j])) {
        pairs.push([gods[i], gods[j]]);
      }
    }
  }
  
  return pairs;
}
