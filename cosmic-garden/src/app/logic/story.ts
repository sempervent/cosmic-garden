import type { StoryEventType, GodArchetype, NutrientId } from '../types';
import { STORY_TEMPLATES } from '../constants';
import { random } from '../rng';

/**
 * Generate a story event based on type and context
 */
export function generateStoryEvent(
  type: StoryEventType,
  context: {
    archetype?: GodArchetype;
    nutrient?: NutrientId | string;
    archetype1?: GodArchetype;
    archetype2?: GodArchetype;
    count?: number;
  } = {}
): { tag: string; text: string } {
  const templates = STORY_TEMPLATES[type] || ['Something happens...'];
  const template = random.pick(templates);
  
  let text = template;
  let tag = type.toUpperCase().replace('_', ' ');
  
  // Replace placeholders
  if (context.archetype) {
    text = text.replace(/{archetype}/g, context.archetype);
    tag = tag.replace('{archetype}', context.archetype);
  }
  
  if (context.nutrient) {
    text = text.replace(/{nutrient}/g, context.nutrient);
  }
  
  if (context.archetype1) {
    text = text.replace(/{archetype1}/g, context.archetype1);
  }
  
  if (context.archetype2) {
    text = text.replace(/{archetype2}/g, context.archetype2);
  }
  
  if (context.count !== undefined) {
    text = text.replace(/{count}/g, context.count.toString());
  }
  
  return { tag, text };
}

/**
 * Generate a haiku-like message for special events
 */
export function generateHaiku(
  type: StoryEventType,
  context: {
    archetype?: GodArchetype;
    archetype1?: GodArchetype;
    archetype2?: GodArchetype;
    nutrient?: NutrientId | string;
    count?: number;
  } = {}
): string {
  const haikuTemplates = {
    seed_fed: [
      "Life flows through {nutrient}",
      "The seed drinks cosmic essence",
      "Growth begins anew",
    ],
    seed_death: [
      "Silence in the void",
      "The seed returns to darkness",
      "Life fades away",
    ],
    seed_ascension: [
      "Transcendence achieved",
      "Mortal form becomes divine",
      "A god is born",
    ],
    god_birth: [
      "The {archetype} awakens",
      "Divine power manifests",
      "The garden trembles",
    ],
    god_death: [
      "The {archetype} falls",
      "Divine light fades to darkness",
      "The void claims all",
    ],
    god_war: [
      "Divine forces clash",
      "The {archetype1} battles {archetype2}",
      "Cosmic war rages",
    ],
    toxic_shock: [
      "Poison courses through",
      "Life and death cannot coexist",
      "The seed recoils",
    ],
    pantheon_milestone: [
      "The pantheon grows",
      "Divine harmony resonates",
      "The cosmos sings",
    ],
    game_end: [
      "The cycle completes",
      "All returns to the beginning",
      "The garden sleeps",
    ],
  };
  
  const templates = haikuTemplates[type] || ["Something happens in the garden"];
  const template = random.pick(templates);
  
  let haiku = template;
  
  // Replace placeholders
  if (context.archetype) {
    haiku = haiku.replace(/{archetype}/g, context.archetype);
  }
  
  if (context.nutrient) {
    haiku = haiku.replace(/{nutrient}/g, context.nutrient);
  }
  
  if (context.archetype1) {
    haiku = haiku.replace(/{archetype1}/g, context.archetype1);
  }
  
  if (context.archetype2) {
    haiku = haiku.replace(/{archetype2}/g, context.archetype2);
  }
  
  if (context.count !== undefined) {
    haiku = haiku.replace(/{count}/g, context.count.toString());
  }
  
  return haiku;
}

/**
 * Generate a story tag based on current game state
 */
export function generateStoryTag(
  seedCount: number,
  godCount: number,
  dominantArchetype?: GodArchetype
): string {
  const tags = [
    "The cosmic garden awakens...",
    "Life stirs in the void...",
    "Seeds dream of divinity...",
    "The garden pulses with energy...",
    "Cosmic forces converge...",
    "The void watches and waits...",
    "Divine energy flows...",
    "The garden seeks balance...",
    "Life and death dance together...",
    "The cosmos holds its breath...",
  ];
  
  if (godCount > 0) {
    const godTags = [
      "The pantheon grows...",
      "Divine power manifests...",
      "The gods watch over the garden...",
      "Divine harmony resonates...",
      "The pantheon seeks balance...",
      "Gods and mortals coexist...",
      "The divine order emerges...",
    ];
    
    if (dominantArchetype) {
      const archetypeTags = {
        seraph: "The light of the seraphim shines...",
        leviathan: "The depths of the leviathan stir...",
        oracle: "The oracle's vision unfolds...",
        engine: "The engine of creation hums...",
        umbra: "The shadow of the umbra grows...",
        wyrd: "The wyrd weaves its patterns...",
        haruspex: "The haruspex reads the signs...",
      };
      
      return archetypeTags[dominantArchetype] || random.pick(godTags);
    }
    
    return random.pick(godTags);
  }
  
  if (seedCount > 0) {
    const seedTags = [
      "The seeds hunger for growth...",
      "Life begins to stir...",
      "The garden dreams of ascension...",
      "Seeds reach for the stars...",
      "The void nurtures new life...",
    ];
    
    return random.pick(seedTags);
  }
  
  return random.pick(tags);
}

/**
 * Generate a log entry for a specific event
 */
export function emitStoryEvent(
  type: StoryEventType,
  context: {
    archetype?: GodArchetype;
    archetype1?: GodArchetype;
    archetype2?: GodArchetype;
    nutrient?: NutrientId | string;
    count?: number;
  } = {}
): { tag: string; text: string } {
  // Sometimes use haiku for special events
  const useHaiku = random.chance(0.3) && [
    'seed_ascension',
    'god_birth',
    'god_death',
    'god_war',
    'game_end'
  ].includes(type);
  
  if (useHaiku) {
    const haiku = generateHaiku(type, context);
    return {
      tag: type.toUpperCase().replace('_', ' '),
      text: haiku,
    };
  }
  
  return generateStoryEvent(type, context);
}

/**
 * Generate a random ambient message
 */
export function generateAmbientMessage(): string {
  const messages = [
    "The cosmic winds whisper secrets...",
    "Stardust falls like gentle rain...",
    "The void pulses with ancient energy...",
    "Time flows differently here...",
    "The garden remembers all...",
    "Cosmic forces dance in harmony...",
    "The stars watch over the garden...",
    "Life finds a way in the darkness...",
    "The garden dreams of infinity...",
    "Divine energy courses through all...",
  ];
  
  return random.pick(messages);
}

/**
 * Generate a status message based on game state
 */
export function generateStatusMessage(
  seedCount: number,
  godCount: number,
  nutrientCount: number
): string {
  if (godCount >= 11) {
    return "The pantheon is complete! All gods live in harmony.";
  }
  
  if (godCount >= 7) {
    return "The pantheon grows stronger. Divine power resonates through the garden.";
  }
  
  if (godCount >= 3) {
    return "The first gods awaken. The garden trembles with divine energy.";
  }
  
  if (godCount > 0) {
    return "A new god emerges. The cosmic balance shifts.";
  }
  
  if (seedCount > 0) {
    return "The seeds hunger for growth. Feed them to unlock their potential.";
  }
  
  if (nutrientCount > 0) {
    return "Nutrients drift through the void. Guide them to the seeds.";
  }
  
  return "The cosmic garden awaits. Plant seeds and nurture them to divinity.";
}

/**
 * Generate a warning message
 */
export function generateWarningMessage(type: 'starvation' | 'toxicity' | 'war'): string {
  const warnings = {
    starvation: [
      "The seeds grow weak...",
      "Hunger gnaws at the garden...",
      "Life fades without nourishment...",
    ],
    toxicity: [
      "Toxic energies collide!",
      "The seeds recoil from poison...",
      "Chaos and order cannot coexist...",
    ],
    war: [
      "Divine war erupts!",
      "The gods clash in the garden...",
      "Cosmic forces collide...",
    ],
  };
  
  return random.pick(warnings[type]);
}
