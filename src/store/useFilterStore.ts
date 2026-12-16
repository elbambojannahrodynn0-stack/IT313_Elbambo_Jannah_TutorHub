
import { create } from 'zustand';

import type { Category } from '@/types/tutoring';

type FilterCategory = Category | 'All';

type FilterState = {
  searchText: string;
  category: FilterCategory;

  setSearchText: (text: string) => void;
  setCategory: (category: FilterCategory) => void;
  clearFilters: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  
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
}));
