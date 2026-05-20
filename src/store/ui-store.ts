import { create } from "zustand";

interface UIState {
  isAddSocioModalOpen: boolean;
  setAddSocioModalOpen: (open: boolean) => void;
  
  isAddEventoModalOpen: boolean;
  setAddEventoModalOpen: (open: boolean) => void;

  selectedMesaId: number | null;
  setSelectedMesaId: (id: number | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isAddSocioModalOpen: false,
  setAddSocioModalOpen: (open) => set({ isAddSocioModalOpen: open }),
  
  isAddEventoModalOpen: false,
  setAddEventoModalOpen: (open) => set({ isAddEventoModalOpen: open }),

  selectedMesaId: null,
  setSelectedMesaId: (id) => set({ selectedMesaId: id }),
}));
