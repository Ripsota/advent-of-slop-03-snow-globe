/**
 * Pure Web Audio API vintage mechanical music box playing a medley of
 * traditional Polish folk Christmas carols (kolędy).
 */

interface NoteStep {
  note: string | null; // e.g. 'C5', 'F#4', or null for rest
  beats: number;
  bass?: string; // optional warm lower accompaniment note
}

interface Carol {
  title: string;
  bpm: number;
  steps: NoteStep[];
}

const NOTE_OFFSETS: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};

function noteToFreq(note: string): number {
  const match = /^([A-G][#b]?)(\d)$/.exec(note);
  if (!match) return 440;
  const [, pitch, octStr] = match;
  const semitone = NOTE_OFFSETS[pitch ?? 'A'] ?? 9;
  const octave = Number(octStr);
  const midi = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const CAROLS: Carol[] = [
  {
    title: 'Przybieżeli do Betlejem',
    bpm: 116,
    steps: [
      // Przybieżeli do Betlejem pasterze
      { note: 'C5', beats: 0.5, bass: 'C4' },
      { note: 'C5', beats: 0.5 },
      { note: 'B4', beats: 0.5 },
      { note: 'C5', beats: 0.5 },
      { note: 'D5', beats: 1, bass: 'G3' },
      { note: 'E5', beats: 1 },
      { note: 'D5', beats: 0.5, bass: 'G3' },
      { note: 'E5', beats: 0.5 },
      { note: 'F5', beats: 0.5, bass: 'F3' },
      { note: 'C5', beats: 0.5 },
      { note: 'F5', beats: 0.5, bass: 'G3' },
      { note: 'E5', beats: 0.5 },
      { note: 'D5', beats: 1, bass: 'G3' },
      // Grając skocznie Dzieciąteczku na lirze
      { note: 'C5', beats: 0.5, bass: 'C4' },
      { note: 'C5', beats: 0.5 },
      { note: 'B4', beats: 0.5 },
      { note: 'C5', beats: 0.5 },
      { note: 'D5', beats: 1, bass: 'G3' },
      { note: 'E5', beats: 1 },
      { note: 'D5', beats: 0.5, bass: 'G3' },
      { note: 'E5', beats: 0.5 },
      { note: 'F5', beats: 0.5, bass: 'F3' },
      { note: 'C5', beats: 0.5 },
      { note: 'F5', beats: 0.5, bass: 'G3' },
      { note: 'E5', beats: 0.5 },
      { note: 'D5', beats: 1, bass: 'G3' },
      // Chwała na wysokości, chwała na wysokości
      { note: 'C6', beats: 1, bass: 'C4' },
      { note: 'G5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'A5', beats: 0.5, bass: 'F3' },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'E5', beats: 0.5 },
      { note: 'F5', beats: 0.5, bass: 'D4' },
      { note: 'F5', beats: 0.5 },
      { note: 'A5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5, bass: 'G3' },
      { note: 'E5', beats: 0.5 },
      { note: 'D5', beats: 1 },
      // A pokój na ziemi!
      { note: 'C6', beats: 1, bass: 'C4' },
      { note: 'G5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'A5', beats: 0.5, bass: 'F3' },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'E5', beats: 0.5 },
      { note: 'F5', beats: 0.5, bass: 'G3' },
      { note: 'F5', beats: 0.5 },
      { note: 'A5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5, bass: 'G3' },
      { note: 'E5', beats: 0.5 },
      { note: 'D5', beats: 0.5 },
      { note: 'C5', beats: 1.5, bass: 'C4' },
      { note: null, beats: 1 },
    ],
  },
  {
    title: 'Dzisiaj w Betlejem',
    bpm: 112,
    steps: [
      // Dzisiaj w Betlejem, dzisiaj w Betlejem wesoła nowina
      { note: 'C5', beats: 1, bass: 'C4' },
      { note: 'C5', beats: 0.5 },
      { note: 'G4', beats: 0.5 },
      { note: 'C5', beats: 1 },
      { note: 'D5', beats: 1, bass: 'G3' },
      { note: 'E5', beats: 1, bass: 'C4' },
      { note: 'E5', beats: 0.5 },
      { note: 'D5', beats: 0.5 },
      { note: 'E5', beats: 1 },
      { note: 'F5', beats: 1, bass: 'F3' },
      { note: 'G5', beats: 0.5, bass: 'C4' },
      { note: 'A5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'G5', beats: 1, bass: 'G3' },
      { note: 'E5', beats: 1, bass: 'C4' },
      // Że Panna czysta, że Panna czysta porodziła Syna
      { note: 'C5', beats: 1, bass: 'C4' },
      { note: 'C5', beats: 0.5 },
      { note: 'G4', beats: 0.5 },
      { note: 'C5', beats: 1 },
      { note: 'D5', beats: 1, bass: 'G3' },
      { note: 'E5', beats: 1, bass: 'C4' },
      { note: 'E5', beats: 0.5 },
      { note: 'D5', beats: 0.5 },
      { note: 'E5', beats: 1 },
      { note: 'F5', beats: 1, bass: 'F3' },
      { note: 'G5', beats: 0.5, bass: 'C4' },
      { note: 'A5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'G5', beats: 1, bass: 'G3' },
      { note: 'E5', beats: 1, bass: 'C4' },
      // Chrystus się rodzi, nas oswobodzi
      { note: 'G5', beats: 1, bass: 'G3' },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'E5', beats: 0.5, bass: 'C4' },
      { note: 'D5', beats: 0.5 },
      { note: 'E5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'G5', beats: 1, bass: 'G3' },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'E5', beats: 1, bass: 'C4' },
      { note: 'D5', beats: 0.5, bass: 'G3' },
      { note: 'C5', beats: 0.5 },
      // Cuda, cuda ogłaszają!
      { note: 'C5', beats: 1, bass: 'C4' },
      { note: 'G5', beats: 1, bass: 'G3' },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'E5', beats: 0.5, bass: 'G3' },
      { note: 'D5', beats: 0.5 },
      { note: 'G5', beats: 1 },
      { note: 'C5', beats: 2, bass: 'C4' },
      { note: null, beats: 1 },
    ],
  },
  {
    title: 'Lulajże, Jezuniu',
    bpm: 86,
    steps: [
      // Lulajże, Jezuniu, moja perełko
      { note: 'E5', beats: 1, bass: 'C4' },
      { note: 'E5', beats: 0.5 },
      { note: 'E5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'E5', beats: 0.5, bass: 'C4' },
      { note: 'F5', beats: 0.5 },
      { note: 'D5', beats: 1, bass: 'G3' },
      { note: 'D5', beats: 1 },
      { note: 'F5', beats: 1, bass: 'G3' },
      { note: 'A5', beats: 1 },
      { note: 'G5', beats: 1, bass: 'C4' },
      // Lulaj ulubione me pieścidełko
      { note: 'E5', beats: 1, bass: 'C4' },
      { note: 'E5', beats: 0.5 },
      { note: 'E5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'E5', beats: 0.5, bass: 'G3' },
      { note: 'F5', beats: 0.5 },
      { note: 'D5', beats: 1, bass: 'G3' },
      { note: 'G5', beats: 1 },
      { note: 'F5', beats: 1, bass: 'G3' },
      { note: 'F5', beats: 1 },
      { note: 'E5', beats: 1.5, bass: 'C4' },
      // Zamknijże, Jezuniu, urocze oczy
      { note: 'G5', beats: 1, bass: 'C4' },
      { note: 'G5', beats: 0.5 },
      { note: 'C6', beats: 0.5 },
      { note: 'B5', beats: 0.5 },
      { note: 'A5', beats: 0.5 },
      { note: 'A5', beats: 1, bass: 'F3' },
      { note: 'G5', beats: 2, bass: 'C4' },
      { note: 'F5', beats: 1, bass: 'G3' },
      { note: 'F5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'A5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'E5', beats: 3, bass: 'C4' },
      // Uspokójże płacz ten, co serce mąci
      { note: 'E5', beats: 1, bass: 'C4' },
      { note: 'E5', beats: 0.5 },
      { note: 'E5', beats: 0.5 },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 0.5 },
      { note: 'E5', beats: 0.5, bass: 'G3' },
      { note: 'F5', beats: 0.5 },
      { note: 'D5', beats: 1.5, bass: 'G3' },
      { note: 'G5', beats: 0.5 },
      { note: 'F5', beats: 1, bass: 'G3' },
      { note: 'F5', beats: 1 },
      { note: 'E5', beats: 2, bass: 'C4' },
      { note: null, beats: 1 },
    ],
  },
  {
    title: 'Wśród nocnej ciszy',
    bpm: 94,
    steps: [
      // Wśród nocnej ciszy głos się rozchodzi
      { note: 'G4', beats: 1, bass: 'G3' },
      { note: 'A4', beats: 0.5 },
      { note: 'F#4', beats: 0.5 },
      { note: 'G4', beats: 1 },
      { note: 'D4', beats: 1, bass: 'D3' },
      { note: 'B4', beats: 1, bass: 'G3' },
      { note: 'B4', beats: 0.5 },
      { note: 'C5', beats: 0.5 },
      { note: 'A4', beats: 1, bass: 'D3' },
      { note: 'B4', beats: 1, bass: 'G3' },
      // Wstańcie pasterze, Bóg się wam rodzi
      { note: 'G4', beats: 1, bass: 'G3' },
      { note: 'D5', beats: 1, bass: 'D3' },
      { note: 'G4', beats: 1, bass: 'G3' },
      { note: 'D5', beats: 1, bass: 'D3' },
      { note: 'G4', beats: 0.5, bass: 'G3' },
      { note: 'A4', beats: 0.5 },
      { note: 'B4', beats: 0.5 },
      { note: 'C5', beats: 0.5 },
      { note: 'D5', beats: 2, bass: 'D3' },
      // Czym prędzej się wybierajcie
      { note: 'G4', beats: 0.5, bass: 'G3' },
      { note: 'B4', beats: 0.5 },
      { note: 'G4', beats: 0.5 },
      { note: 'B4', beats: 0.5 },
      { note: 'C5', beats: 1, bass: 'C4' },
      { note: 'A4', beats: 0.5, bass: 'D3' },
      { note: 'F#4', beats: 0.5 },
      { note: 'D4', beats: 1 },
      // Do Betlejem pośpieszajcie
      { note: 'G4', beats: 0.5, bass: 'G3' },
      { note: 'B4', beats: 0.5 },
      { note: 'G4', beats: 0.5 },
      { note: 'B4', beats: 0.5 },
      { note: 'C5', beats: 1, bass: 'C4' },
      { note: 'A4', beats: 0.5, bass: 'D3' },
      { note: 'F#4', beats: 0.5 },
      { note: 'D4', beats: 1 },
      // Przywitać Pana!
      { note: 'G4', beats: 1, bass: 'G3' },
      { note: 'G4', beats: 1 },
      { note: 'A4', beats: 1, bass: 'D3' },
      { note: 'A4', beats: 1 },
      { note: 'G4', beats: 2.5, bass: 'G3' },
      { note: null, beats: 1 },
    ],
  },
];

export class MusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private playing = false;
  private timerId: number | null = null;
  private carolIndex = 0;
  private stepIndex = 0;
  private nextNoteTime = 0;
  private startQueue: number[] = [];
  private lastStartCarol: number | null = null;
  private queuedStartCarol = 0;
  private trackListeners: Array<(title: string) => void> = [];

  constructor() {
    this.queuedStartCarol = this.pickNextStartCarol();
    this.carolIndex = this.queuedStartCarol;
  }

  private pickNextStartCarol(): number {
    if (this.startQueue.length === 0) {
      const indices = CAROLS.map((_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = indices[i]!;
        indices[i] = indices[j]!;
        indices[j] = tmp;
      }
      if (this.lastStartCarol !== null && indices[0] === this.lastStartCarol && indices.length > 1) {
        const first = indices[0]!;
        indices[0] = indices[indices.length - 1]!;
        indices[indices.length - 1] = first;
      }
      this.startQueue = indices;
    }
    const next = this.startQueue.shift() ?? 0;
    this.lastStartCarol = next;
    return next;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.ratio.value = 3;

      const master = this.ctx.createGain();
      master.gain.value = 0.48;

      // Subtle warm delay echo for antique parlor resonance
      const delay = this.ctx.createDelay(0.5);
      delay.delayTime.value = 0.24;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.22;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2200;

      master.connect(compressor);
      master.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayFilter.connect(compressor);
      compressor.connect(this.ctx.destination);

      this.masterGain = master;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTine(freq: number, when: number, duration: number, isBass = false): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const gain = ctx.createGain();
    const peak = isBass ? 0.14 : 0.26;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(peak, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + Math.max(duration * 1.15, isBass ? 1.1 : 0.85));

    // Fundamental music-box tine
    const osc1 = ctx.createOscillator();
    osc1.type = isBass ? 'triangle' : 'sine';
    osc1.frequency.setValueAtTime(freq, when);
    osc1.connect(gain);

    // Delicate crystalline chime overtone
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(isBass ? 0.02 : 0.08, when);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.28);
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, when);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);

    gain.connect(master);

    const stopAt = when + Math.max(duration * 1.25, 1.3);
    osc1.start(when);
    osc2.start(when);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  private scheduleAhead = (): void => {
    if (!this.playing || !this.ctx) return;

    const lookahead = 0.18;
    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      const carol = CAROLS[this.carolIndex]!;
      const step = carol.steps[this.stepIndex];

      if (!step) {
        this.carolIndex = (this.carolIndex + 1) % CAROLS.length;
        this.stepIndex = 0;
        const nextCarol = CAROLS[this.carolIndex]!;
        this.notifyTrack(nextCarol.title);
        continue;
      }

      const beatSec = 60 / carol.bpm;
      const dur = step.beats * beatSec;

      if (step.note) {
        this.playTine(noteToFreq(step.note), this.nextNoteTime, dur, false);
      }
      if (step.bass) {
        this.playTine(noteToFreq(step.bass), this.nextNoteTime, dur * 1.4, true);
      }

      this.nextNoteTime += dur;
      this.stepIndex += 1;
    }
  };

  private notifyTrack(title: string): void {
    for (const cb of this.trackListeners) cb(title);
  }

  public onTrackChange(cb: (title: string) => void): void {
    this.trackListeners.push(cb);
  }

  public getCurrentTrack(): string {
    return CAROLS[this.carolIndex]?.title ?? 'Przybieżeli do Betlejem';
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public toggle(): boolean {
    if (this.playing) {
      this.stop();
    } else {
      this.start();
    }
    return this.playing;
  }

  public start(): void {
    const ctx = this.ensureContext();
    this.carolIndex = this.queuedStartCarol;
    this.stepIndex = 0;
    this.playing = true;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.notifyTrack(this.getCurrentTrack());
    if (this.timerId !== null) window.clearInterval(this.timerId);
    this.timerId = window.setInterval(this.scheduleAhead, 45);
    this.scheduleAhead();
  }

  public stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.queuedStartCarol = this.pickNextStartCarol();
    this.carolIndex = this.queuedStartCarol;
    this.stepIndex = 0;
    this.notifyTrack(this.getCurrentTrack());
  }

  /**
   * Subtle crystalline glass-bell shimmer when the user shakes the globe
   * (only plays if Web Audio context has already been started by user gesture).
   */
  public playShakeChime(): void {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime;
    const shimmerNotes = ['G6', 'B6', 'D7', 'G7'];
    shimmerNotes.forEach((n, idx) => {
      this.playTine(noteToFreq(n), now + idx * 0.045, 0.35, false);
    });
  }
}
