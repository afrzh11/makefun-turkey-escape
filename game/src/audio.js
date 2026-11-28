// All sound is synthesized with WebAudio: no audio files, no network.
// A small music loop (plucked bass + whistle lead) plus one-shot effects.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.musicOn = true;
    this.musicTimer = null;
    this.muted = false;
  }

  /** Call from a user gesture: browsers only let audio start after one. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    if (this.musicOn) this.startMusic();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol, when = 0, lowpass = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  jump() { this.tone(340, 0.16, 'sine', 0.25, 0, 620); }
  flap() { this.tone(520, 0.12, 'triangle', 0.2, 0, 780); this.noise(0.08, 0.08, 0, 2400); }
  corn() { this.tone(880, 0.09, 'sine', 0.22); this.tone(1318, 0.12, 'sine', 0.18, 0.07); }
  feather() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.16, i * 0.06));
  }
  hit() { this.noise(0.22, 0.4, 0, 700); this.tone(140, 0.25, 'sawtooth', 0.25, 0, 60); }
  shout() { this.tone(180, 0.3, 'square', 0.14, 0, 90); this.tone(140, 0.3, 'square', 0.12, 0.12, 70); }
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.2, i * 0.11));
    this.tone(262, 0.6, 'sine', 0.14, 0.55);
  }
  lose() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.2, i * 0.16)); }
  click() { this.tone(660, 0.06, 'sine', 0.15); }

  /** A lazy autumn loop: plucked bass roots, a whistled lead, a soft hat tick. */
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const roots = [196, 164, 147, 196, 220, 196, 164, 147];
    const lead = [392, 0, 440, 0, 494, 0, 440, 392, 0, 330, 0, 392, 0, 0, 0, 0];
    let bar = 0;
    const beat = 0.42;
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const root = roots[bar % roots.length];
      this.tone(root, beat * 0.9, 'triangle', 0.1);
      this.tone(root / 2, beat * 0.9, 'sine', 0.08);
      const note = lead[bar % lead.length];
      if (note) this.tone(note, beat * 0.8, 'sine', 0.07);
      if (bar % 2 === 0) this.noise(0.03, 0.03, 0, 6000);
      bar += 1;
    }, beat * 1000);
  }
}
