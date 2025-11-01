import type { GameState } from '../types';
import { useGameStore } from '../store';
import { 
  checkAscension, 
  checkToxicityDeath, 
  checkStarvation, 
  ascend, 
  checkGodDeath,
  calculateHungerRate,
  calculateHungerDamage,
  checkGameEnd,
  getIncompatiblePairs,
  resolveWar
} from './rules';
import { updateNutrients, maybeSpawnNutrient, createNutrient, shouldSpawnNutrient } from './spawn';
import { feedSeed, feedGod } from './rules';
import { gridToPixel } from './grid';
import { random } from '../rng';

/**
 * Main game tick function - advances the simulation by dt milliseconds
 */
export function advance(
  state: GameState, 
  dt: number, 
  now: number,
  containerWidth: number,
  containerHeight: number
): void {
  const store = useGameStore.getState();
  
  // Use the complete state from the store instead of the parameter
  const currentState = {
    grid: store.grid,
    seeds: store.seeds,
    gods: store.gods,
    nutrients: store.nutrients ?? [],
    storyTag: store.storyTag,
    log: store.log,
    config: store.config,
    rngSeed: store.rngSeed,
  };
  
  // debug logging removed
  
  // 1. Update nutrients (position and expiration)
  const { updatedNutrients, expiredIds } = updateNutrients(currentState, dt, now, containerWidth, containerHeight);
  
  // Remove expired nutrients
  expiredIds.forEach(id => store.removeNutrient(id));
  
  // Update remaining nutrients
  updatedNutrients.forEach(nutrient => {
    if (!expiredIds.includes(nutrient.id)) {
      store.updateNutrient(nutrient.id, nutrient);
    }
  });
  
  // 2. Spawn nutrients continuously (aggressive spawning when below target)
  const currentCount = (useGameStore.getState().nutrients ?? []).length;
  const targetOnscreen = currentState.config.nutrientTargetOnscreen ?? 7;
  const burstCap = currentState.config.maxConcurrentNutrientSpawn ?? 7;
  const maxOnScreen = currentState.config.maxNutrientsPerKind * 7; // rough total cap
  
  // Spawn more aggressively - if below target, spawn every tick; otherwise use interval
  const shouldSpawnAggressively = currentCount < targetOnscreen;
  const shouldSpawnInterval = shouldSpawnNutrient(currentState as any, now);
  
  if (shouldSpawnAggressively || shouldSpawnInterval) {
    // Always spawn up to burstCap if below max
    const toSpawn = currentCount < maxOnScreen ? burstCap : 0;
    
    for (let i = 0; i < toSpawn; i++) {
      const newNutrient = createNutrient(currentState as any, containerWidth, containerHeight);
      if (!newNutrient) continue;
      
      const captureRadius = 50; // Match auto-feed radius for consistency
      const seedTargets = currentState.seeds.filter(s => s.alive).map(s => {
        const p = gridToPixel(s.gridPos, currentState.grid, containerWidth, containerHeight);
        return { id: s.id, kind: 'seed' as const, cx: p.x, cy: p.y, R: captureRadius };
      });
      const godTargets = currentState.gods.filter(g => g.alive).map(g => {
        const p = gridToPixel(g.gridPos, currentState.grid, containerWidth, containerHeight);
        return { id: g.id, kind: 'god' as const, cx: p.x, cy: p.y, R: captureRadius };
      });
      let best: { kind: 'seed' | 'god'; id: string; d: number } | null = null;
      for (const t of [...seedTargets, ...godTargets]) {
        const d = Math.hypot(newNutrient.pos.x - t.cx, newNutrient.pos.y - t.cy);
        if (d <= t.R && (!best || d < best.d)) best = { kind: t.kind, id: t.id, d };
      }
      if (best) {
        if (best.kind === 'seed') {
          const seed = currentState.seeds.find(s => s.id === best!.id);
          if (seed) {
            const updatedSeed = feedSeed(seed, newNutrient.kind as any, 1);
            store.updateSeed(seed.id, updatedSeed);
            store.addLogEvent({ tag: 'seed_fed', text: `The seed consumes ${newNutrient.kind}...` });
          }
        } else {
          const god = currentState.gods.find(g => g.id === best!.id);
          if (god) {
            const updatedGod = feedGod(god, newNutrient.kind, 1);
            store.updateGod(god.id, updatedGod);
            store.addLogEvent({ tag: 'god_fed', text: `The ${god.archetype} god consumes ${newNutrient.kind}...` });
          }
        }
      } else {
        store.addNutrient(newNutrient);
      }
    }
  }
  
  // 2b. Proximity auto-feeding: seeds and gods automatically consume nearby nutrients
  const nutrientsOnScreen = useGameStore.getState().nutrients ?? [];
  const captureRadius = 50; // Large buffer for flexible auto-feeding
  
  // Seeds auto-feed
  currentState.seeds.forEach(seed => {
    if (!seed.alive) return;
    const seedCenter = gridToPixel(seed.gridPos, currentState.grid, containerWidth, containerHeight);
    
    // Find nutrients within capture radius
    for (const nutrient of nutrientsOnScreen) {
      const dx = nutrient.pos.x - seedCenter.x;
      const dy = nutrient.pos.y - seedCenter.y;
      const distance = Math.hypot(dx, dy);
      
      if (distance <= captureRadius) {
        // Auto-consume this nutrient
        const updatedSeed = feedSeed(seed, nutrient.kind as any, 1);
        store.updateSeed(seed.id, updatedSeed);
        store.removeNutrient(nutrient.id);
        store.addLogEvent({ tag: 'seed_fed', text: `The seed consumes ${nutrient.kind}...` });
        break; // One nutrient per seed per tick
      }
    }
  });
  
  // Gods auto-feed
  currentState.gods.forEach(god => {
    if (!god.alive) return;
    const godCenter = gridToPixel(god.gridPos, currentState.grid, containerWidth, containerHeight);
    
    // Find nutrients within capture radius
    for (const nutrient of nutrientsOnScreen) {
      const dx = nutrient.pos.x - godCenter.x;
      const dy = nutrient.pos.y - godCenter.y;
      const distance = Math.hypot(dx, dy);
      
      if (distance <= captureRadius) {
        // Auto-consume this nutrient
        const updatedGod = feedGod(god, nutrient.kind, 1);
        store.updateGod(god.id, updatedGod);
        store.removeNutrient(nutrient.id);
        store.addLogEvent({ tag: 'god_fed', text: `The ${god.archetype} god consumes ${nutrient.kind}...` });
        break; // One nutrient per god per tick
      }
    }
  });
  
  // 3. Update seeds
  currentState.seeds.forEach(seed => {
    if (!seed.alive) return;
    
    // Check for toxicity death
    if (checkToxicityDeath(seed)) {
      store.updateSeed(seed.id, { alive: false });
      store.addLogEvent({
        tag: "seed_death",
        text: "The seed withers from toxic overload...",
      });
      store.updateStats({ totalDeaths: store.stats.totalDeaths + 1 });
      return;
    }
    
    // Check for starvation
    if (checkStarvation(seed, state.config)) {
      store.updateSeed(seed.id, { alive: false });
      store.addLogEvent({
        tag: "seed_death",
        text: "The seed starves in the cosmic void...",
      });
      store.updateStats({ totalDeaths: store.stats.totalDeaths + 1 });
      return;
    }
    
    // Check for ascension
    if (checkAscension(seed, state.config.ascensionThreshold)) {
      const godData = ascend(seed);
      store.addGod(godData);
      store.removeSeed(seed.id);
      
      store.addLogEvent({
        tag: "seed_ascension",
        text: `A ${godData.archetype} god emerges from the seed!`,
      });
      
      store.setStoryTag(`The ${godData.archetype} god awakens...`);
    }
  });

  // 3b. Auto-spawn new seeds to maintain board population toward target
  const targetSeeds = currentState.config.seedTargetOnBoard ?? 12;
  const livingSeeds = currentState.seeds.filter(s => s.alive).length;
  if (livingSeeds < targetSeeds) {
    // pick a free grid cell
    const occupied = new Set(currentState.seeds.map(s => `${s.gridPos.x},${s.gridPos.y}`)
      .concat(currentState.gods.map(g => `${g.gridPos.x},${g.gridPos.y}`)));
    const candidates: Array<{x:number;y:number}> = [];
    for (let y=0; y<currentState.grid.rows; y++) {
      for (let x=0; x<currentState.grid.cols; x++) {
        const key = `${x},${y}`;
        if (!occupied.has(key)) candidates.push({x,y});
      }
    }
    if (candidates.length > 0) {
      const spot = candidates[Math.floor(Math.random()*candidates.length)];
      useGameStore.getState().addSeed({
        gridPos: spot,
        bornAt: now,
        lastFedAt: now,
        nutrients: {},
        alive: true,
        toxicity: 0,
      } as any);
      useGameStore.getState().addLogEvent({ tag: 'seed_birth', text: 'A new seed takes root...' });
    }
  }
  
  // 4. Update gods
  currentState.gods.forEach(god => {
    if (!god.alive) return;
    
    // Increase hunger
    const hungerRate = calculateHungerRate(god);
    const newHunger = Math.min(100, god.hunger + hungerRate * dt / 1000);
    
    // Apply hunger damage
    const damage = calculateHungerDamage(god);
    const newHealth = Math.max(0, 100 - damage * dt / 1000);
    
    // Check for death
    if (checkGodDeath(god) || newHealth <= 0) {
      store.updateGod(god.id, { alive: false });
      store.addLogEvent({
        tag: "god_death",
        text: `The ${god.archetype} god falls...`,
      });
      store.updateStats({ totalDeaths: store.stats.totalDeaths + 1 });
      return;
    }
    
    // Update god state
    store.updateGod(god.id, { 
      hunger: newHunger,
      // Note: We don't have a health field in the God type, 
      // so we'll just update hunger for now
    });
  });
  
  // 5. Check for wars between incompatible gods
  const incompatiblePairs = getIncompatiblePairs(state.gods);
  
  for (const [god1, god2] of incompatiblePairs) {
    if (!god1.alive || !god2.alive) continue;
    
    // Check if they're close enough to war (same grid cell or adjacent)
    const distance = Math.abs(god1.gridPos.x - god2.gridPos.x) + 
                    Math.abs(god1.gridPos.y - god2.gridPos.y);
    
    if (distance <= 1) {
      // Resolve war
      const { winner, loser } = resolveWar(god1, god2);
      
      // Remove loser
      store.updateGod(loser.id, { alive: false });
      
      // Winner loses some stock
      const winnerStock = { ...winner.stock };
      for (const [nutrient, amount] of Object.entries(winnerStock)) {
        winnerStock[nutrient as keyof typeof winnerStock] = Math.max(0, (amount || 0) * 0.7); // Lose 30%
      }
      
      store.updateGod(winner.id, { stock: winnerStock });
      
      store.addLogEvent({
        tag: "god_war",
        text: `The ${winner.archetype} defeats the ${loser.archetype} in divine combat!`,
      });
      
      store.setStoryTag(`Divine war rages in the garden...`);
    }
  }
  
  // 6. Check game end conditions
  const gameEnd = checkGameEnd(state);
  
  if (gameEnd !== 'continue') {
    let endMessage = '';
    let endTag = '';
    
    switch (gameEnd) {
      case 'win':
        endMessage = 'The pantheon is complete! All gods live in harmony.';
        endTag = 'VICTORY - The cosmic garden reaches perfection!';
        break;
      case 'lose':
        endMessage = 'The garden falls silent. All life has perished.';
        endTag = 'DEFEAT - The void claims the garden...';
        break;
      case 'stalemate':
        endMessage = 'The gods war endlessly, never finding peace.';
        endTag = 'STALEMATE - Eternal conflict consumes all...';
        break;
    }
    
    store.addLogEvent({
      tag: "game_end",
      text: endMessage,
    });
    
    store.setStoryTag(endTag);
  }
  
  // 7. Update audio ratios based on living gods
  const livingGods = state.gods.filter(g => g.alive);
  const godRatios: Record<string, number> = {
    seraph: 0,
    leviathan: 0,
    oracle: 0,
    engine: 0,
    umbra: 0,
    wyrd: 0,
    haruspex: 0,
  };
  
  if (livingGods.length > 0) {
    livingGods.forEach(god => {
      godRatios[god.archetype] = (godRatios[god.archetype] || 0) + 1;
    });
    
    // Normalize ratios
    const total = livingGods.length;
    Object.keys(godRatios).forEach(key => {
      godRatios[key] = godRatios[key] / total;
    });
  }
  
  store.updateGodRatios(godRatios);
  
  // 8. Update stats
  const currentGods = state.gods.filter(g => g.alive).length;
  if (currentGods > store.stats.peakGods) {
    store.updateStats({ peakGods: currentGods });
  }
  
  store.updateStats({ lastSaveTime: now });
}

/**
 * Initialize the game loop
 */
export function initGameLoop(
  containerWidth: number,
  containerHeight: number
): () => void {
  let lastTime = 0;
  let accumulator = 0;
  const fixedTimeStep = 16; // 60 FPS
  
  const gameLoop = (currentTime: number) => {
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;
    
    // Cap delta time to prevent large jumps
    const cappedDeltaTime = Math.min(deltaTime, 100);
    
    accumulator += cappedDeltaTime;
    
    // Run fixed timestep simulation
    while (accumulator >= fixedTimeStep) {
      const store = useGameStore.getState();
      const state = {
        grid: store.grid,
        seeds: store.seeds,
        gods: store.gods,
        nutrients: store.nutrients ?? [],
        storyTag: store.storyTag,
        log: store.log,
        config: store.config,
        rngSeed: store.rngSeed,
      };
      advance(state, fixedTimeStep, currentTime, containerWidth, containerHeight);
      accumulator -= fixedTimeStep;
    }
    
    // Continue the loop
    requestAnimationFrame(gameLoop);
  };
  
  // Start the loop
  requestAnimationFrame(gameLoop);
  
  // Return cleanup function
  return () => {
    // The loop will stop when the component unmounts
  };
}

/**
 * Pause the game
 */
export function pauseGame(): void {
  // Implementation would depend on how we want to handle pausing
  // For now, we'll just update a flag in the store
  useGameStore.getState().updateConfig({ hybridMode: true }); // Use hybrid mode as pause indicator
}

/**
 * Resume the game
 */
export function resumeGame(): void {
  useGameStore.getState().updateConfig({ hybridMode: false });
}
