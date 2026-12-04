import { useEffect, useRef, useState } from 'react';
import { BattleAudio } from '../game/rendering/battle-audio.ts';

const preference = 'pvr-field-sound';

export function useBattleAudio() {
  const audio = useRef<BattleAudio | null>(null);
  const [sound, setSound] = useState(() => {
    try { return localStorage.getItem(preference) === 'on'; } catch { return false; }
  });

  function unlock() {
    audio.current ??= new BattleAudio();
    audio.current.unlock();
  }

  function toggleSound() {
    const enabled = !sound;
    if (enabled) unlock();
    else audio.current?.setAudible(false);
    setSound(enabled);
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch { /* Session fallback */ }
  }

  useEffect(() => () => audio.current?.close(), []);

  return { audio, sound, soundAvailable: typeof window.AudioContext === 'function', toggleSound, unlock };
}
