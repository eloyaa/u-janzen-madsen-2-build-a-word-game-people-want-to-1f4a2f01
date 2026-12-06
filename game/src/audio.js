// Blend Lab's sounds: a few short synthesized notes from the Web Audio API,
// no audio files. The lab stays quiet until the player first interacts, which
// is also when the browser allows audio to start.
export class Sounds {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      try {
        const Ctor = window.AudioContext ?? window.webkitAudioContext;
        this.context = new Ctor();
      } catch {
        this.context = null;
      }
    }
    if (this.context && this.context.state === 'suspended') this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  note(freq, when, length, type = 'sine', gain = 0.08) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(amp);
    amp.connect(this.context.destination);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  tap() {
    this.note(660, 0, 0.07, 'triangle', 0.05);
  }

  good() {
    this.note(523, 0, 0.09, 'sine', 0.08);
    this.note(784, 0.07, 0.12, 'sine', 0.08);
  }

  bad() {
    this.note(180, 0, 0.18, 'sawtooth', 0.05);
  }

  win() {
    this.note(523, 0, 0.1, 'sine', 0.09);
    this.note(659, 0.09, 0.1, 'sine', 0.09);
    this.note(784, 0.18, 0.16, 'sine', 0.09);
    this.note(1047, 0.3, 0.22, 'sine', 0.09);
  }

  lose() {
    this.note(392, 0, 0.14, 'triangle', 0.07);
    this.note(311, 0.13, 0.2, 'triangle', 0.07);
  }
}
