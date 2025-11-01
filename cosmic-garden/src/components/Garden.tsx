import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useGameStore } from '../app/store';
import { gridToPixel } from '../app/logic/grid';
import { svgPoint } from '../app/logic/svg';
import { feedSeed, feedGod } from '../app/logic/rules';
import { playEffect } from '../app/audio/engine';
import SeedGlyph from './svg/SeedGlyph';
import NutrientGlyph from './svg/NutrientGlyph';
import GodGlyph from './svg/GodGlyph';
import CRTFrame from './svg/CRTFrame';
import GlitchLines from './svg/GlitchLines';

const Garden: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const DEBUG_DND = true;
  const lastMoveLogRef = useRef(0);
  const lastRenderLogRef = useRef(0);

  const {
    grid,
    seeds,
    gods,
    nutrients,
    dragState,
    startDrag,
    updateDrag,
    endDrag,
    updateSeed,
    updateGod,
    removeNutrient,
    addLogEvent,
  } = useGameStore();

  // Update dimensions on resize
  useEffect(() => {
    DEBUG_DND && console.log('[DND] debug enabled');
    const updateDimensions = () => {
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Handle pointer down on nutrients
  const handlePointerDown = useCallback((e: React.PointerEvent, nutrientId: string) => {
    e.preventDefault();
    // Improve drag reliability across the document
    try {
      (e.currentTarget as any).setPointerCapture?.(e.pointerId);
      DEBUG_DND && console.log('[DND] pointerdown: setPointerCapture', { pointerId: e.pointerId });
    } catch {
      DEBUG_DND && console.log('[DND] pointerdown: setPointerCapture failed');
    }
    const svg = svgRef.current;
    if (!svg) return;
    const p = svgPoint(svg, e.clientX, e.clientY);
    
    DEBUG_DND && console.log('[DND] pointerdown attempt', { nutrientId, cursor: p });
    const nutrient = nutrients.find(n => n.id === nutrientId);
    if (!nutrient) {
      DEBUG_DND && console.log('[DND] pointerdown: nutrient not found', { nutrientId });
      return;
    }

    const offset = { x: p.x - nutrient.pos.x, y: p.y - nutrient.pos.y };

    setIsDragging(true);
    setDragOffset(offset);
    startDrag(nutrientId, offset);
    DEBUG_DND && console.log('[DND] pointerdown', { nutrientId, cursor: p, nutrientPos: nutrient.pos, offset });
  }, [nutrients, startDrag]);

  // Handle pointer move
  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging || !dragState.isDragging) return;

    const svg = svgRef.current;
    if (!svg) return;
    const p = svgPoint(svg, e.clientX, e.clientY);
    updateDrag({ x: p.x, y: p.y });
    if (DEBUG_DND) {
      const now = performance.now();
      if (now - (lastMoveLogRef.current || 0) > 120) {
        lastMoveLogRef.current = now;
        console.log('[DND] pointermove', { cursor: p, appliedPos: { x: p.x - dragOffset.x, y: p.y - dragOffset.y } });
      }
    }
  }, [isDragging, dragState.isDragging, updateDrag, dragOffset.x, dragOffset.y]);

  // Handle pointer up
  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!isDragging || !dragState.isDragging) return;

    const svg = svgRef.current;
    if (!svg) return;
    const p = svgPoint(svg, e.clientX, e.clientY);

    // Compute nutrient drop position in SVG space
    const dropPos = { x: p.x - dragOffset.x, y: p.y - dragOffset.y };
    DEBUG_DND && console.log('[DND] pointerup', { cursor: p, dropPos });

    // Build target list with centers and capture radius (matching auto-feed radius)
    const captureRadius = 50; // Match auto-feed radius for consistency
    const seedTargets = seeds.filter(s => s.alive).map(s => {
      const p = gridToPixel(s.gridPos, grid, dimensions.width, dimensions.height);
      return { id: s.id, kind: 'seed' as const, cx: p.x, cy: p.y, R: captureRadius };
    });
    const godTargets = gods.filter(g => g.alive).map(g => {
      const p = gridToPixel(g.gridPos, grid, dimensions.width, dimensions.height);
      return { id: g.id, kind: 'god' as const, cx: p.x, cy: p.y, R: captureRadius };
    });

    const targets = [...seedTargets, ...godTargets];
    if (DEBUG_DND) {
      const distances = targets.map(t => ({ id: t.id, kind: t.kind, d: Math.hypot(dropPos.x - t.cx, dropPos.y - t.cy), R: t.R }));
      console.log('[DND] targets', distances.sort((a,b)=>a.d-b.d).slice(0,5));
    }

    let best: { kind: 'seed' | 'god'; id: string; d: number } | null = null;
    for (const t of targets) {
      const d = Math.hypot(dropPos.x - t.cx, dropPos.y - t.cy);
      if (d <= t.R && (!best || d < best.d)) {
        best = { kind: t.kind, id: t.id, d };
      }
    }

    DEBUG_DND && console.log('[DND] best target', best);

    if (best && dragState.draggedNutrient) {
      const nutrient = nutrients.find(n => n.id === dragState.draggedNutrient);
      if (nutrient) {
        if (best.kind === 'seed') {
          const seed = seeds.find(s => s.id === best!.id);
          if (seed) {
            const updatedSeed = feedSeed(seed, nutrient.kind as any, 1);
            updateSeed(seed.id, updatedSeed);
            removeNutrient(nutrient.id);
            addLogEvent({ tag: 'seed_fed', text: `The seed consumes ${nutrient.kind}...` });
            DEBUG_DND && console.log('[DND] feed seed', { seedId: seed.id, nutrient: nutrient.kind });
            playEffect('feed');
          }
        } else {
          const god = gods.find(g => g.id === best!.id);
          if (god) {
            const updatedGod = feedGod(god, nutrient.kind, 1);
            updateGod(god.id, updatedGod);
            removeNutrient(nutrient.id);
            addLogEvent({ tag: 'god_fed', text: `The ${god.archetype} god consumes ${nutrient.kind}...` });
            DEBUG_DND && console.log('[DND] feed god', { godId: god.id, nutrient: nutrient.kind });
            playEffect('feed');
          }
        }
      }
    } else {
      DEBUG_DND && console.log('[DND] no target consumed');
    }

    setIsDragging(false);
    endDrag();
  }, [isDragging, dragState, dragOffset, dimensions, grid, seeds, gods, nutrients, updateSeed, updateGod, removeNutrient, addLogEvent, endDrag]);

  // Add global pointer event listeners
  useEffect(() => {
    const handleGlobalPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        handlePointerMove(e as any);
      }
    };

    const handleGlobalPointerUp = (e: PointerEvent) => {
      if (isDragging) {
        handlePointerUp(e as any);
      }
    };

    if (isDragging) {
      document.addEventListener('pointermove', handleGlobalPointerMove);
      document.addEventListener('pointerup', handleGlobalPointerUp);
    }

    return () => {
      document.removeEventListener('pointermove', handleGlobalPointerMove);
      document.removeEventListener('pointerup', handleGlobalPointerUp);
    };
  }, [isDragging, handlePointerMove, handlePointerUp]);

  if (dimensions.width === 0 || dimensions.height === 0) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg font-mono text-violet-neon mb-2">COSMIC GARDEN</div>
          <div className="text-sm text-gray-400">Initializing...</div>
        </div>
      </div>
    );
  }

  if (DEBUG_DND) {
    const now = performance.now();
    if (now - (lastRenderLogRef.current || 0) > 1000) {
      lastRenderLogRef.current = now;
      console.log('[DND] render nutrients:', nutrients.length);
    }
  }

  return (
    <div className="h-full w-full relative">
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        className="absolute inset-0"
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        style={{ background: 'radial-gradient(circle at center, #1a1a2e 0%, #000000 100%)', touchAction: 'none' }}
        onPointerDown={(e) => {
          if (!DEBUG_DND) return;
          const svg = svgRef.current; if (!svg) return;
          const p = svgPoint(svg, e.clientX, e.clientY);
          console.log('[DND] svg pointerdown', { cursor: p });
        }}
        onPointerMove={(e) => {
          if (!DEBUG_DND || !isDragging) return;
          const now = performance.now();
          if (now - (lastMoveLogRef.current || 0) > 200) {
            lastMoveLogRef.current = now;
            const svg = svgRef.current; if (!svg) return;
            const p = svgPoint(svg, e.clientX, e.clientY);
            console.log('[DND] svg pointermove', { cursor: p });
          }
        }}
        onPointerUp={(e) => {
          if (!DEBUG_DND) return;
          const svg = svgRef.current; if (!svg) return;
          const p = svgPoint(svg, e.clientX, e.clientY);
          console.log('[DND] svg pointerup', { cursor: p });
        }}
      >
        {/* SVG Definitions */}
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          
          <filter id="scanline" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence baseFrequency="0.9" numOctaves="4" result="noise"/>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1"/>
          </filter>
          
          <filter id="chromatic" x="-50%" y="-50%" width="200%" height="200%">
            <feOffset in="SourceGraphic" dx="1" dy="0" result="red"/>
            <feOffset in="SourceGraphic" dx="-1" dy="0" result="blue"/>
            <feMerge>
              <feMergeNode in="red"/>
              <feMergeNode in="blue"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Background Effects */}
        <GlitchLines width={dimensions.width} height={dimensions.height} />

        {/* Grid Lines */}
        {Array.from({ length: grid.cols + 1 }, (_, i) => (
          <line
            key={`v-${i}`}
            x1={(dimensions.width - grid.cols * grid.cell) / 2 + i * grid.cell}
            y1={(dimensions.height - grid.rows * grid.cell) / 2}
            x2={(dimensions.width - grid.cols * grid.cell) / 2 + i * grid.cell}
            y2={(dimensions.height - grid.rows * grid.cell) / 2 + grid.rows * grid.cell}
            stroke="rgba(139, 92, 246, 0.1)"
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: grid.rows + 1 }, (_, i) => (
          <line
            key={`h-${i}`}
            x1={(dimensions.width - grid.cols * grid.cell) / 2}
            y1={(dimensions.height - grid.rows * grid.cell) / 2 + i * grid.cell}
            x2={(dimensions.width - grid.cols * grid.cell) / 2 + grid.cols * grid.cell}
            y2={(dimensions.height - grid.rows * grid.cell) / 2 + i * grid.cell}
            stroke="rgba(139, 92, 246, 0.1)"
            strokeWidth="1"
          />
        ))}

        {/* Seeds with invisible drop targets */}
        {seeds.map(seed => {
          const center = gridToPixel(seed.gridPos, grid, dimensions.width, dimensions.height);
          return (
            <g key={seed.id}>
              <circle cx={center.x} cy={center.y} r={18} fill="transparent" pointerEvents="none" data-target-id={seed.id} />
              <SeedGlyph
                seed={seed}
                gridPos={center}
                grid={grid}
              />
            </g>
          );
        })}

        {/* Gods with invisible drop targets */}
        {gods.map(god => {
          const center = gridToPixel(god.gridPos, grid, dimensions.width, dimensions.height);
          return (
            <g key={god.id}>
              <circle cx={center.x} cy={center.y} r={18} fill="transparent" pointerEvents="none" data-target-id={god.id} />
              <GodGlyph
                god={god}
                gridPos={center}
                grid={grid}
              />
            </g>
          );
        })}

        {/* Nutrients (rendered on top for interaction) */}
        {nutrients.map(nutrient => (
          <NutrientGlyph
            key={nutrient.id}
            nutrient={nutrient}
            onPointerDown={(e) => handlePointerDown(e, nutrient.id)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            isDragging={dragState.draggedNutrient === nutrient.id}
          />
        ))}

        {/* CRT Frame Overlay */}
        <CRTFrame width={dimensions.width} height={dimensions.height} />
      </svg>
    </div>
  );
};

export default Garden;
