import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  colorTheme: string;
  setColorTheme: (theme: string) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      colorTheme: 'neutral',
      setColorTheme: (colorTheme) => set({ colorTheme }),
    }),
    {
      name: 'theme-color-storage',
    }
  )
);
