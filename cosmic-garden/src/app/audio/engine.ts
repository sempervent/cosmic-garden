import { AUDIO_CONFIG } from '../constants';
import type { GodArchetype } from '../types';

class AudioEngine {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private godVoices: Map<GodArchetype, {
    oscillator: OscillatorNode;
    gain: GainNode;
    filter: BiquadFilterNode;
  }> = new Map();
  
  private isInitialized = false;
  private isMuted = false;

  /**
   * Initialize the audio engine
   */
  async init(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Create audio context
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: AUDIO_CONFIG.sampleRate,
      });

      // Create master gain node
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = AUDIO_CONFIG.masterGain;
      this.masterGain.connect(this.audioContext.destination);

      // Create god voices
      this.createGodVoices();

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize audio engine:', error);
    }
  }

  /**
   * Create voice for each god archetype
   */
  private createGodVoices(): void {
    if (!this.audioContext || !this.masterGain) return;

    const godTypes: GodArchetype[] = ['seraph', 'leviathan', 'oracle', 'engine', 'umbra', 'wyrd', 'haruspex'];

    godTypes.forEach(archetype => {
      const config = AUDIO_CONFIG.godVoices[archetype];
      
      // Create oscillator
      const oscillator = this.audioContext!.createOscillator();
      oscillator.type = config.type as OscillatorType;
      oscillator.frequency.value = config.frequency;
      
      // Create gain node
      const gain = this.audioContext!.createGain();
      gain.gain.value = 0;
      
      // Create filter
      const filter = this.audioContext!.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1000;
      filter.Q.value = 1;
      
      // Connect nodes
      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);
      
      // Start oscillator
      oscillator.start();
      
      // Store voice
      this.godVoices.set(archetype, { oscillator, gain, filter });
    });
  }

  /**
   * Set the mix based on god ratios
   */
  setMix(ratios: Record<GodArchetype, number>): void {
    if (!this.isInitialized || this.isMuted) return;

    // Update each voice
    this.godVoices.forEach((voice, archetype) => {
      const ratio = ratios[archetype] || 0;
      const targetGain = ratio * 0.3; // Scale down the volume
      
      // Smoothly transition to target gain
      voice.gain.gain.cancelScheduledValues(this.audioContext!.currentTime);
      voice.gain.gain.setTargetAtTime(targetGain, this.audioContext!.currentTime, 0.1);
      
      // Add some variation based on archetype
      this.updateVoiceCharacteristics(voice, archetype, ratio);
    });
  }

  /**
   * Update voice characteristics based on archetype and ratio
   */
  private updateVoiceCharacteristics(
    voice: { oscillator: OscillatorNode; gain: GainNode; filter: BiquadFilterNode },
    archetype: GodArchetype,
    ratio: number
  ): void {
    if (!this.audioContext) return;

    const config = AUDIO_CONFIG.godVoices[archetype];
    const time = this.audioContext.currentTime;
    
    switch (archetype) {
      case 'seraph':
        // High frequency with gentle chorus effect
        voice.oscillator.frequency.setValueAtTime(config.frequency * (1 + ratio * 0.1), time);
        voice.filter.frequency.setValueAtTime(2000 + ratio * 1000, time);
        break;
        
      case 'leviathan':
        // Deep, slow, detuned
        voice.oscillator.frequency.setValueAtTime(config.frequency * (0.8 + ratio * 0.4), time);
        voice.filter.frequency.setValueAtTime(200 + ratio * 300, time);
        break;
        
      case 'oracle':
        // Glassy FM-like sound
        voice.oscillator.frequency.setValueAtTime(config.frequency * (1 + ratio * 0.2), time);
        voice.filter.frequency.setValueAtTime(1500 + ratio * 500, time);
        break;
        
      case 'engine':
        // Rhythmic pulse
        if (ratio > 0) {
          this.addLFOToGain(voice.gain, 2 + ratio * 3); // 2-5 Hz pulse
        }
        voice.filter.frequency.setValueAtTime(800 + ratio * 400, time);
        break;
        
      case 'umbra':
        // Sub-bass rumble
        voice.oscillator.frequency.setValueAtTime(config.frequency * (0.5 + ratio * 0.3), time);
        voice.filter.frequency.setValueAtTime(100 + ratio * 200, time);
        break;
        
      case 'wyrd':
        // Ring modulation whispers
        voice.oscillator.frequency.setValueAtTime(config.frequency * (1 + ratio * 0.3), time);
        voice.filter.frequency.setValueAtTime(500 + ratio * 800, time);
        break;
        
      case 'haruspex':
        // Percussive ticks
        if (ratio > 0) {
          this.addLFOToGain(voice.gain, 8 + ratio * 12); // 8-20 Hz ticks
        }
        voice.filter.frequency.setValueAtTime(1200 + ratio * 600, time);
        break;
    }
  }

  /**
   * Add LFO to gain node for rhythmic effects
   */
  private addLFOToGain(gainNode: GainNode, frequency: number): void {
    if (!this.audioContext) return;

    const lfo = this.audioContext.createOscillator();
    const lfoGain = this.audioContext.createGain();
    
    lfo.frequency.value = frequency;
    lfoGain.gain.value = 0.3; // 30% modulation
    
    lfo.connect(lfoGain);
    lfoGain.connect(gainNode.gain);
    lfo.start();
  }

  /**
   * Set master gain
   */
  setMasterGain(gain: number): void {
    if (!this.masterGain) return;
    
    this.masterGain.gain.value = gain;
  }

  /**
   * Mute/unmute audio
   */
  setMuted(muted: boolean): void {
    this.isMuted = muted;
    
    if (this.masterGain) {
      this.masterGain.gain.value = muted ? 0 : AUDIO_CONFIG.masterGain;
    }
  }

  /**
   * Play a sound effect
   */
  playEffect(type: 'ascension' | 'death' | 'war' | 'feed'): void {
    if (!this.audioContext || !this.masterGain || this.isMuted) return;

    const oscillator = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();
    
    // Connect nodes
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    
    // Configure based on effect type
    switch (type) {
      case 'ascension':
        oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(880, this.audioContext.currentTime + 0.5);
        gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        break;
        
      case 'death':
        oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(55, this.audioContext.currentTime + 0.3);
        gain.gain.setValueAtTime(0.05, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        break;
        
      case 'war':
        oscillator.frequency.setValueAtTime(330, this.audioContext.currentTime);
        oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(330, this.audioContext.currentTime + 0.2);
        gain.gain.setValueAtTime(0.08, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
        break;
        
      case 'feed':
        oscillator.frequency.setValueAtTime(660, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1320, this.audioContext.currentTime + 0.1);
        gain.gain.setValueAtTime(0.03, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        break;
    }
    
    // Start and stop oscillator
    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + 0.5);
  }

  /**
   * Update audio based on game state
   */
  updateFromGameState(ratios: Record<GodArchetype, number>): void {
    this.setMix(ratios);
  }

  /**
   * Clean up audio resources
   */
  dispose(): void {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    
    this.godVoices.clear();
    this.masterGain = null;
    this.isInitialized = false;
  }
}

// Global audio engine instance
let audioEngine: AudioEngine | null = null;

/**
 * Get the global audio engine instance
 */
export function getAudioEngine(): AudioEngine {
  if (!audioEngine) {
    audioEngine = new AudioEngine();
  }
  return audioEngine;
}

/**
 * Initialize audio engine
 */
export async function initAudio(): Promise<void> {
  const engine = getAudioEngine();
  await engine.init();
}

/**
 * Set audio mix based on god ratios
 */
export function setMix(ratios: Record<GodArchetype, number>): void {
  const engine = getAudioEngine();
  engine.setMix(ratios);
}

/**
 * Set master gain
 */
export function setMasterGain(gain: number): void {
  const engine = getAudioEngine();
  engine.setMasterGain(gain);
}

/**
 * Set muted state
 */
export function setMuted(muted: boolean): void {
  const engine = getAudioEngine();
  engine.setMuted(muted);
}

/**
 * Play sound effect
 */
export function playEffect(type: 'ascension' | 'death' | 'war' | 'feed'): void {
  const engine = getAudioEngine();
  engine.playEffect(type);
}

/**
 * Update audio from game state
 */
export function updateFromGameState(ratios: Record<GodArchetype, number>): void {
  const engine = getAudioEngine();
  engine.updateFromGameState(ratios);
}

/**
 * Clean up audio
 */
export function disposeAudio(): void {
  if (audioEngine) {
    audioEngine.dispose();
    audioEngine = null;
  }
}
