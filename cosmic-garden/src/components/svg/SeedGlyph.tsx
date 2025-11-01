import React from 'react';
import type { Seed, Vec2, GridSpec } from '../../app/types';
import { sumSeed } from '../../app/logic/rules';

interface SeedGlyphProps {
  seed: Seed;
  gridPos: Vec2;
  grid: GridSpec;
}

const SeedGlyph: React.FC<SeedGlyphProps> = ({ seed, gridPos }) => {
  if (!seed.alive) return null;

  const nutrientSum = sumSeed(seed);
  const complexity = Math.min(nutrientSum / 3, 5); // Max complexity of 5
  const size = 20 + complexity * 4;
  const opacity = seed.toxicity > 6 ? 0.5 : 1;
  
  // Calculate rotation based on nutrients
  const rotation = (nutrientSum * 45) % 360;
  
  // Color based on toxicity
  const color = seed.toxicity > 6 ? '#ef4444' : '#10b981';
  
  // Generate rune pattern based on nutrients
  const runePattern = generateRunePattern(seed.nutrients, complexity);

  return (
    <g transform={`translate(${gridPos.x}, ${gridPos.y})`} pointerEvents="none">
      {/* Background circle */}
      <circle
        cx="0"
        cy="0"
        r={size}
        fill="none"
        stroke={color}
        strokeWidth="2"
        opacity={opacity * 0.3}
        filter="url(#glow)"
      />
      
      {/* Rune pattern */}
      <g
        transform={`rotate(${rotation})`}
        opacity={opacity}
        filter="url(#glow)"
      >
        {runePattern}
      </g>
      
      {/* Toxicity indicator */}
      {seed.toxicity > 0 && (
        <circle
          cx="0"
          cy="0"
          r={size + 5}
          fill="none"
          stroke="#ef4444"
          strokeWidth="1"
          opacity={seed.toxicity / 9}
          strokeDasharray="2,2"
        />
      )}
      
      {/* Nutrient count indicator */}
      <text
        x="0"
        y="0"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="10"
        fill={color}
        fontFamily="monospace"
        opacity={0.8}
      >
        {nutrientSum}
      </text>
    </g>
  );
};

function generateRunePattern(nutrients: Partial<Record<string, number>>, complexity: number): React.ReactNode[] {
  const patterns: React.ReactNode[] = [];
  const nutrientTypes = Object.keys(nutrients).filter(key => nutrients[key] && nutrients[key]! > 0);
  
  // Base pattern - simple cross
  patterns.push(
    <line key="cross-h" x1="-8" y1="0" x2="8" y2="0" stroke="currentColor" strokeWidth="1" />,
    <line key="cross-v" x1="0" y1="-8" x2="0" y2="8" stroke="currentColor" strokeWidth="1" />
  );
  
  if (complexity >= 2) {
    // Add diagonal lines
    patterns.push(
      <line key="diag1" x1="-6" y1="-6" x2="6" y2="6" stroke="currentColor" strokeWidth="1" />,
      <line key="diag2" x1="-6" y1="6" x2="6" y2="-6" stroke="currentColor" strokeWidth="1" />
    );
  }
  
  if (complexity >= 3) {
    // Add outer ring
    patterns.push(
      <circle key="ring" cx="0" cy="0" r="12" fill="none" stroke="currentColor" strokeWidth="1" />
    );
  }
  
  if (complexity >= 4) {
    // Add nutrient-specific symbols
    nutrientTypes.forEach((nutrient, index) => {
      const angle = (index / nutrientTypes.length) * Math.PI * 2;
      const x = Math.cos(angle) * 16;
      const y = Math.sin(angle) * 16;
      
      patterns.push(
        <circle key={`nutrient-${nutrient}`} cx={x} cy={y} r="2" fill="currentColor" />
      );
    });
  }
  
  if (complexity >= 5) {
    // Add complex geometric patterns
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const x1 = Math.cos(angle) * 10;
      const y1 = Math.sin(angle) * 10;
      const x2 = Math.cos(angle + Math.PI / 3) * 10;
      const y2 = Math.sin(angle + Math.PI / 3) * 10;
      
      patterns.push(
        <line key={`complex-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="0.5" />
      );
    }
  }
  
  return patterns;
}

export default SeedGlyph;
