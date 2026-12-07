import type { TimeOfDay } from './types';

type VoiceKind =
  | 'marimba'
  | 'musicbox'
  | 'pizzicato'
  | 'rhodes'
  | 'kalimba'
  | 'chime'
  | 'nylon'
  | 'bass'
  | 'pad';

interface StepNote {
  note: number; // MIDI note
  dur: number; // duration in steps
  vel?: number; // 0..1
}

interface ThemeTrack {
  bpm: number;
  stepsPerBeat: number; // 2 = eighth notes
  totalSteps: number;
  swing: number; // 0..0.35 fraction of a step on odd steps
  melodyVoice: VoiceKind;
  chordVoice: VoiceKind;
  arpVoice?: VoiceKind;
  melodyGain: number;
  chordGain: number;
  arpGain?: number;
  bassGain: number;
  percGain: number;
  delayWet: number;
  melody: Array<StepNote | null>;
  chords: Array<{ notes: number[]; dur: number; vel?: number } | null>;
  arp?: Array<StepNote | null>;
  bass: Array<StepNote | null>;
  perc: Array<'shaker' | 'brush' | null>;
}

const NOTE_SEMITONES: Record<string, number> = {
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

function m(name: string): number {
  const match = /^([A-G][#b]?)(-?\d)$/.exec(name);
  if (!match) return 60;
  const semi = NOTE_SEMITONES[match[1]] ?? 0;
  const octave = parseInt(match[2], 10);
  return (octave + 1) * 12 + semi;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function createEmpty<T>(len: number): Array<T | null> {
  return Array.from({ length: len }, () => null);
}

function placeNotes(
  arr: Array<StepNote | null>,
  entries: Array<[number, string, number, number?]>
): void {
  for (const [step, noteName, dur, vel] of entries) {
    if (step >= 0 && step < arr.length) {
      arr[step] = { note: m(noteName), dur, vel };
    }
  }
}

function placeChords(
  arr: Array<{ notes: number[]; dur: number; vel?: number } | null>,
  entries: Array<[number, string[], number, number?]>
): void {
  for (const [step, names, dur, vel] of entries) {
    if (step >= 0 && step < arr.length) {
      arr[step] = { notes: names.map(m), dur, vel };
    }
  }
}

function buildMorningTheme(): ThemeTrack {
  // Stage 1: Breezy, sunny acoustic/marimba waltz in G major (3/4, 8 bars = 48 eighth-note steps)
  const total = 48;
  const melody = createEmpty<StepNote>(total);
  const chords = createEmpty<{ notes: number[]; dur: number; vel?: number }>(total);
  const arp = createEmpty<StepNote>(total);
  const bass = createEmpty<StepNote>(total);
  const perc = createEmpty<'shaker' | 'brush'>(total);

  placeNotes(melody, [
    // Bar 1 (G)
    [0, 'B4', 2, 0.85],
    [2, 'D5', 2, 0.9],
    [4, 'G5', 2, 0.95],
    // Bar 2 (D/F#)
    [6, 'F#5', 3, 0.9],
    [9, 'E5', 1, 0.78],
    [10, 'D5', 2, 0.82],
    // Bar 3 (Em7)
    [12, 'E5', 2, 0.88],
    [14, 'G5', 2, 0.92],
    [16, 'B5', 2, 0.85],
    // Bar 4 (Bm7)
    [18, 'A5', 2, 0.86],
    [20, 'F#5', 4, 0.8],
    // Bar 5 (C)
    [24, 'E5', 2, 0.88],
    [26, 'G5', 2, 0.92],
    [28, 'E5', 2, 0.84],
    // Bar 6 (G/B)
    [30, 'D5', 3, 0.88],
    [33, 'B4', 1, 0.75],
    [34, 'D5', 2, 0.82],
    // Bar 7 (Am7)
    [36, 'C5', 2, 0.84],
    [38, 'E5', 2, 0.88],
    [40, 'G5', 2, 0.86],
    // Bar 8 (D7)
    [42, 'F#5', 2, 0.86],
    [44, 'D5', 4, 0.78],
  ]);

  const waltzBars: Array<[number, string, string[]]> = [
    [0, 'G2', ['B3', 'D4', 'G4']],
    [6, 'F#2', ['A3', 'D4', 'F#4']],
    [12, 'E2', ['G3', 'B3', 'D4']],
    [18, 'B2', ['D4', 'F#4', 'A4']],
    [24, 'C3', ['E3', 'G3', 'C4']],
    [30, 'B2', ['D3', 'G3', 'B3']],
    [36, 'A2', ['C4', 'E4', 'G4']],
    [42, 'D3', ['C4', 'F#4', 'A4']],
  ];

  for (const [barStart, bassNote, triad] of waltzBars) {
    bass[barStart] = { note: m(bassNote), dur: 4, vel: 0.85 };
    chords[barStart + 2] = { notes: triad.map(m), dur: 1.8, vel: 0.65 };
    chords[barStart + 4] = { notes: triad.map(m), dur: 1.8, vel: 0.55 };
    arp[barStart + 1] = { note: m(triad[0]), dur: 1.5, vel: 0.48 };
    arp[barStart + 3] = { note: m(triad[1]), dur: 1.5, vel: 0.45 };
    arp[barStart + 5] = { note: m(triad[2]), dur: 1.5, vel: 0.42 };
    perc[barStart + 2] = 'shaker';
    perc[barStart + 4] = 'shaker';
  }

  return {
    bpm: 114,
    stepsPerBeat: 2,
    totalSteps: total,
    swing: 0,
    melodyVoice: 'marimba',
    chordVoice: 'nylon',
    arpVoice: 'kalimba',
    melodyGain: 0.48,
    chordGain: 0.22,
    arpGain: 0.16,
    bassGain: 0.34,
    percGain: 0.14,
    delayWet: 0.14,
    melody,
    chords,
    arp,
    bass,
    perc,
  };
}

function buildSunsetTheme(): ThemeTrack {
  // Stages 2 & 6: Warm, nostalgic lo-fi/music-box rooftop groove in F major / D minor (4/4, 8 bars = 64 steps)
  const total = 64;
  const melody = createEmpty<StepNote>(total);
  const chords = createEmpty<{ notes: number[]; dur: number; vel?: number }>(total);
  const bass = createEmpty<StepNote>(total);
  const perc = createEmpty<'shaker' | 'brush'>(total);

  placeNotes(melody, [
    // Bar 1 (Fmaj7)
    [0, 'A5', 3, 0.82],
    [3, 'G5', 1, 0.72],
    [4, 'F5', 2, 0.78],
    [6, 'C5', 2, 0.7],
    // Bar 2 (Dm9)
    [8, 'E5', 3, 0.84],
    [11, 'D5', 1, 0.72],
    [12, 'A4', 4, 0.74],
    // Bar 3 (Bbmaj7)
    [16, 'D5', 2, 0.8],
    [18, 'F5', 2, 0.85],
    [20, 'A5', 2, 0.86],
    [22, 'G5', 2, 0.78],
    // Bar 4 (C9)
    [24, 'G5', 3, 0.8],
    [27, 'E5', 1, 0.7],
    [28, 'D5', 4, 0.72],
    // Bar 5 (Am7)
    [32, 'C5', 2, 0.78],
    [34, 'E5', 2, 0.84],
    [36, 'G5', 3, 0.86],
    [39, 'F5', 1, 0.72],
    // Bar 6 (Dm7)
    [40, 'E5', 2, 0.8],
    [42, 'D5', 2, 0.78],
    [44, 'C5', 2, 0.75],
    [46, 'A4', 2, 0.72],
    // Bar 7 (Gm7)
    [48, 'Bb4', 2, 0.78],
    [50, 'D5', 2, 0.84],
    [52, 'F5', 2, 0.85],
    [54, 'G5', 2, 0.8],
    // Bar 8 (C7sus4 -> C7)
    [56, 'F5', 3, 0.82],
    [59, 'E5', 1, 0.74],
    [60, 'C5', 4, 0.72],
  ]);

  placeChords(chords, [
    [0, ['F3', 'A3', 'C4', 'E4'], 7, 0.75],
    [8, ['D3', 'F3', 'A3', 'E4'], 7, 0.75],
    [16, ['Bb2', 'D3', 'F3', 'A3'], 7, 0.72],
    [24, ['C3', 'E3', 'Bb3', 'D4'], 7, 0.72],
    [32, ['A2', 'C3', 'E3', 'G3'], 7, 0.72],
    [40, ['D3', 'F3', 'A3', 'C4'], 7, 0.74],
    [48, ['G2', 'Bb2', 'D3', 'F3'], 7, 0.72],
    [56, ['C3', 'F3', 'G3', 'Bb3'], 4, 0.7],
    [60, ['C3', 'E3', 'G3', 'Bb3'], 3.8, 0.68],
  ]);

  placeNotes(bass, [
    [0, 'F2', 5, 0.8],
    [6, 'C3', 2, 0.65],
    [8, 'D2', 5, 0.8],
    [14, 'A2', 2, 0.65],
    [16, 'Bb2', 5, 0.78],
    [22, 'F2', 2, 0.65],
    [24, 'C2', 5, 0.78],
    [30, 'G2', 2, 0.65],
    [32, 'A2', 5, 0.78],
    [38, 'E2', 2, 0.65],
    [40, 'D2', 5, 0.8],
    [46, 'A2', 2, 0.65],
    [48, 'G2', 5, 0.78],
    [54, 'D2', 2, 0.65],
    [56, 'C2', 6, 0.8],
  ]);

  for (let s = 0; s < total; s += 8) {
    perc[s + 2] = 'brush';
    perc[s + 6] = 'brush';
    perc[s + 7] = 'shaker';
  }

  return {
    bpm: 86,
    stepsPerBeat: 2,
    totalSteps: total,
    swing: 0.1,
    melodyVoice: 'musicbox',
    chordVoice: 'rhodes',
    melodyGain: 0.42,
    chordGain: 0.28,
    bassGain: 0.34,
    percGain: 0.16,
    delayWet: 0.22,
    melody,
    chords,
    bass,
    perc,
  };
}

function buildTwilightTheme(): ThemeTrack {
  // Stage 3: Playful sneaky pizzicato / jazzy cat-prowl in A minor (swung 4/4, 8 bars = 64 steps)
  const total = 64;
  const melody = createEmpty<StepNote>(total);
  const chords = createEmpty<{ notes: number[]; dur: number; vel?: number }>(total);
  const bass = createEmpty<StepNote>(total);
  const perc = createEmpty<'shaker' | 'brush'>(total);

  placeNotes(melody, [
    // Bar 1-2 (Am7 sneaky climb)
    [0, 'E5', 1.2, 0.85],
    [2, 'D#5', 1, 0.78],
    [3, 'E5', 1.2, 0.88],
    [5, 'G5', 1.2, 0.86],
    [7, 'E5', 1, 0.8],
    [8, 'C5', 1.5, 0.84],
    [10, 'A4', 2, 0.8],
    // Bar 3-4 (Dm7 -> Am7)
    [16, 'F5', 1.2, 0.86],
    [18, 'E5', 1, 0.8],
    [19, 'F5', 1.2, 0.88],
    [21, 'A5', 1.2, 0.85],
    [23, 'F5', 1, 0.8],
    [24, 'E5', 2, 0.86],
    [28, 'C5', 1.2, 0.76],
    [30, 'B4', 1.2, 0.76],
    // Bar 5-6 (F7 -> E7 cheeky jazz turn)
    [32, 'A4', 1.2, 0.82],
    [34, 'C5', 1.2, 0.84],
    [36, 'D#5', 1.2, 0.88],
    [38, 'E5', 1.5, 0.86],
    [40, 'G#4', 1.2, 0.82],
    [42, 'B4', 1.2, 0.84],
    [44, 'D5', 1.2, 0.86],
    [46, 'E5', 1.5, 0.85],
    // Bar 7-8 (Am7 -> E7 turnaround)
    [48, 'A5', 1.2, 0.88],
    [50, 'G5', 1, 0.82],
    [51, 'E5', 1.2, 0.84],
    [53, 'C5', 1.2, 0.8],
    [56, 'B4', 1.2, 0.82],
    [58, 'D#5', 1, 0.84],
    [60, 'E5', 2, 0.82],
  ]);

  // Soft jazzy marimba chord stabs on off-beats
  placeChords(chords, [
    [2, ['C4', 'E4', 'G4'], 1.2, 0.6],
    [6, ['C4', 'E4', 'G4'], 1.2, 0.52],
    [10, ['C4', 'E4', 'G4'], 1.2, 0.58],
    [14, ['C4', 'E4', 'G4'], 1.2, 0.52],
    [18, ['D4', 'F4', 'A4'], 1.2, 0.6],
    [22, ['D4', 'F4', 'A4'], 1.2, 0.52],
    [26, ['C4', 'E4', 'G4'], 1.2, 0.58],
    [30, ['C4', 'E4', 'G4'], 1.2, 0.52],
    [34, ['A3', 'C4', 'Eb4'], 1.2, 0.62],
    [38, ['A3', 'C4', 'Eb4'], 1.2, 0.54],
    [42, ['G#3', 'B3', 'D4'], 1.2, 0.62],
    [46, ['G#3', 'B3', 'D4'], 1.2, 0.54],
    [50, ['C4', 'E4', 'G4'], 1.2, 0.6],
    [54, ['C4', 'E4', 'G4'], 1.2, 0.52],
    [58, ['G#3', 'B3', 'D4'], 1.2, 0.6],
    [62, ['G#3', 'B3', 'D4'], 1.2, 0.52],
  ]);

  // Walking pizzicato bassline (quarter notes on even steps)
  const walkingBass: string[] = [
    'A2', 'C3', 'D3', 'D#3',
    'E3', 'G3', 'E3', 'C3',
    'D3', 'F3', 'A2', 'C3',
    'A2', 'C3', 'E3', 'G3',
    'F2', 'A2', 'C3', 'Eb3',
    'E2', 'G#2', 'B2', 'D3',
    'A2', 'C3', 'E3', 'D3',
    'E2', 'G#2', 'B2', 'E3',
  ];
  walkingBass.forEach((n, i) => {
    bass[i * 2] = { note: m(n), dur: 1.5, vel: 0.82 };
  });

  for (let s = 0; s < total; s += 8) {
    perc[s + 2] = 'brush';
    perc[s + 6] = 'brush';
    perc[s + 7] = 'shaker';
  }

  return {
    bpm: 106,
    stepsPerBeat: 2,
    totalSteps: total,
    swing: 0.22,
    melodyVoice: 'pizzicato',
    chordVoice: 'marimba',
    melodyGain: 0.48,
    chordGain: 0.24,
    bassGain: 0.36,
    percGain: 0.15,
    delayWet: 0.12,
    melody,
    chords,
    bass,
    perc,
  };
}

function buildKitchenTheme(): ThemeTrack {
  // Stage 4: Bouncy, cheerful café / bossa-nova kitchen tune in D major (4/4, 8 bars = 64 steps)
  const total = 64;
  const melody = createEmpty<StepNote>(total);
  const chords = createEmpty<{ notes: number[]; dur: number; vel?: number }>(total);
  const bass = createEmpty<StepNote>(total);
  const perc = createEmpty<'shaker' | 'brush'>(total);

  placeNotes(melody, [
    // Bar 1 (Dmaj7)
    [0, 'F#5', 2, 0.85],
    [2, 'A5', 1.5, 0.9],
    [4, 'F#5', 1.5, 0.82],
    [6, 'E5', 2, 0.8],
    // Bar 2 (Bm7)
    [8, 'D5', 3, 0.84],
    [11, 'B4', 1.5, 0.78],
    [13, 'D5', 1.5, 0.82],
    [15, 'F#5', 1.5, 0.85],
    // Bar 3 (Em7)
    [16, 'G5', 2, 0.88],
    [18, 'F#5', 1.5, 0.82],
    [20, 'E5', 2, 0.84],
    [22, 'B4', 2, 0.76],
    // Bar 4 (A7)
    [24, 'C#5', 2, 0.84],
    [26, 'E5', 2, 0.86],
    [28, 'G5', 2, 0.88],
    [30, 'E5', 2, 0.8],
    // Bar 5 (F#m7)
    [32, 'A5', 2, 0.9],
    [34, 'F#5', 1.5, 0.84],
    [36, 'C#5', 2, 0.8],
    [38, 'F#5', 2, 0.84],
    // Bar 6 (Bm7)
    [40, 'D5', 2, 0.84],
    [42, 'F#5', 2, 0.86],
    [44, 'A5', 2, 0.88],
    [46, 'F#5', 2, 0.82],
    // Bar 7 (Em7)
    [48, 'G5', 2, 0.88],
    [50, 'E5', 1.5, 0.82],
    [52, 'B4', 2, 0.78],
    [54, 'E5', 2, 0.84],
    // Bar 8 (A13 -> D)
    [56, 'F#5', 2, 0.86],
    [58, 'E5', 2, 0.82],
    [60, 'D5', 3.5, 0.84],
  ]);

  const bossaChords: Array<[number, string, string, string[]]> = [
    [0, 'D2', 'A2', ['F#3', 'A3', 'C#4', 'E4']],
    [8, 'B2', 'F#2', ['D3', 'F#3', 'A3', 'C#4']],
    [16, 'E2', 'B2', ['G3', 'B3', 'D4', 'F#4']],
    [24, 'A2', 'E2', ['G3', 'B3', 'C#4', 'F#4']],
    [32, 'F#2', 'C#3', ['A3', 'C#4', 'E4', 'A4']],
    [40, 'B2', 'F#2', ['D3', 'F#3', 'A3', 'D4']],
    [48, 'E2', 'B2', ['G3', 'B3', 'D4', 'G4']],
    [56, 'A2', 'E2', ['G3', 'C#4', 'E4', 'F#4']],
  ];

  // Classic bossa-nova syncopated comping + root-fifth bass
  for (const [barStart, root, fifth, notes] of bossaChords) {
    chords[barStart] = { notes: notes.map(m), dur: 1.8, vel: 0.68 };
    chords[barStart + 3] = { notes: notes.map(m), dur: 1.8, vel: 0.62 };
    chords[barStart + 6] = { notes: notes.map(m), dur: 1.5, vel: 0.58 };

    bass[barStart] = { note: m(root), dur: 2.8, vel: 0.86 };
    bass[barStart + 3] = { note: m(root), dur: 1, vel: 0.68 };
    bass[barStart + 4] = { note: m(fifth), dur: 2.8, vel: 0.8 };
    bass[barStart + 7] = { note: m(fifth), dur: 1, vel: 0.65 };

    perc[barStart] = 'shaker';
    perc[barStart + 2] = 'brush';
    perc[barStart + 4] = 'shaker';
    perc[barStart + 6] = 'brush';
  }

  return {
    bpm: 118,
    stepsPerBeat: 2,
    totalSteps: total,
    swing: 0.04,
    melodyVoice: 'kalimba',
    chordVoice: 'nylon',
    melodyGain: 0.46,
    chordGain: 0.24,
    bassGain: 0.34,
    percGain: 0.16,
    delayWet: 0.14,
    melody,
    chords,
    bass,
    perc,
  };
}

function buildRainyTheme(): ThemeTrack {
  // Stage 5: Atmospheric, mellow rainy-harbor Rhodes/kalimba feel in E minor (4/4, 8 bars = 64 steps)
  const total = 64;
  const melody = createEmpty<StepNote>(total);
  const chords = createEmpty<{ notes: number[]; dur: number; vel?: number }>(total);
  const arp = createEmpty<StepNote>(total);
  const bass = createEmpty<StepNote>(total);
  const perc = createEmpty<'shaker' | 'brush'>(total);

  placeNotes(melody, [
    // Bar 1 (Em9)
    [0, 'B4', 3, 0.78],
    [3, 'D5', 1, 0.7],
    [4, 'F#5', 4, 0.82],
    // Bar 2 (Cmaj7)
    [8, 'E5', 3, 0.8],
    [11, 'D5', 1, 0.72],
    [12, 'B4', 4, 0.74],
    // Bar 3 (Am9)
    [16, 'C5', 2, 0.78],
    [18, 'E5', 2, 0.82],
    [20, 'G5', 2, 0.84],
    [22, 'F#5', 2, 0.76],
    // Bar 4 (Bm7)
    [24, 'D5', 4, 0.78],
    [28, 'B4', 4, 0.72],
    // Bar 5 (Em9)
    [32, 'G5', 3, 0.82],
    [35, 'F#5', 1, 0.74],
    [36, 'E5', 2, 0.78],
    [38, 'B4', 2, 0.72],
    // Bar 6 (Gmaj7)
    [40, 'D5', 3, 0.8],
    [43, 'E5', 1, 0.74],
    [44, 'F#5', 4, 0.8],
    // Bar 7 (Am7)
    [48, 'E5', 2, 0.8],
    [50, 'C5', 2, 0.76],
    [52, 'A4', 2, 0.74],
    [54, 'C5', 2, 0.76],
    // Bar 8 (B7sus4 -> Bm7)
    [56, 'B4', 6, 0.78],
  ]);

  placeChords(chords, [
    [0, ['E3', 'G3', 'B3', 'F#4'], 7.5, 0.74],
    [8, ['C3', 'E3', 'G3', 'B3'], 7.5, 0.74],
    [16, ['A2', 'C3', 'E3', 'B3'], 7.5, 0.72],
    [24, ['B2', 'D3', 'F#3', 'A3'], 7.5, 0.72],
    [32, ['E3', 'G3', 'B3', 'F#4'], 7.5, 0.74],
    [40, ['G2', 'B2', 'D3', 'F#3'], 7.5, 0.72],
    [48, ['A2', 'C3', 'E3', 'G3'], 7.5, 0.72],
    [56, ['B2', 'E3', 'F#3', 'A3'], 4, 0.7],
    [60, ['B2', 'D3', 'F#3', 'A3'], 3.8, 0.68],
  ]);

  // Subtle raindrop sparkles
  placeNotes(arp, [
    [6, 'B5', 1.5, 0.35],
    [14, 'G5', 1.5, 0.32],
    [23, 'E5', 1.5, 0.34],
    [30, 'F#5', 1.5, 0.32],
    [39, 'B5', 1.5, 0.35],
    [46, 'A5', 1.5, 0.32],
    [55, 'G5', 1.5, 0.34],
    [62, 'F#5', 1.5, 0.32],
  ]);

  placeNotes(bass, [
    [0, 'E2', 7, 0.8],
    [8, 'C2', 7, 0.78],
    [16, 'A2', 7, 0.76],
    [24, 'B2', 7, 0.76],
    [32, 'E2', 7, 0.8],
    [40, 'G2', 7, 0.78],
    [48, 'A2', 7, 0.76],
    [56, 'B2', 7, 0.78],
  ]);

  for (let s = 0; s < total; s += 8) {
    perc[s + 4] = 'brush';
  }

  return {
    bpm: 80,
    stepsPerBeat: 2,
    totalSteps: total,
    swing: 0.06,
    melodyVoice: 'kalimba',
    chordVoice: 'rhodes',
    arpVoice: 'musicbox',
    melodyGain: 0.44,
    chordGain: 0.32,
    arpGain: 0.22,
    bassGain: 0.34,
    percGain: 0.1,
    delayWet: 0.26,
    melody,
    chords,
    arp,
    bass,
    perc,
  };
}

function buildGreenhouseTheme(): ThemeTrack {
  // Stage 7: Dreamy, mysterious moonlit glasshouse chime & soft pad in B minor (4/4, 8 bars = 64 steps)
  const total = 64;
  const melody = createEmpty<StepNote>(total);
  const chords = createEmpty<{ notes: number[]; dur: number; vel?: number }>(total);
  const arp = createEmpty<StepNote>(total);
  const bass = createEmpty<StepNote>(total);
  const perc = createEmpty<'shaker' | 'brush'>(total);

  placeNotes(melody, [
    // Bar 1 (Bm9)
    [0, 'F#5', 3, 0.78],
    [3, 'A5', 1, 0.72],
    [4, 'B5', 4, 0.82],
    // Bar 2 (Gmaj7)
    [8, 'A5', 2, 0.78],
    [10, 'F#5', 2, 0.76],
    [12, 'D5', 4, 0.75],
    // Bar 3 (Em9)
    [16, 'E5', 3, 0.78],
    [19, 'G5', 1, 0.72],
    [20, 'F#5', 4, 0.8],
    // Bar 4 (F#m7)
    [24, 'C#5', 4, 0.76],
    [28, 'E5', 4, 0.74],
    // Bar 5 (Dmaj7)
    [32, 'F#5', 2, 0.8],
    [34, 'A5', 2, 0.82],
    [36, 'C#6', 4, 0.8],
    // Bar 6 (Aadd9)
    [40, 'B5', 2, 0.78],
    [42, 'A5', 2, 0.76],
    [44, 'E5', 4, 0.74],
    // Bar 7 (Gmaj7)
    [48, 'D5', 2, 0.76],
    [50, 'F#5', 2, 0.8],
    [52, 'A5', 2, 0.82],
    [54, 'G5', 2, 0.76],
    // Bar 8 (F#m7)
    [56, 'F#5', 6, 0.78],
  ]);

  placeChords(chords, [
    [0, ['B2', 'D3', 'F#3', 'C#4'], 7.8, 0.76],
    [8, ['G2', 'B2', 'D3', 'F#3'], 7.8, 0.76],
    [16, ['E2', 'G2', 'B2', 'F#3'], 7.8, 0.74],
    [24, ['F#2', 'A2', 'C#3', 'E3'], 7.8, 0.74],
    [32, ['D3', 'F#3', 'A3', 'C#4'], 7.8, 0.74],
    [40, ['A2', 'C#3', 'E3', 'B3'], 7.8, 0.72],
    [48, ['G2', 'B2', 'D3', 'F#3'], 7.8, 0.74],
    [56, ['F#2', 'A2', 'C#3', 'E3'], 7.8, 0.74],
  ]);

  const arpPatterns: Array<[number, string[]]> = [
    [0, ['B4', 'D5', 'F#5', 'C#5']],
    [8, ['G4', 'B4', 'D5', 'F#5']],
    [16, ['E4', 'G4', 'B4', 'F#5']],
    [24, ['F#4', 'A4', 'C#5', 'E5']],
    [32, ['D4', 'F#4', 'A4', 'C#5']],
    [40, ['A4', 'C#5', 'E5', 'B4']],
    [48, ['G4', 'B4', 'D5', 'F#5']],
    [56, ['F#4', 'A4', 'C#5', 'E5']],
  ];
  for (const [barStart, notes] of arpPatterns) {
    notes.forEach((n, idx) => {
      arp[barStart + idx * 2 + 1] = { note: m(n), dur: 2, vel: 0.44 };
    });
  }

  placeNotes(bass, [
    [0, 'B1', 7.5, 0.78],
    [8, 'G2', 7.5, 0.76],
    [16, 'E2', 7.5, 0.76],
    [24, 'F#2', 7.5, 0.76],
    [32, 'D2', 7.5, 0.76],
    [40, 'A2', 7.5, 0.74],
    [48, 'G2', 7.5, 0.76],
    [56, 'F#2', 7.5, 0.76],
  ]);

  return {
    bpm: 76,
    stepsPerBeat: 2,
    totalSteps: total,
    swing: 0,
    melodyVoice: 'chime',
    chordVoice: 'pad',
    arpVoice: 'kalimba',
    melodyGain: 0.4,
    chordGain: 0.34,
    arpGain: 0.2,
    bassGain: 0.32,
    percGain: 0,
    delayWet: 0.3,
    melody,
    chords,
    arp,
    bass,
    perc,
  };
}

const THEMES: Record<TimeOfDay, ThemeTrack> = {
  morning: buildMorningTheme(),
  sunset: buildSunsetTheme(),
  twilight: buildTwilightTheme(),
  kitchen: buildKitchenTheme(),
  rainy: buildRainyTheme(),
  greenhouse: buildGreenhouseTheme(),
};

const BASE_MUSIC_VOLUME = 0.21; // Comfortable level so SFX stay crisp & clear
const MENU_VOLUME_SCALE = 0.28; // Soft cozy backdrop on menu
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.12;

export class MusicEngine {
  private getContext: () => AudioContext | null;
  private ctx: AudioContext | null = null;

  private masterGain: GainNode | null = null;
  private themeGain: GainNode | null = null;
  private warmFilter: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayWetGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private currentTheme: TimeOfDay | null = null;
  private muted = false;
  private menuSoftened = false;
  private fadedOut = false;

  private timerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;

  constructor(getContext: () => AudioContext | null) {
    this.getContext = getContext;
  }

  private ensureGraph(): AudioContext | null {
    const ctx = this.getContext();
    if (!ctx) return null;

    if (this.ctx !== ctx || !this.masterGain) {
      this.ctx = ctx;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, ctx.currentTime);

      this.themeGain = ctx.createGain();
      this.themeGain.gain.setValueAtTime(1, ctx.currentTime);

      this.warmFilter = ctx.createBiquadFilter();
      this.warmFilter.type = 'lowpass';
      this.warmFilter.frequency.setValueAtTime(4200, ctx.currentTime);
      this.warmFilter.Q.setValueAtTime(0.5, ctx.currentTime);

      // Subtle cozy echo send
      this.delayNode = ctx.createDelay(1.0);
      this.delayNode.delayTime.setValueAtTime(0.28, ctx.currentTime);

      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(2000, ctx.currentTime);

      const delayFeedback = ctx.createGain();
      delayFeedback.gain.setValueAtTime(0.22, ctx.currentTime);

      this.delayWetGain = ctx.createGain();
      this.delayWetGain.gain.setValueAtTime(0.16, ctx.currentTime);

      // Dry path
      this.themeGain.connect(this.warmFilter);
      this.warmFilter.connect(this.masterGain);

      // Wet echo loop
      this.delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.delayWetGain);
      this.delayWetGain.connect(this.masterGain);

      this.masterGain.connect(ctx.destination);

      // Pre-generate soft noise buffer for shaker / brush percussion
      const sampleCount = Math.floor(ctx.sampleRate * 0.12);
      const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    return ctx;
  }

  public isPlaying(): boolean {
    return this.timerId !== null && this.currentTheme !== null;
  }

  public playTheme(theme: TimeOfDay, softened = false): void {
    const ctx = this.ensureGraph();
    if (!ctx || !this.masterGain || !this.themeGain || !this.delayWetGain) return;

    this.menuSoftened = softened;
    this.fadedOut = false;

    const isThemeChange = this.currentTheme !== theme;
    const now = ctx.currentTime;
    const track = THEMES[theme];

    this.delayWetGain.gain.cancelScheduledValues(now);
    this.delayWetGain.gain.setValueAtTime(this.delayWetGain.gain.value, now);
    this.delayWetGain.gain.linearRampToValueAtTime(track.delayWet, now + 0.25);

    if (isThemeChange) {
      if (this.currentTheme !== null && this.timerId !== null) {
        // Gentle dip & rise when switching stages
        this.themeGain.gain.cancelScheduledValues(now);
        this.themeGain.gain.setValueAtTime(this.themeGain.gain.value, now);
        this.themeGain.gain.linearRampToValueAtTime(0.05, now + 0.12);
        this.themeGain.gain.linearRampToValueAtTime(1.0, now + 0.42);
      } else {
        this.themeGain.gain.setValueAtTime(1.0, now);
      }

      this.currentTheme = theme;
      this.currentStep = 0;
      this.nextStepTime = now + 0.06;
    }

    if (this.timerId === null) {
      this.nextStepTime = Math.max(this.nextStepTime, now + 0.05);
      this.timerId = window.setInterval(() => this.scheduler(), LOOKAHEAD_MS);
    }

    this.applyMasterVolume(0.35);
  }

  public setMenuMode(inMenu: boolean): void {
    this.menuSoftened = inMenu;
    if (!inMenu) {
      this.fadedOut = false;
    }
    this.applyMasterVolume(0.3);
  }

  public fadeOut(durationSec = 0.35): void {
    this.fadedOut = true;
    this.applyMasterVolume(durationSec);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyMasterVolume(0.08);
  }

  public stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentTheme = null;
    this.fadedOut = true;
    this.applyMasterVolume(0.15);
  }

  private getTargetMasterVolume(): number {
    if (this.muted || this.fadedOut || !this.currentTheme) return 0;
    return this.menuSoftened ? BASE_MUSIC_VOLUME * MENU_VOLUME_SCALE : BASE_MUSIC_VOLUME;
  }

  private applyMasterVolume(rampSeconds: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.getTargetMasterVolume();
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + Math.max(0.02, rampSeconds));
  }

  private scheduler(): void {
    if (!this.ctx || !this.currentTheme) return;
    const ctx = this.ctx;
    if (ctx.state !== 'running') return;

    // Prevent catch-up burst if tab was backgrounded
    if (this.nextStepTime < ctx.currentTime - 0.25) {
      this.nextStepTime = ctx.currentTime + 0.05;
    }

    const track = THEMES[this.currentTheme];
    const stepDuration = 60 / track.bpm / track.stepsPerBeat;

    while (this.nextStepTime < ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      const swingOffset = this.currentStep % 2 === 1 ? stepDuration * track.swing : 0;
      const playTime = this.nextStepTime + swingOffset;

      // Skip scheduling new oscillators when completely silent to save CPU
      if (!this.muted && !this.fadedOut) {
        this.scheduleStep(track, this.currentStep, playTime, stepDuration);
      }

      this.nextStepTime += stepDuration;
      this.currentStep = (this.currentStep + 1) % track.totalSteps;
    }
  }

  private scheduleStep(
    track: ThemeTrack,
    step: number,
    time: number,
    stepDur: number
  ): void {
    const mel = track.melody[step];
    if (mel) {
      this.triggerVoice(
        track.melodyVoice,
        midiToFreq(mel.note),
        time,
        mel.dur * stepDur,
        (mel.vel ?? 0.8) * track.melodyGain,
        true
      );
    }

    const chord = track.chords[step];
    if (chord) {
      const perNoteGain = ((chord.vel ?? 0.7) * track.chordGain) / Math.sqrt(chord.notes.length);
      chord.notes.forEach((midiNote, idx) => {
        // Gentle strum/roll offset (6ms) for acoustic warmth
        const strum = track.chordVoice === 'nylon' ? idx * 0.008 : idx * 0.004;
        this.triggerVoice(
          track.chordVoice,
          midiToFreq(midiNote),
          time + strum,
          chord.dur * stepDur,
          perNoteGain,
          track.chordVoice === 'pad'
        );
      });
    }

    if (track.arp && track.arpVoice && track.arpGain) {
      const arpNote = track.arp[step];
      if (arpNote) {
        this.triggerVoice(
          track.arpVoice,
          midiToFreq(arpNote.note),
          time,
          arpNote.dur * stepDur,
          (arpNote.vel ?? 0.5) * track.arpGain,
          true
        );
      }
    }

    const bassNote = track.bass[step];
    if (bassNote) {
      this.triggerVoice(
        'bass',
        midiToFreq(bassNote.note),
        time,
        bassNote.dur * stepDur,
        (bassNote.vel ?? 0.8) * track.bassGain,
        false
      );
    }

    const percHit = track.perc[step];
    if (percHit && track.percGain > 0) {
      this.triggerPerc(percHit, time, track.percGain);
    }
  }

  private triggerVoice(
    kind: VoiceKind,
    freq: number,
    time: number,
    dur: number,
    peakGain: number,
    sendToDelay: boolean
  ): void {
    if (!this.ctx || !this.themeGain || peakGain <= 0.0005) return;
    const ctx = this.ctx;
    const dest = this.themeGain;

    if (kind === 'marimba') {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const overtoneGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 4, time);

      overtoneGain.gain.setValueAtTime(peakGain * 0.14, time);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0008, time + 0.045);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, time);

      const release = Math.min(0.45, Math.max(0.22, dur * 0.9));
      env.gain.setValueAtTime(0.0008, time);
      env.gain.linearRampToValueAtTime(peakGain, time + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0008, time + release);

      osc.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(dest);
      if (sendToDelay && this.delayNode) env.connect(this.delayNode);

      osc.start(time);
      overtone.start(time);
      osc.stop(time + release + 0.03);
      overtone.stop(time + 0.06);
      return;
    }

    if (kind === 'musicbox' || kind === 'chime') {
      const isChime = kind === 'chime';
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * (isChime ? 2.0 : 3.0), time);
      g2.gain.setValueAtTime(isChime ? 0.12 : 0.08, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isChime ? 3600 : 3200, time);

      const attack = isChime ? 0.018 : 0.009;
      const release = isChime ? Math.min(1.6, Math.max(0.85, dur * 1.15)) : Math.min(0.95, Math.max(0.45, dur * 1.1));

      env.gain.setValueAtTime(0.0008, time);
      env.gain.linearRampToValueAtTime(peakGain, time + attack);
      env.gain.exponentialRampToValueAtTime(0.0008, time + release);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(env);
      env.connect(dest);
      if (sendToDelay && this.delayNode) env.connect(this.delayNode);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + release + 0.03);
      osc2.stop(time + release + 0.03);
      return;
    }

    if (kind === 'pizzicato') {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1650, time);
      filter.frequency.exponentialRampToValueAtTime(420, time + 0.16);

      const release = Math.min(0.24, Math.max(0.14, dur * 0.75));
      env.gain.setValueAtTime(0.0008, time);
      env.gain.linearRampToValueAtTime(peakGain, time + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0008, time + release);

      osc.connect(filter);
      filter.connect(env);
      env.connect(dest);
      if (sendToDelay && this.delayNode) env.connect(this.delayNode);

      osc.start(time);
      osc.stop(time + release + 0.03);
      return;
    }

    if (kind === 'nylon' || kind === 'kalimba') {
      const isKalimba = kind === 'kalimba';
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = isKalimba ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isKalimba ? 2500 : 1700, time);
      filter.frequency.exponentialRampToValueAtTime(isKalimba ? 900 : 620, time + 0.25);

      const release = isKalimba ? Math.min(0.55, Math.max(0.26, dur * 0.95)) : Math.min(0.45, Math.max(0.22, dur * 0.9));
      env.gain.setValueAtTime(0.0008, time);
      env.gain.linearRampToValueAtTime(peakGain, time + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0008, time + release);

      osc.connect(filter);
      filter.connect(env);
      env.connect(dest);
      if (sendToDelay && this.delayNode) env.connect(this.delayNode);

      osc.start(time);
      osc.stop(time + release + 0.03);
      return;
    }

    if (kind === 'rhodes') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 1.0012, time);
      g2.gain.setValueAtTime(0.22, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1450, time);
      filter.frequency.exponentialRampToValueAtTime(680, time + Math.min(1.2, dur));

      const hold = Math.max(0.25, dur * 0.95);
      env.gain.setValueAtTime(0.0008, time);
      env.gain.linearRampToValueAtTime(peakGain, time + 0.018);
      env.gain.exponentialRampToValueAtTime(peakGain * 0.35, time + hold * 0.65);
      env.gain.exponentialRampToValueAtTime(0.0008, time + hold + 0.18);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(env);
      env.connect(dest);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + hold + 0.22);
      osc2.stop(time + hold + 0.22);
      return;
    }

    if (kind === 'pad') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq * 0.9985, time);
      osc2.frequency.setValueAtTime(freq * 1.0015, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, time);

      const attack = Math.min(0.45, dur * 0.28);
      const totalDur = dur + 0.35;
      env.gain.setValueAtTime(0.0008, time);
      env.gain.linearRampToValueAtTime(peakGain, time + attack);
      env.gain.setValueAtTime(peakGain * 0.88, time + dur * 0.8);
      env.gain.exponentialRampToValueAtTime(0.0008, time + totalDur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(env);
      env.connect(dest);
      if (sendToDelay && this.delayNode) env.connect(this.delayNode);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + totalDur + 0.04);
      osc2.stop(time + totalDur + 0.04);
      return;
    }

    // 'bass'
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq, time);
    subGain.gain.setValueAtTime(0.18, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);

    const release = Math.max(0.16, dur * 0.92);
    env.gain.setValueAtTime(0.0008, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0008, time + release);

    osc.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc.start(time);
    sub.start(time);
    osc.stop(time + release + 0.03);
    sub.stop(time + release + 0.03);
  }

  private triggerPerc(kind: 'shaker' | 'brush', time: number, level: number): void {
    if (!this.ctx || !this.themeGain || !this.noiseBuffer) return;
    const ctx = this.ctx;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(kind === 'shaker' ? 4200 : 2600, time);
    filter.Q.setValueAtTime(1.2, time);

    const env = ctx.createGain();
    const gain = level * (kind === 'shaker' ? 0.14 : 0.18);
    const dur = kind === 'shaker' ? 0.035 : 0.06;

    env.gain.setValueAtTime(0.0005, time);
    env.gain.linearRampToValueAtTime(gain, time + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0005, time + dur);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.themeGain);

    src.start(time);
    src.stop(time + dur + 0.02);
  }
}
