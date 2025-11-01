import type { GameState } from './types';
import { useGameStore } from './store';

const STORAGE_KEY = 'cosmic-garden-save';
const VERSION = '1.0.0';

interface SaveData {
  version: string;
  timestamp: number;
  state: GameState;
}

/**
 * Save game state to localStorage
 */
export function saveGame(): boolean {
  try {
    const state = useGameStore.getState();
    
    const saveData: SaveData = {
      version: VERSION,
      timestamp: Date.now(),
      state: {
        grid: state.grid,
        seeds: state.seeds,
        gods: state.gods,
        nutrients: state.nutrients,
        storyTag: state.storyTag,
        log: state.log.slice(0, 50), // Only save last 50 log entries
        config: state.config,
        rngSeed: state.rngSeed,
        audioEnabled: state.audioEnabled,
      },
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    
    // Update last save time
    useGameStore.getState().updateStats({ lastSaveTime: Date.now() });
    
    return true;
  } catch (error) {
    console.error('Failed to save game:', error);
    return false;
  }
}

/**
 * Load game state from localStorage
 */
export function loadGame(): boolean {
  try {
    const saveDataStr = localStorage.getItem(STORAGE_KEY);
    if (!saveDataStr) {
      return false;
    }
    
    const saveData: SaveData = JSON.parse(saveDataStr);
    
    // Check version compatibility
    if (saveData.version !== VERSION) {
      console.warn(`Save version ${saveData.version} is not compatible with current version ${VERSION}`);
      return false;
    }
    
    // Check if save is not too old (7 days)
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
    if (Date.now() - saveData.timestamp > maxAge) {
      console.warn('Save file is too old, starting new game');
      return false;
    }
    
    // Restore state
    const store = useGameStore.getState();
    const { state } = saveData;
    
    // Restore all state
    store.setGrid(state.grid);
    store.setRngSeed(state.rngSeed);
    store.setAudioEnabled(state.audioEnabled);
    store.updateConfig(state.config);
    store.setStoryTag(state.storyTag);
    
    // Clear existing entities
    state.seeds.forEach(seed => store.addSeed(seed));
    state.gods.forEach(god => store.addGod(god));
    state.nutrients.forEach(nutrient => store.addNutrient(nutrient));
    
    // Restore log
    state.log.forEach(event => store.addLogEvent(event));
    
    return true;
  } catch (error) {
    console.error('Failed to load game:', error);
    return false;
  }
}

/**
 * Check if a save file exists
 */
export function hasSave(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== null;
}

/**
 * Delete save file
 */
export function deleteSave(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Failed to delete save:', error);
    return false;
  }
}

/**
 * Get save file info
 */
export function getSaveInfo(): { timestamp: number; version: string } | null {
  try {
    const saveDataStr = localStorage.getItem(STORAGE_KEY);
    if (!saveDataStr) {
      return null;
    }
    
    const saveData: SaveData = JSON.parse(saveDataStr);
    return {
      timestamp: saveData.timestamp,
      version: saveData.version,
    };
  } catch (error) {
    console.error('Failed to get save info:', error);
    return null;
  }
}

/**
 * Auto-save the game every 5 seconds
 */
let autoSaveInterval: number | null = null;

export function startAutoSave(): void {
  if (autoSaveInterval) {
    clearInterval(autoSaveInterval);
  }
  
  autoSaveInterval = window.setInterval(() => {
    saveGame();
  }, 5000); // Save every 5 seconds
}

export function stopAutoSave(): void {
  if (autoSaveInterval) {
    clearInterval(autoSaveInterval);
    autoSaveInterval = null;
  }
}

/**
 * Save audio preferences
 */
export function saveAudioPreferences(gain: number, muted: boolean): void {
  try {
    const prefs = {
      masterGain: gain,
      isMuted: muted,
    };
    localStorage.setItem('cosmic-garden-audio', JSON.stringify(prefs));
  } catch (error) {
    console.error('Failed to save audio preferences:', error);
  }
}

/**
 * Load audio preferences
 */
export function loadAudioPreferences(): { masterGain: number; isMuted: boolean } | null {
  try {
    const prefsStr = localStorage.getItem('cosmic-garden-audio');
    if (!prefsStr) {
      return null;
    }
    
    return JSON.parse(prefsStr);
  } catch (error) {
    console.error('Failed to load audio preferences:', error);
    return null;
  }
}

/**
 * Save game configuration
 */
export function saveGameConfig(config: Partial<GameState['config']>): void {
  try {
    localStorage.setItem('cosmic-garden-config', JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save game config:', error);
  }
}

/**
 * Load game configuration
 */
export function loadGameConfig(): Partial<GameState['config']> | null {
  try {
    const configStr = localStorage.getItem('cosmic-garden-config');
    if (!configStr) {
      return null;
    }
    
    return JSON.parse(configStr);
  } catch (error) {
    console.error('Failed to load game config:', error);
    return null;
  }
}

/**
 * Export save data as JSON string
 */
export function exportSave(): string | null {
  try {
    const saveDataStr = localStorage.getItem(STORAGE_KEY);
    if (!saveDataStr) {
      return null;
    }
    
    return saveDataStr;
  } catch (error) {
    console.error('Failed to export save:', error);
    return null;
  }
}

/**
 * Import save data from JSON string
 */
export function importSave(saveDataStr: string): boolean {
  try {
    const saveData: SaveData = JSON.parse(saveDataStr);
    
    // Validate save data structure
    if (!saveData.version || !saveData.timestamp || !saveData.state) {
      throw new Error('Invalid save data structure');
    }
    
    // Store the imported save
    localStorage.setItem(STORAGE_KEY, saveDataStr);
    
    // Load it
    return loadGame();
  } catch (error) {
    console.error('Failed to import save:', error);
    return false;
  }
}

/**
 * Clear all game data
 */
export function clearAllData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('cosmic-garden-audio');
    localStorage.removeItem('cosmic-garden-config');
  } catch (error) {
    console.error('Failed to clear all data:', error);
  }
}
