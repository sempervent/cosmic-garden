import React, { useState } from 'react';
import { ARCHETYPE_RULES, COMPATIBILITY, INCOMPATIBLE, TOXIC_PAIRS, BASE_NUTRIENTS, GOD_NUTRIENTS } from '../app/constants';
import { NUTRIENT_VISUALS, GOD_VISUALS } from '../app/constants';
import type { GodArchetype, NutrientId, GodNutrientId } from '../app/types';

interface HelpOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const HelpOverlay: React.FC<HelpOverlayProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'nutrients' | 'gods' | 'relationships' | 'mechanics'>('nutrients');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl h-[80vh] max-h-[800px] overflow-hidden"
        style={{
          backgroundColor: 'var(--void)',
          border: '2px solid var(--violet-neon)',
          boxShadow: '0 0 20px var(--violet-neon), inset 0 0 20px rgba(176, 75, 255, 0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--violet-neon)' }}>
          <h2
            className="text-2xl font-mono"
            style={{
              color: 'var(--acid-green)',
              textShadow: '0 0 10px var(--acid-green)',
            }}
          >
            COSMIC GARDEN — HELP
          </h2>
          <button
            onClick={onClose}
            className="px-4 py-2 font-mono text-sm"
            style={{
              color: 'var(--acid-green)',
              border: '1px solid var(--acid-green)',
              backgroundColor: 'transparent',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--acid-green)';
              e.currentTarget.style.color = 'var(--void)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--acid-green)';
            }}
          >
            CLOSE [ESC]
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b" style={{ borderColor: 'var(--violet-neon)' }}>
          {(['nutrients', 'gods', 'relationships', 'mechanics'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-6 py-3 font-mono text-sm uppercase"
              style={{
                color: activeTab === tab ? 'var(--acid-green)' : 'var(--violet-neon)',
                backgroundColor: activeTab === tab ? 'rgba(139, 92, 246, 0.2)' : 'transparent',
                borderBottom: activeTab === tab ? '2px solid var(--acid-green)' : 'none',
                cursor: 'pointer',
                textShadow: activeTab === tab ? '0 0 5px var(--acid-green)' : 'none',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="h-[calc(80vh-120px)] overflow-y-auto p-6">
          {activeTab === 'nutrients' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-mono mb-4" style={{ color: 'var(--acid-green)' }}>
                  BASE NUTRIENTS
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {BASE_NUTRIENTS.map((nutrient) => {
                    const visual = NUTRIENT_VISUALS[nutrient];
                    return (
                      <div
                        key={nutrient}
                        className="p-4 border"
                        style={{
                          borderColor: visual.color,
                          backgroundColor: 'rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div
                            className="w-8 h-8 flex items-center justify-center"
                            style={{
                              color: visual.color,
                              filter: `drop-shadow(0 0 5px ${visual.color})`,
                            }}
                          >
                            {visual.shape === 'circle' && <div className="w-6 h-6 rounded-full border-2" style={{ borderColor: visual.color }} />}
                            {visual.shape === 'triangle' && (
                              <svg width="24" height="24" viewBox="0 0 24 24">
                                <polygon points="12,4 20,20 4,20" fill="none" stroke={visual.color} strokeWidth="2" />
                              </svg>
                            )}
                            {visual.shape === 'diamond' && (
                              <svg width="24" height="24" viewBox="0 0 24 24">
                                <polygon points="12,4 20,12 12,20 4,12" fill="none" stroke={visual.color} strokeWidth="2" />
                              </svg>
                            )}
                            {visual.shape === 'hexagon' && (
                              <svg width="24" height="24" viewBox="0 0 24 24">
                                <polygon points="12,2 20,7 20,17 12,22 4,17 4,7" fill="none" stroke={visual.color} strokeWidth="2" />
                              </svg>
                            )}
                          </div>
                          <span className="font-mono uppercase" style={{ color: visual.color }}>
                            {nutrient}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300 font-mono">
                          Base nutrient available from start. Feed to seeds to cultivate gods.
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-mono mb-4" style={{ color: 'var(--acid-green)' }}>
                  GOD NUTRIENTS
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {GOD_NUTRIENTS.map((nutrient) => {
                    const visual = NUTRIENT_VISUALS[nutrient];
                    return (
                      <div
                        key={nutrient}
                        className="p-4 border"
                        style={{
                          borderColor: visual.color,
                          backgroundColor: 'rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div
                            className="w-8 h-8 flex items-center justify-center"
                            style={{
                              color: visual.color,
                              filter: `drop-shadow(0 0 5px ${visual.color})`,
                            }}
                          >
                            {visual.shape === 'circle' && <div className="w-6 h-6 rounded-full border-2" style={{ borderColor: visual.color }} />}
                            {visual.shape === 'triangle' && (
                              <svg width="24" height="24" viewBox="0 0 24 24">
                                <polygon points="12,4 20,20 4,20" fill="none" stroke={visual.color} strokeWidth="2" />
                              </svg>
                            )}
                            {visual.shape === 'diamond' && (
                              <svg width="24" height="24" viewBox="0 0 24 24">
                                <polygon points="12,4 20,12 12,20 4,12" fill="none" stroke={visual.color} strokeWidth="2" />
                              </svg>
                            )}
                            {visual.shape === 'hexagon' && (
                              <svg width="24" height="24" viewBox="0 0 24 24">
                                <polygon points="12,2 20,7 20,17 12,22 4,17 4,7" fill="none" stroke={visual.color} strokeWidth="2" />
                              </svg>
                            )}
                          </div>
                          <span className="font-mono uppercase" style={{ color: visual.color }}>
                            {nutrient}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300 font-mono">
                          Advanced nutrient unlocked after god ascension. Feed to gods to maintain them.
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gods' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-mono mb-4" style={{ color: 'var(--acid-green)' }}>
                  GOD ARCHETYPES
                </h3>
                <div className="space-y-4">
                  {ARCHETYPE_RULES.map((rule) => {
                    const visual = GOD_VISUALS[rule.archetype];
                    const preferred = Object.entries(rule.weights)
                      .sort((a, b) => (b[1] || 0) - (a[1] || 0))
                      .map(([nutrient, weight]) => ({ nutrient, weight: weight || 0 }));
                    
                    return (
                      <div
                        key={rule.archetype}
                        className="p-4 border"
                        style={{
                          borderColor: visual.color,
                          backgroundColor: 'rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-2xl">{visual.glyph}</span>
                          <div>
                            <div className="font-mono text-lg uppercase" style={{ color: visual.color }}>
                              {rule.archetype}
                            </div>
                            <div className="text-xs text-gray-400 font-mono">
                              Complexity: {visual.complexity}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mb-3">
                          <div className="text-sm font-mono mb-2" style={{ color: 'var(--acid-green)' }}>
                            PREFERRED NUTRIENTS (by weight):
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {preferred.map(({ nutrient, weight }) => (
                              <div
                                key={nutrient}
                                className="px-2 py-1 text-xs font-mono border"
                                style={{
                                  borderColor: NUTRIENT_VISUALS[nutrient as NutrientId].color,
                                  color: NUTRIENT_VISUALS[nutrient as NutrientId].color,
                                  backgroundColor: `rgba(${parseInt(NUTRIENT_VISUALS[nutrient as NutrientId].color.slice(1, 3), 16)}, ${parseInt(NUTRIENT_VISUALS[nutrient as NutrientId].color.slice(3, 5), 16)}, ${parseInt(NUTRIENT_VISUALS[nutrient as NutrientId].color.slice(5, 7), 16)}, 0.1)`,
                                }}
                              >
                                {nutrient} ×{weight}
                              </div>
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-gray-400 font-mono">
                          Seed ascends to {rule.archetype} when fed preferred nutrients. Reach 11+ total nutrients to ascend.
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'relationships' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-mono mb-4" style={{ color: 'var(--acid-green)' }}>
                  GOD COMPATIBILITY
                </h3>
                <p className="text-sm text-gray-300 font-mono mb-4">
                  Compatible gods coexist peacefully. Aim for a compatible pantheon of 11 gods.
                </p>
                <div className="space-y-3">
                  {Object.entries(COMPATIBILITY).map(([god, compatible]) => {
                    const visual = GOD_VISUALS[god as GodArchetype];
                    return (
                      <div
                        key={god}
                        className="p-3 border"
                        style={{
                          borderColor: visual.color,
                          backgroundColor: 'rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl">{visual.glyph}</span>
                          <span className="font-mono uppercase" style={{ color: visual.color }}>
                            {god}
                          </span>
                          <span className="text-gray-400 font-mono">compatible with:</span>
                        </div>
                        <div className="flex flex-wrap gap-2 ml-8">
                          {compatible.map((compGod) => {
                            const compVisual = GOD_VISUALS[compGod];
                            return (
                              <span
                                key={compGod}
                                className="px-2 py-1 text-xs font-mono border"
                                style={{
                                  borderColor: compVisual.color,
                                  color: compVisual.color,
                                }}
                              >
                                {compVisual.glyph} {compGod}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-mono mb-4" style={{ color: 'var(--acid-green)' }}>
                  INCOMPATIBLE GODS (WAR)
                </h3>
                <p className="text-sm text-gray-300 font-mono mb-4">
                  Incompatible gods will war when close. One will perish.
                </p>
                <div className="space-y-2">
                  {INCOMPATIBLE.map(([god1, god2]) => {
                    const visual1 = GOD_VISUALS[god1];
                    const visual2 = GOD_VISUALS[god2];
                    return (
                      <div
                        key={`${god1}-${god2}`}
                        className="p-3 border flex items-center justify-center gap-4"
                        style={{
                          borderColor: '#ef4444',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        }}
                      >
                        <span className="text-xl">{visual1.glyph}</span>
                        <span className="font-mono uppercase text-red-400">{god1}</span>
                        <span className="font-mono text-red-400">⚔ WAR ⚔</span>
                        <span className="font-mono uppercase text-red-400">{god2}</span>
                        <span className="text-xl">{visual2.glyph}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-mono mb-4" style={{ color: 'var(--acid-green)' }}>
                  TOXIC NUTRIENT PAIRS
                </h3>
                <p className="text-sm text-gray-300 font-mono mb-4">
                  Mixing toxic pairs in a seed increases toxicity. High toxicity kills seeds.
                </p>
                <div className="space-y-2">
                  {TOXIC_PAIRS.map(([nut1, nut2]) => {
                    const visual1 = NUTRIENT_VISUALS[nut1];
                    const visual2 = NUTRIENT_VISUALS[nut2];
                    return (
                      <div
                        key={`${nut1}-${nut2}`}
                        className="p-3 border flex items-center justify-center gap-4"
                        style={{
                          borderColor: '#ef4444',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        }}
                      >
                        <span className="font-mono uppercase" style={{ color: visual1.color }}>
                          {nut1}
                        </span>
                        <span className="font-mono text-red-400">☠ TOXIC ☠</span>
                        <span className="font-mono uppercase" style={{ color: visual2.color }}>
                          {nut2}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mechanics' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-mono mb-4" style={{ color: 'var(--acid-green)' }}>
                  GAME MECHANICS
                </h3>
                <div className="space-y-4 text-sm font-mono text-gray-300">
                  <div>
                    <h4 className="text-base mb-2" style={{ color: 'var(--acid-green)' }}>
                      SEEDS
                    </h4>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Seeds consume nutrients automatically when nearby (50px radius)</li>
                      <li>Feed seeds 11+ nutrients to ascend into a god</li>
                      <li>Nutrient ratios determine which god archetype emerges</li>
                      <li>Seeds starve after 90 seconds without nutrients</li>
                      <li>Avoid toxic nutrient pairs (chaos+order, light+decay, dream+ember)</li>
                      <li>New seeds spawn automatically to maintain population</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-base mb-2" style={{ color: 'var(--acid-green)' }}>
                      GODS
                    </h4>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Gods hunger over time and need specific nutrients</li>
                      <li>Feed gods base or god nutrients to reduce hunger</li>
                      <li>Gods auto-consume nearby nutrients (50px radius)</li>
                      <li>Compatible gods can coexist in harmony</li>
                      <li>Incompatible gods war when close - one will perish</li>
                      <li>Goal: Awaken a pantheon of 11 compatible gods</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-base mb-2" style={{ color: 'var(--acid-green)' }}>
                      NUTRIENTS
                    </h4>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Nutrients spawn continuously in the garden</li>
                      <li>Base nutrients available from start</li>
                      <li>God nutrients unlock after ascension</li>
                      <li>Drag and drop nutrients onto seeds/gods to feed manually</li>
                      <li>Nutrients drift in smooth arcs - click to drag them</li>
                      <li>Nutrients expire after 15-30 seconds</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-base mb-2" style={{ color: 'var(--acid-green)' }}>
                      ASCENSION RULES
                    </h4>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Seed needs 11+ total nutrients to ascend</li>
                      <li>Nutrient ratios determine god archetype</li>
                      <li>Highest-weighted nutrient type influences ascension</li>
                      <li>Example: 3 light + 2 order + 2 ember → Seraph</li>
                      <li>Example: 3 tide + 2 decay + 1 chaos → Leviathan</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-base mb-2" style={{ color: 'var(--acid-green)' }}>
                      VICTORY CONDITION
                    </h4>
                    <p className="ml-4">
                      Awaken a pantheon of 11 compatible gods. Free play continues after victory.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HelpOverlay;

