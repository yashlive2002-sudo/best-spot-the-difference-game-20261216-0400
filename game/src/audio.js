// Small synthesised sounds (Web Audio, no files): a bell that climbs with the streak on a find, a
// low thud on a miss, a soft sweep for the tools, a chord when a set is won and a falling tone at
// nightfall. The context starts on the first key or click, as browsers require.

let audio = null;

export function unlockAudio() {
  if (audio) return;
  try {
    audio = new AudioContext();
  } catch {
    audio = null;
  }
}

function tone(freq, start, length, type = 'sine', gain = 0.16, slide = 0) {
  if (!audio) return;
  const t = audio.currentTime + start;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + length);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319];

/** Plays the sound for a hunt event: find, miss, hint, flare, win or dark. */
export function playEvent(name, streak = 1) {
  if (!audio) return;
  if (name === 'find') {
    const f = SCALE[Math.min(SCALE.length - 1, streak - 1)];
    tone(f, 0, 0.5, 'triangle', 0.18);
    tone(f * 2, 0.06, 0.4, 'sine', 0.07);
  } else if (name === 'miss') {
    tone(140, 0, 0.25, 'sawtooth', 0.08, -60);
  } else if (name === 'hint') {
    tone(660, 0, 0.3, 'sine', 0.1, 330);
  } else if (name === 'flare') {
    tone(300, 0, 0.6, 'triangle', 0.12, 600);
  } else if (name === 'win') {
    [523, 659, 784, 1047].forEach((f, k) => tone(f, k * 0.09, 0.8, 'triangle', 0.12));
  } else if (name === 'dark') {
    tone(392, 0, 1.2, 'sine', 0.14, -250);
  }
}
