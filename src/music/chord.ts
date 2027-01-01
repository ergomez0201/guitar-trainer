const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
type Letter = (typeof LETTERS)[number];

const SEMITONES_ABOVE_C: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export type Quality = 'major' | 'minor' | '7th' | 'power';

export type Chord = { root: Letter; quality: Quality };

export type Interval = 'root' | 'minor third' | 'major third' | 'fifth' | 'minor seventh';

export type ChordTone = {
  name: string;
  /** Semitones above C, 0 to 11, whatever the octave. */
  pitchClass: number;
  interval: Interval;
  semitonesAboveRoot: number;
};

/** `letterSteps` picks the letter, so that C minor has an E♭ and not a D♯. */
const INTERVALS: Record<Interval, { semitones: number; letterSteps: number }> = {
  root: { semitones: 0, letterSteps: 0 },
  'minor third': { semitones: 3, letterSteps: 2 },
  'major third': { semitones: 4, letterSteps: 2 },
  fifth: { semitones: 7, letterSteps: 4 },
  'minor seventh': { semitones: 10, letterSteps: 6 },
};

const QUALITY_INTERVALS: Record<Quality, Interval[]> = {
  major: ['root', 'major third', 'fifth'],
  minor: ['root', 'minor third', 'fifth'],
  '7th': ['root', 'major third', 'fifth', 'minor seventh'],
  power: ['root', 'fifth'],
};

export function toneAbove(root: Letter, interval: Interval): ChordTone {
  const { semitones, letterSteps } = INTERVALS[interval];
  const letter = LETTERS[(LETTERS.indexOf(root) + letterSteps) % LETTERS.length]!;
  const pitchClass = (SEMITONES_ABOVE_C[root] + semitones) % 12;
  const shift = (pitchClass - SEMITONES_ABOVE_C[letter] + 12) % 12;
  // From a natural root these intervals are never more than one semitone off the letter.
  const accidental = shift === 0 ? '' : shift === 1 ? '♯' : '♭';
  return { name: letter + accidental, pitchClass, interval, semitonesAboveRoot: semitones };
}

export function chordTones(chord: Chord): ChordTone[] {
  return QUALITY_INTERVALS[chord.quality].map((interval) => toneAbove(chord.root, interval));
}

export function chordName({ root, quality }: Chord): string {
  switch (quality) {
    case 'major':
    case 'minor':
      return `${root} ${quality}`;
    case '7th':
      return `${root}7`;
    case 'power':
      return `${root}5`;
  }
}
