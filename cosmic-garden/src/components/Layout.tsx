import React, { useState, useEffect } from 'react';
import HUDPanel from './HUDPanel';
import Garden from './Garden';
import LogPanel from './LogPanel';
import HelpOverlay from './HelpOverlay';

const Layout: React.FC = () => {
  const [showHelp, setShowHelp] = useState(false);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showHelp) {
        setShowHelp(false);
      } else if (e.key === '?' && !e.ctrlKey && !e.metaKey && !showHelp) {
        setShowHelp(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showHelp]);

  return (
    <div className="h-screen w-screen flex flex-col bg-void text-white-glitch crt-scanlines">
      {/* Story Tag Header */}
      <div className="flex-shrink-0 bg-gradient-to-r from-violet-neon to-crt-purple text-void px-4 py-2">
        <div className="text-center font-mono text-sm font-bold tracking-wider">
          <span className="text-glow">COSMIC GARDEN</span>
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left HUD Panel */}
        <div className="w-80 flex-shrink-0 border-r border-violet-neon">
          <HUDPanel onShowHelp={() => setShowHelp(true)} />
        </div>
        
        {/* Center Garden */}
        <div className="flex-1 relative">
          <Garden />
        </div>
        
        {/* Right Log Panel */}
        <div className="w-80 flex-shrink-0 border-l border-violet-neon">
          <LogPanel />
        </div>
      </div>

      {/* Help Overlay */}
      <HelpOverlay isOpen={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
};

export default Layout;
