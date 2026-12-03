import type { BattleEvent } from '../core/types.ts';

type Cue = 'wave' | 'gate' | 'encounter' | 'evolved' | 'supply' | 'victory' | 'defeat';

const cues: Record<Cue, readonly number[]> = {
  wave: [440, 587, 659],
  gate: [294, 196],
  encounter: [740, 554, 831],
  evolved: [392, 494, 587, 784],
  supply: [523, 698],
  victory: [392, 523, 587, 698],
  defeat: [349, 262, 196],
};
const priority = ['gate', 'encounter', 'wave', 'evolved', 'supply'] as const;

export class BattleAudio {
  #context: AudioContext | undefined;
  #output: GainNode | undefined;
  #nextCue = 0;

  unlock() {
    if (!window.AudioContext) return;
    try {
      if (!this.#context) {
        const context = new AudioContext();
        const output = context.createGain();
        output.gain.value = 0;
        output.connect(context.destination);
        this.#context = context;
        this.#output = output;
      }
      if (this.#context.state !== 'running') void this.#context.resume().catch(() => undefined);
    } catch {
      // The visual signals remain available if the browser blocks audio.
    }
  }

  setAudible(audible: boolean) {
    if (this.#context && this.#output) {
      this.#output.gain.setTargetAtTime(audible ? 0.14 : 0, this.#context.currentTime, 0.01);
    }
  }

  play(events: readonly BattleEvent[]) {
    const context = this.#context;
    const output = this.#output;
    if (!context || !output || context.state !== 'running' || events.length === 0) return;
    const ended = events.find((event) => event.type === 'ended');
    const cue = ended ? ended.result.outcome : priority.find((type) => events.some((event) => event.type === type));
    if (!cue || (!ended && context.currentTime < this.#nextCue)) return;
    this.#nextCue = context.currentTime + 0.28;
    cues[cue].forEach((frequency, index) => {
      const note = context.createOscillator();
      const envelope = context.createGain();
      const time = context.currentTime + 0.016 + index * 0.095;
      note.type = cue === 'gate' ? 'triangle' : 'sine';
      note.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.001, time);
      envelope.gain.exponentialRampToValueAtTime(0.55, time + 0.024);
      envelope.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
      note.connect(envelope).connect(output);
      note.onended = () => { note.disconnect(); envelope.disconnect(); };
      note.start(time);
      note.stop(time + 0.15);
    });
  }

  close() {
    if (this.#context) void this.#context.close().catch(() => undefined);
    this.#context = undefined;
    this.#output = undefined;
  }
}
