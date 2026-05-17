import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAppStore = create(
  persist(
    (set, get) => ({
      onboardingComplete: false,
      gameType: 'holdem',
      skillLevel: 'beginner',
      playMode: null,
      handHistory: [],
      playerStats: {
        handsPlayed: 0,
        handsWon: 0,
        totalChipsWon: 0,
        vpip: 0,
        pfr: 0,
        aggressionFactor: 0,
        winRateByPosition: {},
      },
      settings: {
        soundEnabled: true,
        animationsEnabled: true,
        aiCoachEnabled: true,
        darkMode: true,
        openaiApiKey: '',
      },

      completeOnboarding: (gameType, skillLevel) => set({
        onboardingComplete: true,
        gameType,
        skillLevel,
      }),

      updateGameType: (gameType) => set({ gameType }),
      updateSkillLevel: (skillLevel) => set({ skillLevel }),
      setPlayMode: (playMode) => set({ playMode }),

      addHandToHistory: (hand) => set((state) => ({
        handHistory: [hand, ...state.handHistory].slice(0, 500),
        playerStats: {
          ...state.playerStats,
          handsPlayed: state.playerStats.handsPlayed + 1,
          handsWon: hand.won ? state.playerStats.handsWon + 1 : state.playerStats.handsWon,
          totalChipsWon: state.playerStats.totalChipsWon + (hand.chipsWon || 0),
        },
      })),

      updateHandInHistory: (handId, updates) => set((state) => ({
        handHistory: state.handHistory.map(h =>
          h.id === handId ? { ...h, ...updates } : h
        ),
      })),

      updateSetting: (key, value) => set((state) => ({
        settings: { ...state.settings, [key]: value },
      })),

      updateStats: (stats) => set((state) => ({
        playerStats: { ...state.playerStats, ...stats },
      })),

      resetStats: () => set({
        playerStats: {
          handsPlayed: 0,
          handsWon: 0,
          totalChipsWon: 0,
          vpip: 0,
          pfr: 0,
          aggressionFactor: 0,
          winRateByPosition: {},
        },
        handHistory: [],
      }),
    }),
    {
      name: 'poker-app-storage',
    }
  )
);
