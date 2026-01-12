import { create } from 'zustand';

interface ModalStore {
    isOpen: boolean;
    data: any;
    open: (data?: any) => void;
    close: () => void;
}

export const useModal = create<ModalStore>((set) => ({
    isOpen: false,
    data: null,
    open: (data) => set({ isOpen: true, data }),
    close: () => set({ isOpen: false, data: null }),
}));