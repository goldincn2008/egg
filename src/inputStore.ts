import { create } from 'zustand';

interface InputStore {
    moveVector: { x: number; y: number };
    cameraRotation: number; // Y-axis rotation in radians
    isJumping: boolean;
    isRolling: boolean;
    isUsingItem: boolean;
    
    setMoveVector: (v: { x: number; y: number }) => void;
    rotateCamera: (delta: number) => void;
    setJumping: (v: boolean) => void;
    setRolling: (v: boolean) => void;
    setUsingItem: (v: boolean) => void;
}

export const useInputStore = create<InputStore>((set) => ({
    moveVector: { x: 0, y: 0 },
    cameraRotation: 0,
    isJumping: false,
    isRolling: false,
    isUsingItem: false,
    
    setMoveVector: (v) => set({ moveVector: v }),
    rotateCamera: (delta) => set((state) => ({ cameraRotation: state.cameraRotation + delta })),
    setJumping: (v) => set({ isJumping: v }),
    setRolling: (v) => set({ isRolling: v }),
    setUsingItem: (v) => set({ isUsingItem: v }),
}));
