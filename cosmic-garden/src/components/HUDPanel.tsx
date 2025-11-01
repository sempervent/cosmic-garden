import React, { useState, useEffect } from 'react';
import { useGameStore } from '../app/store';
import { initAudio, setMasterGain, setMuted } from '../app/audio/engine';
import { loadAudioPreferences, saveAudioPreferences } from '../app/persistence';

interface HUDPanelProps {
  onShowHelp: () => void;
}

const HUDPanel: React.FC<HUDPanelProps> = ({ onShowHelp }) => {
  const {
    seeds,
    gods,
    nutrients,
    config,
    audioState,
    updateConfig,
    setMasterGain: setStoreMasterGain,
    setMuted: setStoreMuted,
    resetGame,
  } = useGameStore();

  const [audioInitialized, setAudioInitialized] = useState(false);

  // Initialize audio on first user interaction
  useEffect(() => {
    const initAudioOnInteraction = async () => {
      try {
        await initAudio();
        setAudioInitialized(true);
        
        // Load saved audio preferences
        const prefs = loadAudioPreferences();
        if (prefs) {
          setMasterGain(prefs.masterGain);
          setMuted(prefs.isMuted);
          setStoreMasterGain(prefs.masterGain);
          setStoreMuted(prefs.isMuted);
        }
      } catch (error) {
        console.error('Failed to initialize audio:', error);
      }
    };

    // Initialize on first click
    const handleFirstClick = () => {
      initAudioOnInteraction();
      document.removeEventListener('click', handleFirstClick);
    };

    document.addEventListener('click', handleFirstClick);
    return () => document.removeEventListener('click', handleFirstClick);
  }, [setStoreMasterGain, setStoreMuted]);

  const aliveSeeds = seeds.filter(s => s.alive);
  const aliveGods = gods.filter(g => g.alive);
  const totalNutrients = nutrients.length;

  const handleMasterGainChange = (value: number) => {
    setMasterGain(value);
    setStoreMasterGain(value);
    saveAudioPreferences(value, audioState.isMuted);
  };

  const handleMuteToggle = () => {
    const newMuted = !audioState.isMuted;
    setMuted(newMuted);
    setStoreMuted(newMuted);
    saveAudioPreferences(audioState.masterGain, newMuted);
  };

  const handleHybridModeToggle = () => {
    updateConfig({ hybridMode: !config.hybridMode });
  };

  const handleResetGame = () => {
    if (confirm('Are you sure you want to reset the game? This will lose all progress.')) {
      resetGame();
    }
  };

  return (
    <div className="h-full flex flex-col bg-void/90 backdrop-blur-sm">
      {/* Header */}
      <div className="panel-header">
        <div className="text-center font-mono text-xs">
          GARDEN STATUS
        </div>
      </div>

      {/* Stats */}
      <div className="p-4 space-y-3">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Seeds:</span>
            <span className="text-acid-green">{aliveSeeds.length}/7</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Gods:</span>
            <span className="text-violet-neon">{aliveGods.length}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Nutrients:</span>
            <span className="text-neon-cyan">{totalNutrients}</span>
          </div>
        </div>

        {/* God Ratio Bars */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-center">GOD RATIOS</div>
          {Object.entries(audioState.godRatios).map(([archetype, ratio]) => (
            <div key={archetype} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="capitalize">{archetype}:</span>
                <span>{(ratio * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full bg-void border border-crt-green rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-violet-neon to-acid-green h-full rounded-full transition-all duration-300"
                  style={{ width: `${ratio * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 space-y-4 border-t border-violet-neon/30">
        {/* Audio Controls */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-center">AUDIO</div>
          
          {!audioInitialized && (
            <div className="text-xs text-center text-crt-green">
              Click anywhere to initialize audio
            </div>
          )}
          
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Master Gain:</span>
              <span>{(audioState.masterGain * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={audioState.masterGain}
              onChange={(e) => handleMasterGainChange(parseFloat(e.target.value))}
              className="w-full"
              disabled={!audioInitialized}
            />
          </div>

          <button
            onClick={handleMuteToggle}
            className={`btn w-full text-xs ${
              audioState.isMuted ? 'bg-red-600 border-red-600' : 'btn-primary'
            }`}
            disabled={!audioInitialized}
          >
            {audioState.isMuted ? 'UNMUTE' : 'MUTE'}
          </button>
        </div>

        {/* Game Controls */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-center">CONTROLS</div>
          
          <button
            onClick={onShowHelp}
            className="btn w-full text-xs border-acid-green text-acid-green hover:bg-acid-green hover:text-void"
          >
            HELP [?]
          </button>
          
          <button
            onClick={handleHybridModeToggle}
            className={`btn w-full text-xs ${
              config.hybridMode ? 'bg-acid-green text-void' : 'btn-primary'
            }`}
          >
            {config.hybridMode ? 'HYBRID ON' : 'HYBRID OFF'}
          </button>

          <button
            onClick={handleResetGame}
            className="btn w-full text-xs border-red-600 text-red-600 hover:bg-red-600 hover:text-void"
          >
            RESET GAME
          </button>
        </div>

        {/* Hybrid Mode Info */}
        {config.hybridMode && (
          <div className="text-xs space-y-1 p-2 bg-void/50 border border-crt-green rounded">
            <div className="font-bold text-crt-green">HYBRID MODE</div>
            <div>• Reveals partial formulas</div>
            <div>• Adjusts spawn rates</div>
            <div>• Shows debug info</div>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="flex-1 p-4 border-t border-violet-neon/30">
        <div className="text-xs space-y-2">
          <div className="font-bold text-center">INSTRUCTIONS</div>
          <div>• Drag nutrients to seeds/gods</div>
          <div>• Seeds need 11 nutrients to ascend</div>
          <div>• Gods hunger and may war</div>
          <div>• Aim for 11 compatible gods</div>
        </div>
      </div>
    </div>
  );
};

export default HUDPanel;
