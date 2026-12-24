// Lightweight registry so mobile back button always stops any currently playing
// audio (Quran tilawat, word audio, Dua reciter, Qari preview, or Azan) BEFORE
// popping the current page.

type AudioStopHook = () => boolean; // returns true if audio was playing and stopped

const hooks = new Set<AudioStopHook>();

export function registerAudioStopHook(hook: AudioStopHook): () => void {
  hooks.add(hook);
  return () => {
    hooks.delete(hook);
  };
}

/**
 * Stops the first active audio source found across the app.
 * Returns true if any audio was playing and has just been stopped.
 */
export function stopAnyActiveAudio(): boolean {
  for (const hook of Array.from(hooks)) {
    if (hook()) {
      return true;
    }
  }
  return false;
}
