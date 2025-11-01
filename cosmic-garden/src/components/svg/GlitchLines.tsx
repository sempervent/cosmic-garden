import React from 'react';

interface GlitchLinesProps {
  width: number;
  height: number;
}

const GlitchLines: React.FC<GlitchLinesProps> = ({ width, height }) => {
  // Generate random glitch lines
  const glitchLines = Array.from({ length: 8 }, (_, i) => {
    const y = Math.random() * height;
    const length = Math.random() * width * 0.3 + width * 0.1;
    const x = Math.random() * (width - length);
    const opacity = Math.random() * 0.3 + 0.1;
    const delay = Math.random() * 2;
    
    return {
      id: i,
      x,
      y,
      length,
      opacity,
      delay,
    };
  });

  return (
    <g pointerEvents="none">
      {glitchLines.map(line => (
        <g key={line.id}>
          {/* Main glitch line */}
          <line
            x1={line.x}
            y1={line.y}
            x2={line.x + line.length}
            y2={line.y}
            stroke="#F3F4F6"
            strokeWidth="1"
            opacity={line.opacity}
            filter="url(#glow)"
          >
            <animate
              attributeName="opacity"
              values={`0;${line.opacity};0`}
              dur="3s"
              begin={`${line.delay}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="x1"
              values={`${line.x};${line.x + 2};${line.x}`}
              dur="0.1s"
              begin={`${line.delay}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="x2"
              values={`${line.x + line.length};${line.x + line.length + 2};${line.x + line.length}`}
              dur="0.1s"
              begin={`${line.delay}s`}
              repeatCount="indefinite"
            />
          </line>
          
          {/* Glitch echo */}
          <line
            x1={line.x + 1}
            y1={line.y + 1}
            x2={line.x + line.length + 1}
            y2={line.y + 1}
            stroke="#8B5CF6"
            strokeWidth="0.5"
            opacity={line.opacity * 0.5}
          >
            <animate
              attributeName="opacity"
              values={`0;${line.opacity * 0.5};0`}
              dur="3s"
              begin={`${line.delay + 0.1}s`}
              repeatCount="indefinite"
            />
          </line>
        </g>
      ))}
      
      {/* Random noise dots */}
      {Array.from({ length: 20 }, (_, i) => {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const size = Math.random() * 2 + 0.5;
        const opacity = Math.random() * 0.4 + 0.1;
        const delay = Math.random() * 3;
        
        return (
          <circle
            key={`noise-${i}`}
            cx={x}
            cy={y}
            r={size}
            fill="#F3F4F6"
            opacity={opacity}
          >
            <animate
              attributeName="opacity"
              values={`0;${opacity};0`}
              dur="2s"
              begin={`${delay}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="r"
              values={`${size};${size * 1.5};${size}`}
              dur="1s"
              begin={`${delay}s`}
              repeatCount="indefinite"
            />
          </circle>
        );
      })}
      
      {/* Screen flicker effect */}
      <rect
        x="0"
        y="0"
        width={width}
        height={height}
        fill="rgba(139, 92, 246, 0.02)"
        opacity="0"
      >
        <animate
          attributeName="opacity"
          values="0;0.1;0"
          dur="0.1s"
          begin="0s"
          repeatCount="indefinite"
        />
      </rect>
    </g>
  );
};

export default GlitchLines;
