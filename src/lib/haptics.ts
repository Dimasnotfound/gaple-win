const getHapticEnabled = () => {
  try {
    const raw = localStorage.getItem('gaple-settings');
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    // Zustand persist wraps state under 'state' key
    const state = parsed.state || parsed;
    return state.haptic === true;
  } catch {
    return false;
  }
};

export function triggerHaptic(ms: number = 10): void {
  if (!getHapticEnabled()) return;
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(ms);
  }
}
