/** Shared Web Audio API context factory (handles Safari's webkitAudioContext fallback). */
export function createAudioContext(): AudioContext {
  if (typeof window === 'undefined') {
    throw new Error('AudioContext is not available outside the browser.');
  }
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) {
    throw new Error('Web Audio API is not supported in this environment.');
  }
  return new AC();
}
