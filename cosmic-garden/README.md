# Cosmic Garden 🌱

A retro-futurist CRT vector terminal game where you cultivate seeds into powerful gods through careful nurturing and strategic choices.

## 🎮 Game Overview

Cosmic Garden is an innovative game that combines elements of:
- **Cultivation**: Nurture seeds through various growth stages
- **Strategy**: Make critical decisions that affect your garden's evolution
- **Mysticism**: Discover ancient secrets and divine powers
- **Progression**: Watch your seeds transform into magnificent gods

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:5173 in your browser
```

## 🎯 Gameplay

### Core Loop
1. **Plant Seeds**: 7 seeds are placed on a fixed grid
2. **Feed Nutrients**: Drag drifting nutrients to seeds to feed them
3. **Ascension**: Seeds with 11+ nutrients ascend into gods
4. **God Management**: Gods hunger and may war with incompatible gods
5. **Victory**: Achieve 11 compatible gods for victory

### Controls
- **Drag & Drop**: Click and drag nutrients to seeds/gods
- **HUD Controls**: Use the left panel for game settings
- **Audio**: Toggle audio and adjust volume in the HUD

### Game Mechanics
- **Nutrients**: 7 base types + 7 god-only types (unlocked after ascension)
- **Toxicity**: Certain nutrient combinations are toxic
- **Starvation**: Seeds die if not fed within 30-60 seconds
- **God Wars**: Incompatible gods will fight when adjacent
- **Compatibility**: Some god types work well together, others don't

## 🛠️ Development

### Tech Stack
- **React 18** + **TypeScript** + **Vite**
- **Zustand** for state management
- **SVG** for all visuals (no HTML5 Canvas)
- **WebAudio API** for procedural audio
- **Tailwind CSS** for styling
- **Vitest** for testing

### Project Structure
```
src/
├── app/                    # Core game logic
│   ├── audio/             # WebAudio engine
│   ├── logic/             # Game rules and simulation
│   ├── store.ts           # Zustand state store
│   ├── types.ts           # TypeScript types
│   └── constants.ts       # Game constants
├── components/            # React components
│   ├── svg/              # SVG glyph components
│   ├── Layout.tsx        # Main layout
│   ├── Garden.tsx        # Game canvas
│   ├── HUDPanel.tsx      # Left control panel
│   └── LogPanel.tsx      # Right log panel
└── test/                 # Unit tests
```

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run test         # Run tests in watch mode
npm run test:run     # Run tests once
npm run test:ui      # Run tests with UI
npm run lint         # Run ESLint
```

## 🎨 Visual Design

The game features a retro-futurist CRT aesthetic:
- **Neon Colors**: Purple, green, and white glitch effects
- **SVG-Only**: All visuals rendered as scalable vector graphics
- **CRT Effects**: Scanlines, glow effects, and chromatic aberration
- **Monospace Font**: JetBrains Mono for that terminal feel
- **Glitch Effects**: Subtle animated white lines and noise

## 🔊 Audio Design

Procedural audio system that responds to game state:
- **God Voices**: Each archetype has a unique audio signature
- **Dynamic Mixing**: Audio changes based on god ratios
- **Sound Effects**: Ascension, death, war, and feeding sounds
- **WebAudio API**: Real-time audio synthesis

## 🧪 Testing

The project includes comprehensive unit tests for core game logic:
- Game rules and mechanics
- State management
- Audio engine
- Persistence system

Run tests with:
```bash
npm test
```

## 📱 Browser Support

- Modern browsers with WebAudio API support
- SVG support required
- Pointer events for drag & drop
- LocalStorage for save games

## 🎯 Game Objectives

### Victory Conditions
- **Win**: 11 compatible gods simultaneously
- **Lose**: All seeds dead and no gods alive
- **Stalemate**: Wars reduce gods below stability

### Scoring
- Peak simultaneous gods
- Survival time modifier
- Penalty for deaths by toxicity

## 🔧 Configuration

The game supports hybrid mode for advanced players:
- Reveals partial formulas
- Adjusts spawn rates
- Shows debug information
- Modifies difficulty settings

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

*Begin your cosmic journey and discover what lies beyond the stars!* ✨