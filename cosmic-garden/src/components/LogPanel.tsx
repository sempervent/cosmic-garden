import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../app/store';

const LogPanel: React.FC = () => {
  const { log, storyTag } = useGameStore();
  const logRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to top when new log entries are added
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = 0;
    }
  }, [log]);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getTagColor = (tag: string) => {
    const tagLower = tag.toLowerCase();
    
    if (tagLower.includes('seed')) return 'text-acid-green';
    if (tagLower.includes('god')) return 'text-violet-neon';
    if (tagLower.includes('war')) return 'text-red-500';
    if (tagLower.includes('death')) return 'text-gray-400';
    if (tagLower.includes('ascension')) return 'text-neon-yellow';
    if (tagLower.includes('toxic')) return 'text-red-400';
    if (tagLower.includes('victory')) return 'text-neon-yellow';
    if (tagLower.includes('defeat')) return 'text-red-500';
    if (tagLower.includes('stalemate')) return 'text-orange-500';
    
    return 'text-crt-green';
  };

  return (
    <div className="h-full flex flex-col bg-void/90 backdrop-blur-sm">
      {/* Header */}
      <div className="panel-header">
        <div className="text-center font-mono text-xs">
          COSMIC LOG
        </div>
      </div>

      {/* Story Tag */}
      <div className="p-4 border-b border-violet-neon/30">
        <div className="text-xs font-bold text-center mb-2 text-violet-neon">
          CURRENT STORY
        </div>
        <div className="text-sm text-center text-white-glitch font-mono leading-relaxed">
          {storyTag}
        </div>
      </div>

      {/* Log Entries */}
      <div 
        ref={logRef}
        className="flex-1 overflow-y-auto p-4 space-y-2"
      >
        {log.length === 0 ? (
          <div className="text-center text-gray-500 text-sm">
            The garden awaits your touch...
          </div>
        ) : (
          log.map((entry, index) => (
            <div
              key={`${entry.time}-${index}`}
              className="border-l-2 border-violet-neon/30 pl-3 py-1 fade-in"
            >
              <div className="flex justify-between items-start mb-1">
                <span className={`text-xs font-bold ${getTagColor(entry.tag)}`}>
                  {entry.tag}
                </span>
                <span className="text-xs text-gray-500 font-mono">
                  {formatTime(entry.time)}
                </span>
              </div>
              <div className="text-sm text-white-glitch font-mono leading-relaxed">
                {entry.text}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-violet-neon/30">
        <div className="text-xs text-center text-gray-500">
          {log.length} entries
        </div>
      </div>
    </div>
  );
};

export default LogPanel;
