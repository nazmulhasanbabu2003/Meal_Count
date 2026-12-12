import { create } from 'zustand';
import type { MessMonth } from '@/types';

interface MonthState {
  activeMonth: MessMonth | null;
  setActiveMonth: (month: MessMonth | null) => void;
}

export const useMonthStore = create<MonthState>()((set) => ({
  activeMonth: null,
  setActiveMonth: (month) => set({ activeMonth: month }),
}));
