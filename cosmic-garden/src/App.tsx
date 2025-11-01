import { useEffect } from 'react';
import Layout from './components/Layout';
import { useGameStore } from './app/store';
import { initAudio } from './app/audio/engine';
import { loadGame, startAutoSave } from './app/persistence';
import { initGameLoop } from './app/logic/tick';

function App() {
  const { initializeGame } = useGameStore();

  useEffect(() => {
    // Try to load saved game
    const loaded = loadGame();
    if (!loaded) {
      // Initialize new game if no save found
      initializeGame();
    }

    // Start auto-save
    startAutoSave();

    // Initialize audio
    initAudio().catch(console.error);

    // Start game loop
    const cleanup = initGameLoop(window.innerWidth, window.innerHeight);

    return () => {
      cleanup();
    };
  }, [initializeGame]);

  return <Layout />;
}

export default App;
