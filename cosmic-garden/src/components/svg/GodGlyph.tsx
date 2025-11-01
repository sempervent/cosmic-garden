import React from 'react';
import type { God, Vec2, GridSpec } from '../../app/types';
import { GOD_VISUALS } from '../../app/constants';

interface GodGlyphProps {
  god: God;
  gridPos: Vec2;
  grid: GridSpec;
}

const GodGlyph: React.FC<GodGlyphProps> = ({ god, gridPos }) => {
  if (!god.alive) return null;

  const visual = GOD_VISUALS[god.archetype];
  const color = visual.color;
  const glyph = visual.glyph;
  const animation = visual.animation;
  const complexity = visual.complexity;
  
  const size = 30 + complexity * 5;
  const hungerOpacity = god.hunger > 50 ? 1 - (god.hunger - 50) / 50 : 1;
  
  return (
    <g transform={`translate(${gridPos.x}, ${gridPos.y})`} pointerEvents="none">
      {/* Background aura */}
      <circle
        cx="0"
        cy="0"
        r={size}
        fill="none"
        stroke={color}
        strokeWidth="3"
        opacity={hungerOpacity * 0.4}
        filter="url(#glow)"
      />
      
      {/* Outer ring */}
      <circle
        cx="0"
        cy="0"
        r={size + 8}
        fill="none"
        stroke={color}
        strokeWidth="1"
        opacity={hungerOpacity * 0.2}
        strokeDasharray="4,4"
      />
      
      {/* Main glyph */}
      <text
        x="0"
        y="0"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={size}
        fill={color}
        fontFamily="serif"
        opacity={hungerOpacity}
        filter="url(#glow)"
        className={getAnimationClass(animation)}
      >
        {glyph}
      </text>
      
      {/* Archetype-specific patterns */}
      {renderArchetypePattern(god.archetype, size, color, hungerOpacity)}
      
      {/* Hunger indicator */}
      {god.hunger > 30 && (
        <circle
          cx="0"
          cy="0"
          r={size + 12}
          fill="none"
          stroke="#ef4444"
          strokeWidth="2"
          opacity={god.hunger / 100}
          strokeDasharray="2,2"
        />
      )}
      
      {/* Demand indicators */}
      {Object.entries(god.demand).map(([nutrient, required], index) => {
        if (!required || required <= 0) return null;
        
        const angle = (index / Object.keys(god.demand).length) * Math.PI * 2;
        const x = Math.cos(angle) * (size + 15);
        const y = Math.sin(angle) * (size + 15);
        
        return (
          <circle
            key={nutrient}
            cx={x}
            cy={y}
            r="3"
            fill={color}
            opacity={hungerOpacity * 0.6}
          />
        );
      })}
    </g>
  );
};

function getAnimationClass(animation: string): string {
  switch (animation) {
    case 'pulse':
      return 'animate-pulse-glow';
    case 'rotate':
      return 'animate-spin';
    case 'wave':
      return 'animate-bounce';
    default:
      return '';
  }
}

function renderArchetypePattern(archetype: string, size: number, color: string, opacity: number): React.ReactNode[] {
  const patterns: React.ReactNode[] = [];
  
  switch (archetype) {
    case 'seraph':
      // Concentric rays
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const x1 = Math.cos(angle) * size;
        const y1 = Math.sin(angle) * size;
        const x2 = Math.cos(angle) * (size + 10);
        const y2 = Math.sin(angle) * (size + 10);
        
        patterns.push(
          <line
            key={`ray-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth="2"
            opacity={opacity * 0.6}
          />
        );
      }
      break;
      
    case 'leviathan':
      // Sine wave coils
      for (let i = 0; i < 3; i++) {
        const radius = size + i * 5;
        const points = [];
        for (let j = 0; j < 32; j++) {
          const angle = (j / 32) * Math.PI * 4;
          const r = radius + Math.sin(angle * 3) * 3;
          const x = Math.cos(angle) * r;
          const y = Math.sin(angle) * r;
          points.push(`${x},${y}`);
        }
        patterns.push(
          <polyline
            key={`coil-${i}`}
            points={points.join(' ')}
            fill="none"
            stroke={color}
            strokeWidth="1"
            opacity={opacity * 0.4}
          />
        );
      }
      break;
      
    case 'oracle':
      // Eye pattern
      patterns.push(
        <ellipse
          key="eye-outer"
          cx="0"
          cy="0"
          rx={size * 0.8}
          ry={size * 0.4}
          fill="none"
          stroke={color}
          strokeWidth="2"
          opacity={opacity * 0.6}
        />,
        <ellipse
          key="eye-inner"
          cx="0"
          cy="0"
          rx={size * 0.4}
          ry={size * 0.2}
          fill={color}
          opacity={opacity * 0.8}
        />
      );
      break;
      
    case 'engine':
      // Rotating cogs
      for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2;
        const x = Math.cos(angle) * (size * 0.6);
        const y = Math.sin(angle) * (size * 0.6);
        const cogSize = size * 0.3;
        
        patterns.push(
          <g key={`cog-${i}`} transform={`translate(${x}, ${y})`}>
            <circle
              cx="0"
              cy="0"
              r={cogSize}
              fill="none"
              stroke={color}
              strokeWidth="2"
              opacity={opacity * 0.6}
            />
            {Array.from({ length: 6 }, (_, j) => {
              const cogAngle = (j / 6) * Math.PI * 2;
              const x1 = Math.cos(cogAngle) * cogSize;
              const y1 = Math.sin(cogAngle) * cogSize;
              const x2 = Math.cos(cogAngle) * (cogSize + 5);
              const y2 = Math.sin(cogAngle) * (cogSize + 5);
              
              return (
                <line
                  key={`cog-tooth-${j}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeWidth="1"
                  opacity={opacity * 0.6}
                />
              );
            })}
          </g>
        );
      }
      break;
      
    case 'umbra':
      // Shadow tendrils
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const x1 = Math.cos(angle) * size;
        const y1 = Math.sin(angle) * size;
        const x2 = Math.cos(angle) * (size + 15);
        const y2 = Math.sin(angle) * (size + 15);
        
        patterns.push(
          <line
            key={`tendril-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth="1"
            opacity={opacity * 0.3}
            strokeDasharray="2,2"
          />
        );
      }
      break;
      
    case 'wyrd':
      // Spiral patterns
      for (let i = 0; i < 2; i++) {
        const radius = size + i * 8;
        const points = [];
        for (let j = 0; j < 64; j++) {
          const angle = (j / 64) * Math.PI * 6;
          const r = radius * (1 - j / 64);
          const x = Math.cos(angle) * r;
          const y = Math.sin(angle) * r;
          points.push(`${x},${y}`);
        }
        patterns.push(
          <polyline
            key={`spiral-${i}`}
            points={points.join(' ')}
            fill="none"
            stroke={color}
            strokeWidth="1"
            opacity={opacity * 0.5}
          />
        );
      }
      break;
      
    case 'haruspex':
      // Divination symbols
      patterns.push(
        <polygon
          key="pentagram"
          points={`0,-${size} ${size*0.8},${size*0.6} -${size*0.8},${size*0.6}`}
          fill="none"
          stroke={color}
          strokeWidth="1"
          opacity={opacity * 0.6}
        />,
        <circle
          key="center-circle"
          cx="0"
          cy="0"
          r={size * 0.3}
          fill="none"
          stroke={color}
          strokeWidth="1"
          opacity={opacity * 0.8}
        />
      );
      break;
  }
  
  return patterns;
}

export default GodGlyph;
