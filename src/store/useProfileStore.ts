
import AsyncStorage from '@react-native-async-storage/async-storage';

import { create } from 'zustand';

import {
  createJSONStorage,
  persist,
} from 'zustand/middleware';

type ProfileStore = {
  photoUri: string | null;
  setPhotoUri: (uri: string | null) => void;
};

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set) => ({
      photoUri: null,

      setPhotoUri: (uri) => {
        set({ photoUri: uri });
      },
    }),
    {
      name: 'tutorhub:profile-photo:v1',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
