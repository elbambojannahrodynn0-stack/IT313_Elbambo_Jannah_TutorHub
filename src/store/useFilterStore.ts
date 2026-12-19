
import { create } from 'zustand';

import {
  persist,
  createJSONStorage,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Category } from '@/types/tutoring';

type FilterCategory = Category | 'All';

type FilterState = {
  searchText: string;
  category: FilterCategory;

  setSearchText: (text: string) => void;
  setCategory: (category: FilterCategory) => void;
  clearFilters: () => void;
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      searchText: '',
      category: 'All',

      setSearchText: (text) =>
        set({ searchText: text }),

      setCategory: (category) =>
        set({ category }),

      clearFilters: () =>
        set({
          searchText: '',
          category: 'All',
        }),
    }),
    {
      name: 'tutorhub:filter:v1',

      storage: createJSONStorage(() => AsyncStorage),

      partialize: (state) => ({
        searchText: state.searchText,
        category: state.category,
      }),
    },
  ),
);
