import { create } from 'zustand';

export type GameState = 'LOBBY' | 'STARTING' | 'PLAYING' | 'ENDING';
export type LevelType = 'RACE' | 'SURVIVAL' | 'SCORE';

interface PlayerData {
  id: string;
  name: string;
  isAI: boolean;
  score: number;
  rank: number;
  isEliminated: boolean;
  finishedTime?: number;
}

interface GameStore {
  gameState: GameState;
  currentLevel: LevelType;
  players: PlayerData[];
  timeLeft: number;
  winnerId: string | null;
  
  setGameState: (state: GameState) => void;
  setCurrentLevel: (level: LevelType) => void;
  updatePlayerScore: (id: string, score: number) => void;
  eliminatePlayer: (id: string) => void;
  finishPlayer: (id: string, time: number) => void;
  resetGame: () => void;
  tick: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  gameState: 'LOBBY',
  currentLevel: 'RACE',
  players: [],
  timeLeft: 0,
  winnerId: null,

  setGameState: (state) => set({ gameState: state }),
  setCurrentLevel: (level) => set({ currentLevel: level }),
  
  updatePlayerScore: (id, score) => set((state) => ({
    players: state.players.map(p => p.id === id ? { ...p, score: p.score + score } : p)
  })),

  eliminatePlayer: (id) => set((state) => ({
    players: state.players.map(p => p.id === id ? { ...p, isEliminated: true } : p)
  })),

  finishPlayer: (id, time) => set((state) => ({
    players: state.players.map(p => p.id === id ? { ...p, finishedTime: time } : p)
  })),

  resetGame: () => set({
    gameState: 'LOBBY',
    players: Array.from({ length: 16 }).map((_, i) => ({
      id: i === 0 ? 'player' : `ai-${i}`,
      name: i === 0 ? '我' : `蛋仔 ${i}`,
      isAI: i !== 0,
      score: 0,
      rank: 0,
      isEliminated: false,
    })),
    timeLeft: 180,
    winnerId: null,
  }),

  tick: () => set((state) => ({ timeLeft: Math.max(0, state.timeLeft - 1) })),
}));
