import type { GameState, Nutrient, NutrientId, GodNutrientId } from '../types';
import { BASE_NUTRIENTS, GOD_NUTRIENTS, PHYSICS } from '../constants';
import { random } from '../rng';

/**
 * Check if we should spawn a new nutrient
 */
export function shouldSpawnNutrient(state: GameState, now: number): boolean {
  const { config } = state;
  const [minInterval, maxInterval] = config.spawnIntervalMs;
  
  // Check if enough time has passed since last spawn
  const nutrients = state.nutrients ?? [];
  const lastSpawn = nutrients.length > 0 
    ? Math.max(...nutrients.map(n => n.bornAt))
    : 0;
  
  const timeSinceLastSpawn = now - lastSpawn;
  const spawnInterval = random.int(minInterval, maxInterval);
  
  const shouldSpawn = timeSinceLastSpawn >= spawnInterval;
  
  // debug logging removed
  
  return shouldSpawn;
}

/**
 * Get available nutrient types for spawning
 */
export function getAvailableNutrientTypes(state: GameState): (NutrientId | GodNutrientId)[] {
  const availableTypes: (NutrientId | GodNutrientId)[] = [];
  
  // Always include base nutrients
  availableTypes.push(...BASE_NUTRIENTS);
  
  // Include god nutrients only if there are gods
  if (state.gods.length > 0) {
    availableTypes.push(...GOD_NUTRIENTS);
  }
  
  return availableTypes;
}

/**
 * Choose a nutrient type to spawn
 */
export function chooseNutrientType(state: GameState): NutrientId | GodNutrientId {
  const availableTypes = getAvailableNutrientTypes(state);
  
  // Weight towards base nutrients if there are many seeds
  const seedCount = state.seeds.filter(s => s.alive).length;
  const godCount = state.gods.filter(g => g.alive).length;
  
  if (seedCount > godCount) {
    // More seeds than gods, prefer base nutrients
    const baseWeight = 0.7;
    if (random.chance(baseWeight)) {
      return random.pick(BASE_NUTRIENTS);
    }
  }
  
  // Otherwise pick randomly from available types
  return random.pick(availableTypes);
}

/**
 * Check if we can spawn a nutrient of this type (respecting per-kind cap)
 */
export function canSpawnNutrientType(state: GameState, nutrientType: NutrientId | GodNutrientId): boolean {
  const list = state.nutrients ?? [];
  const existingCount = list.filter(n => n.kind === nutrientType).length;
  return existingCount < state.config.maxNutrientsPerKind;
}

/**
 * Generate spawn position for a nutrient
 */
export function generateSpawnPosition(
  state: GameState, 
  containerWidth: number, 
  containerHeight: number
): { x: number; y: number } {
  // Spawn INSIDE the visible garden grid area, accounting for nutrient size
  const gridWidth = state.grid.cols * state.grid.cell;
  const gridHeight = state.grid.rows * state.grid.cell;
  const originX = Math.max(0, Math.floor((containerWidth - gridWidth) / 2));
  const originY = Math.max(0, Math.floor((containerHeight - gridHeight) / 2));
  const nutrientSize = 64; // Max nutrient size from NUTRIENT_VISUALS
  const margin = Math.max(nutrientSize / 2 + 10, Math.floor(state.grid.cell * 0.1)); // Account for nutrient size

  const minX = originX + margin;
  const maxX = originX + gridWidth - margin;
  const minY = originY + margin;
  const maxY = originY + gridHeight - margin;

  // Ensure valid bounds
  const safeMinX = Math.max(margin, minX);
  const safeMaxX = Math.min(containerWidth - margin, maxX);
  const safeMinY = Math.max(margin, minY);
  const safeMaxY = Math.min(containerHeight - margin, maxY);

  return {
    x: random.int(safeMinX, Math.max(safeMinX, safeMaxX)),
    y: random.int(safeMinY, Math.max(safeMinY, safeMaxY)),
  };
}

/**
 * Generate drift velocity for a nutrient
 */
export function generateDriftVelocity(_nutrientType: NutrientId | GodNutrientId): { x: number; y: number } {
  // Base drift towards center
  const baseDrift = random.float(0.2, 0.8);
  const angle = random.float(0, Math.PI * 2);
  
  // Add some randomness
  const jitter = random.float(-PHYSICS.nutrientJitter, PHYSICS.nutrientJitter);
  
  return {
    x: Math.cos(angle) * baseDrift + jitter,
    y: Math.sin(angle) * baseDrift + jitter,
  };
}

/**
 * Calculate TTL for a nutrient
 */
export function calculateNutrientTTL(nutrientType: NutrientId | GodNutrientId): number {
  // Base TTL
  let baseTTL = random.int(15000, 30000); // 15-30 seconds
  
  // God nutrients last longer
  if (GOD_NUTRIENTS.includes(nutrientType as GodNutrientId)) {
    baseTTL *= 1.5;
  }
  
  // Add some randomness
  const variation = random.float(0.8, 1.2);
  
  return Math.floor(baseTTL * variation);
}

/**
 * Create a new nutrient
 */
export function createNutrient(
  state: GameState,
  containerWidth: number,
  containerHeight: number,
  nutrientType?: NutrientId | GodNutrientId
): Nutrient | null {
  const type = nutrientType || chooseNutrientType(state);
  
  // Check if we can spawn this type
  if (!canSpawnNutrientType(state, type)) {
    return null;
  }
  
  const pos = generateSpawnPosition(state, containerWidth, containerHeight);
  const vel = generateDriftVelocity(type);
  const ttl = calculateNutrientTTL(type);
  
  const initialAngle = random.float(0, Math.PI * 2);
  return {
    id: '', // Will be set by the store
    kind: type,
    pos,
    vel,
    angle: Number.isNaN(initialAngle) ? 0 : initialAngle, // Initial rotation for arc-like motion
    bornAt: Date.now(),
    ttlMs: ttl,
  };
}

/**
 * Update nutrient position based on velocity with smooth arcing motion
 */
export function updateNutrientPosition(nutrient: Nutrient, dt: number, containerWidth: number, containerHeight: number): Nutrient {
  const speed = PHYSICS.nutrientDriftSpeed;
  const damping = PHYSICS.nutrientDamping;
  const jitter = PHYSICS.nutrientJitter;
  const angularVel = PHYSICS.nutrientAngularVelocity;
  
  // Add small Brownian jitter for arc-like motion
  const ax = (random.float(-1, 1) * jitter);
  const ay = (random.float(-1, 1) * jitter);
  
  // Update velocity with jitter and damping
  let vx = nutrient.vel.x * damping + ax * dt;
  let vy = nutrient.vel.y * damping + ay * dt;
  
  // Update position
  let px = nutrient.pos.x + vx * speed * dt;
  let py = nutrient.pos.y + vy * speed * dt;
  
  // Bounce off edges (gentle boundary reflection) - account for nutrient size
  const nutrientSize = 64; // Max nutrient size from NUTRIENT_VISUALS
  const margin = nutrientSize / 2 + 10; // Half size plus padding to keep fully visible
  if (px < margin || px > containerWidth - margin) {
    vx *= -0.8; // Bounce with energy loss
    px = Math.max(margin, Math.min(containerWidth - margin, px));
  }
  if (py < margin || py > containerHeight - margin) {
    vy *= -0.8;
    py = Math.max(margin, Math.min(containerHeight - margin, py));
  }
  
  // Update rotation for arc-like visual
  const currentAngle = Number.isNaN(nutrient.angle) || nutrient.angle === undefined ? 0 : nutrient.angle;
  const newAngle = (currentAngle + angularVel * Math.hypot(vx, vy) * dt) % (Math.PI * 2);
  
  return {
    ...nutrient,
    pos: { x: px, y: py },
    vel: { x: vx, y: vy },
    angle: Number.isNaN(newAngle) ? 0 : newAngle,
  };
}

/**
 * Check if a nutrient has expired
 */
export function isNutrientExpired(nutrient: Nutrient, now: number): boolean {
  return now - nutrient.bornAt >= nutrient.ttlMs;
}

/**
 * Get nutrients that should be removed (expired)
 */
export function getExpiredNutrients(state: GameState, now: number): string[] {
  return state.nutrients
    .filter(nutrient => isNutrientExpired(nutrient, now))
    .map(nutrient => nutrient.id);
}

/**
 * Update all nutrients (position and expiration)
 */
export function updateNutrients(state: GameState, dt: number, now: number, containerWidth: number, containerHeight: number): {
  updatedNutrients: Nutrient[];
  expiredIds: string[];
} {
  const list = state.nutrients ?? [];
  const updatedNutrients = list.map(nutrient => 
    updateNutrientPosition(nutrient, dt, containerWidth, containerHeight)
  );
  
  const expiredIds = getExpiredNutrients({ ...state, nutrients: updatedNutrients }, now);
  
  return {
    updatedNutrients,
    expiredIds,
  };
}


/**
 * Get nutrients near a position (for hit testing)
 */
export function getNutrientsNearPosition(
  state: GameState, 
  pos: { x: number; y: number }, 
  radius: number = 30
): Nutrient[] {
  const list = state.nutrients ?? [];
  return list.filter(nutrient => {
    const dx = nutrient.pos.x - pos.x;
    const dy = nutrient.pos.y - pos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= radius;
  });
}

/**
 * Get the closest nutrient to a position
 */
export function getClosestNutrient(
  state: GameState, 
  pos: { x: number; y: number }
): Nutrient | null {
  const list = state.nutrients ?? [];
  if (list.length === 0) return null;
  
  let closest: Nutrient | null = null;
  let closestDistance = Infinity;
  
  for (const nutrient of list) {
    const dx = nutrient.pos.x - pos.x;
    const dy = nutrient.pos.y - pos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = nutrient;
    }
  }
  
  return closest;
}

/**
 * Maybe spawn a new nutrient based on game state
 */
export function maybeSpawnNutrient(
  state: GameState,
  containerWidth: number,
  containerHeight: number,
  now: number
): Omit<Nutrient, 'id'> | null {
  // Check if we should spawn
  if (!shouldSpawnNutrient(state, now)) {
    return null;
  }
  
  // Create nutrient using state-aware factory
  const nutrient = createNutrient(state, containerWidth, containerHeight);
  if (!nutrient) return null;
  return nutrient;
}
