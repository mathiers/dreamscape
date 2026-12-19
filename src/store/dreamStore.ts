import { create } from 'zustand';
import type { Dream, DreamInput } from '../types/dream';
import * as repository from '../database/dreamRepository';

interface DreamStore {
  dreams: Dream[];
  loading: boolean;
  error: string | null;
  loadDreams: () => Promise<void>;
  addDream: (input: DreamInput) => Promise<string>;
  editDream: (id: string, input: DreamInput) => Promise<void>;
  removeDream: (id: string) => Promise<void>;
}

export const useDreamStore = create<DreamStore>((set, get) => ({
  dreams: [],
  loading: false,
  error: null,

  loadDreams: async () => {
    set({ loading: true, error: null });

    try {
      const dreams = await repository.getDreams();
      set({ dreams, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error
          ? error.message
          : 'Unable to load dreams'
      });
    }
  },

  addDream: async (input) => {
    const id = await repository.createDream(input);
    await get().loadDreams();
    return id;
  },

  editDream: async (id, input) => {
    await repository.updateDream(id, input);
    await get().loadDreams();
  },

  removeDream: async (id) => {
    await repository.deleteDream(id);
    await get().loadDreams();
  }
}));
