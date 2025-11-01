import React from 'react';

interface CRTFrameProps {
  width: number;
  height: number;
}

const CRTFrame: React.FC<CRTFrameProps> = ({ width, height }) => {
  const frameWidth = 8;
  const cornerRadius = 20;
  
  return (
    <g pointerEvents="none">
      {/* Main frame */}
      <rect
        x={frameWidth}
        y={frameWidth}
        width={width - frameWidth * 2}
        height={height - frameWidth * 2}
        fill="none"
        stroke="#8B5CF6"
        strokeWidth={frameWidth}
        rx={cornerRadius}
        ry={cornerRadius}
        opacity={0.8}
        filter="url(#glow)"
      />
      
      {/* Inner frame */}
      <rect
        x={frameWidth * 2}
        y={frameWidth * 2}
        width={width - frameWidth * 4}
        height={height - frameWidth * 4}
        fill="none"
        stroke="#10B981"
        strokeWidth="2"
        rx={cornerRadius - frameWidth}
        ry={cornerRadius - frameWidth}
        opacity={0.6}
      />
      
      {/* Corner decorations */}
      {[
        { x: frameWidth + 10, y: frameWidth + 10, rotation: 0 },
        { x: width - frameWidth - 10, y: frameWidth + 10, rotation: 90 },
        { x: frameWidth + 10, y: height - frameWidth - 10, rotation: -90 },
        { x: width - frameWidth - 10, y: height - frameWidth - 10, rotation: 180 },
      ].map((corner, index) => (
        <g key={index} transform={`translate(${corner.x}, ${corner.y}) rotate(${corner.rotation})`}>
          {/* Corner bracket */}
          <path
            d="M -15,0 L 0,0 L 0,-15"
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="3"
            opacity={0.8}
          />
          <path
            d="M -10,0 L 0,0 L 0,-10"
            fill="none"
            stroke="#10B981"
            strokeWidth="1"
            opacity={0.6}
          />
          
          {/* Corner dots */}
          <circle cx="-12" cy="-12" r="2" fill="#8B5CF6" opacity={0.8} />
          <circle cx="-8" cy="-8" r="1" fill="#10B981" opacity={0.6} />
        </g>
      ))}
      
      {/* Scanlines */}
      {Array.from({ length: Math.floor(height / 4) }, (_, i) => (
        <line
          key={`scanline-${i}`}
          x1={frameWidth}
          y1={frameWidth + i * 4}
          x2={width - frameWidth}
          y2={frameWidth + i * 4}
          stroke="rgba(139, 92, 246, 0.1)"
          strokeWidth="1"
        />
      ))}
      
      {/* Vignette effect */}
      <defs>
        <radialGradient id="vignette" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="70%" stopColor="transparent" />
          <stop offset="100%" stopColor="rgba(0, 0, 0, 0.3)" />
        </radialGradient>
      </defs>
      <rect
        x={frameWidth}
        y={frameWidth}
        width={width - frameWidth * 2}
        height={height - frameWidth * 2}
        fill="url(#vignette)"
        rx={cornerRadius}
        ry={cornerRadius}
      />
      
      {/* Screen curvature effect */}
      <ellipse
        cx={width / 2}
        cy={height / 2}
        rx={width * 0.6}
        ry={height * 0.6}
        fill="none"
        stroke="rgba(139, 92, 246, 0.1)"
        strokeWidth="1"
        opacity={0.3}
      />
    </g>
  );
};

export default CRTFrame;
