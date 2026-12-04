import assert from 'node:assert/strict';
import { test, vi } from 'vitest';
import { BattleAudio } from '../../src/game/rendering/battle-audio.ts';

test('battle audio schedules the right notes, limits simultaneous cues and silences the output', () => {
  const notes = [];
  const volumes = [];
  let context;
  const param = () => ({ value: 0, setTargetAtTime(value) { volumes.push(value); },
    setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const gain = () => ({ gain: param(), connect: (node) => node, disconnect() {} });
  class OutputContext {
    currentTime = 0;
    state = 'running';
    destination = {};
    constructor() { context = this; }
    createGain = gain;
    close() { return Promise.resolve(); }
    createOscillator() {
      return {
        frequency: param(), connect: (node) => node, disconnect() {},
        start() { notes.push(this.frequency.value); }, stop() {},
      };
    }
  }
  vi.stubGlobal('window', { AudioContext: OutputContext });
  vi.stubGlobal('AudioContext', OutputContext);
  const audio = new BattleAudio();
  try {
    audio.play([{ type: 'wave' }]);
    assert.deepEqual(notes, []);
    audio.unlock();
    audio.setAudible(true);
    audio.play([{ type: 'wave' }]);
    audio.play([{ type: 'gate' }]);
    assert.deepEqual(notes, [440, 587, 659]);
    context.currentTime += 1;
    audio.play([{ type: 'wave' }, { type: 'gate' }]);
    assert.deepEqual(notes.slice(3), [294, 196]);
    audio.setAudible(false);
    assert.deepEqual(volumes, [0.14, 0]);
  } finally {
    audio.close();
    vi.unstubAllGlobals();
  }
});
