import React from 'react';
import type { Nutrient } from '../../app/types';
import { NUTRIENT_VISUALS } from '../../app/constants';

interface NutrientGlyphProps {
  nutrient: Nutrient;
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerMove?: (e: React.PointerEvent) => void;
  onPointerUp?: (e: React.PointerEvent) => void;
  isDragging: boolean;
}

const NutrientGlyph: React.FC<NutrientGlyphProps> = ({ nutrient, onPointerDown, onPointerMove, onPointerUp, isDragging }) => {
  const visual = NUTRIENT_VISUALS[nutrient.kind];
  const size = visual.size;
  const color = visual.color;
  const glowIntensity = visual.glowIntensity;
  
  const opacity = isDragging ? 0.8 : 1;
  const scale = isDragging ? 1.2 : 1;
  
  const renderShape = () => {
    const commonProps = {
      fill: 'none',
      stroke: color,
      strokeWidth: '2',
      opacity,
      filter: `url(#glow)`,
    } as const;

    switch (visual.shape) {
      case 'circle':
        return (
          <circle
            cx="0"
            cy="0"
            r={size / 2}
            {...commonProps}
          />
        );
      
      case 'triangle':
        return (
          <polygon
            points={`0,-${size/2} ${size/2},${size/2} -${size/2},${size/2}`}
            {...commonProps}
          />
        );
      
      case 'diamond':
        return (
          <polygon
            points={`0,-${size/2} ${size/2},0 0,${size/2} -${size/2},0`}
            {...commonProps}
          />
        );
      
      case 'hexagon':
        const hexPoints = [];
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const x = Math.cos(angle) * size / 2;
          const y = Math.sin(angle) * size / 2;
          hexPoints.push(`${x},${y}`);
        }
        return (
          <polygon
            points={hexPoints.join(' ')}
            {...commonProps}
          />
        );
      
      default:
        return (
          <circle
            cx="0"
            cy="0"
            r={size / 2}
            {...commonProps}
          />
        );
    }
  };

  const angle = Number.isNaN(nutrient.angle) || nutrient.angle === undefined ? 0 : nutrient.angle;
  const angleDeg = angle * (180 / Math.PI); // Convert radians to degrees
  return (
    <g
      transform={`translate(${nutrient.pos.x}, ${nutrient.pos.y}) rotate(${angleDeg})`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={{ cursor: 'grab', touchAction: 'none' }}
      className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
    >
      <g transform={`scale(${scale})`}>
      {/* Invisible MASSIVE hit area for easier clicking */}
      <circle
        cx="0"
        cy="0"
        r={size / 2 + 32}
        fill="transparent"
        stroke="none"
        pointerEvents="all"
        onPointerDown={onPointerDown}
      />
      {/* Glow effect with pulsing animation */}
      <circle
        cx="0"
        cy="0"
        r={size / 2 + 3}
        fill="none"
        stroke={color}
        strokeWidth="2"
        opacity={glowIntensity * 0.5}
        filter="url(#glow)"
      >
        <animate
          attributeName="opacity"
          values={`${glowIntensity * 0.3};${glowIntensity * 0.8};${glowIntensity * 0.3}`}
          dur="1.5s"
          repeatCount="indefinite"
        />
      </circle>
      
      {/* Main shape with pulsing animation */}
      <g>
        {renderShape()}
        <animate
          attributeName="opacity"
          values="0.8;1.0;0.8"
          dur="2s"
          repeatCount="indefinite"
        />
      </g>
      
      {/* Inner glow */}
      <circle
        cx="0"
        cy="0"
        r={size / 4}
        fill={color}
        opacity={glowIntensity * 0.6}
      />
      
      {/* No animation - completely static for easy clicking */}
      </g>
    </g>
  );
};

export default NutrientGlyph;
