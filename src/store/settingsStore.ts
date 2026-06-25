import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsStore {
  haptic: boolean;
  sound: boolean;
  oneTapMode: boolean;
  simulationQuality: "cepat" | "normal" | "analisis";
  showNumericLabel: boolean;
  setHaptic: (v: boolean) => void;
  setSound: (v: boolean) => void;
  setOneTapMode: (v: boolean) => void;
  setSimulationQuality: (v: SettingsStore["simulationQuality"]) => void;
  setShowNumericLabel: (v: boolean) => void;
  resetAll: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      haptic: false,
      sound: false,
      oneTapMode: false,
      simulationQuality: "cepat",
      showNumericLabel: true,
      setHaptic: (v) => set({ haptic: v }),
      setSound: (v) => set({ sound: v }),
      setOneTapMode: (v) => set({ oneTapMode: v }),
      setSimulationQuality: (v) => set({ simulationQuality: v }),
      setShowNumericLabel: (v) => set({ showNumericLabel: v }),
      resetAll: () => set({
        haptic: false, sound: false, oneTapMode: false,
        simulationQuality: "cepat", showNumericLabel: true,
      }),
    }),
    { name: "gaple-settings" }
  )
);
