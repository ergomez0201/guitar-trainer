import { chordName, chordTones, type Chord, type ChordTone, type Quality } from './chord';

export type Finger = 1 | 2 | 3 | 4;

export type ShapeString =
  | { kind: 'muted' }
  | { kind: 'open' }
  | { kind: 'fretted'; fret: number; finger: Finger };

/** One entry per string, from the 6th (lowest) to the 1st (highest). */
type PerString<T> = readonly [T, T, T, T, T, T];

export type Shape = {
  /** Saved data refers to this id, so it must never change once published. */
  id: string;
  chord: Chord;
  name: string;
  strings: PerString<ShapeString>;
};

/** E A D G B E as MIDI note numbers. */
const STANDARD_TUNING: PerString<number> = [40, 45, 50, 55, 59, 64];

const x: ShapeString = { kind: 'muted' };
const o: ShapeString = { kind: 'open' };
const at = (fret: number, finger: Finger): ShapeString => ({ kind: 'fretted', fret, finger });

type Strings = Shape['strings'];
type Root = Chord['root'];

const symbol = ({ root, quality }: Chord) =>
  ({ major: root, minor: `${root}m`, '7th': `${root}7`, power: `${root}5` })[quality];

function open(root: Root, quality: Quality, strings: Strings): Shape {
  const chord = { root, quality };
  return {
    id: `${symbol(chord).toLowerCase()}-open`,
    chord,
    name: `${symbol(chord)} open`,
    strings,
  };
}

function powerChord(root: Root, rootString: 5 | 6, fret: number): Shape {
  const chord: Chord = { root, quality: 'power' };
  return {
    id: `${symbol(chord).toLowerCase()}-root-${rootString}`,
    chord,
    name: `${symbol(chord)} on the ${rootString}th string`,
    strings:
      rootString === 6
        ? [at(fret, 1), at(fret + 2, 3), at(fret + 2, 4), x, x, x]
        : [x, at(fret, 1), at(fret + 2, 3), at(fret + 2, 4), x, x],
  };
}

function barre(
  form: 'E' | 'A',
  root: Root,
  quality: 'major' | 'minor',
  fret: number,
): Shape {
  const chord = { root, quality };
  const bar = at(fret, 1);
  const eShape: Strings = [
    bar,
    at(fret + 2, 3),
    at(fret + 2, 4),
    quality === 'major' ? at(fret + 1, 2) : bar,
    bar,
    bar,
  ];
  const aShape: Strings =
    quality === 'major'
      ? [x, bar, at(fret + 2, 2), at(fret + 2, 3), at(fret + 2, 4), bar]
      : [x, bar, at(fret + 2, 3), at(fret + 2, 4), at(fret + 1, 2), bar];
  return {
    id: `${symbol(chord).toLowerCase()}-barre-${form.toLowerCase()}-shape`,
    chord,
    name: `${symbol(chord)} barre`,
    strings: form === 'E' ? eShape : aShape,
  };
}

export const builtInShapes: readonly Shape[] = [
  open('C', 'major', [x, at(3, 3), at(2, 2), o, at(1, 1), o]),
  open('A', 'major', [x, o, at(2, 1), at(2, 2), at(2, 3), o]),
  open('G', 'major', [at(3, 2), at(2, 1), o, o, o, at(3, 3)]),
  open('E', 'major', [o, at(2, 2), at(2, 3), at(1, 1), o, o]),
  open('D', 'major', [x, x, o, at(2, 1), at(3, 3), at(2, 2)]),

  open('A', 'minor', [x, o, at(2, 2), at(2, 3), at(1, 1), o]),
  open('E', 'minor', [o, at(2, 2), at(2, 3), o, o, o]),
  open('D', 'minor', [x, x, o, at(2, 2), at(3, 3), at(1, 1)]),

  open('A', '7th', [x, o, at(2, 2), o, at(2, 3), o]),
  open('B', '7th', [x, at(2, 2), at(1, 1), at(2, 3), o, at(2, 4)]),
  open('C', '7th', [x, at(3, 3), at(2, 2), at(3, 4), at(1, 1), o]),
  open('D', '7th', [x, x, o, at(2, 2), at(1, 1), at(2, 3)]),
  open('E', '7th', [o, at(2, 2), o, at(1, 1), o, o]),
  open('G', '7th', [at(3, 3), at(2, 2), o, o, o, at(1, 1)]),

  open('E', 'power', [o, at(2, 1), at(2, 2), x, x, x]),
  open('A', 'power', [x, o, at(2, 1), at(2, 2), x, x]),
  open('D', 'power', [x, x, o, at(2, 1), at(3, 2), x]),
  powerChord('F', 6, 1),
  powerChord('G', 6, 3),
  powerChord('B', 5, 2),
  powerChord('C', 5, 3),

  barre('E', 'F', 'major', 1),
  barre('E', 'G', 'major', 3),
  barre('E', 'A', 'major', 5),
  barre('E', 'F', 'minor', 1),
  barre('E', 'G', 'minor', 3),
  barre('E', 'A', 'minor', 5),

  barre('A', 'B', 'major', 2),
  barre('A', 'C', 'major', 3),
  barre('A', 'D', 'major', 5),
  barre('A', 'B', 'minor', 2),
  barre('A', 'C', 'minor', 3),
];

export function findShape(id: string | undefined): Shape | undefined {
  return builtInShapes.find((shape) => shape.id === id);
}

export type ChordGroup = { chord: Chord; shapes: Shape[] };

/** Groups Shapes by Chord, in the order in which each Chord first appears. */
export function groupByChord(shapes: readonly Shape[]): ChordGroup[] {
  const groups = new Map<string, ChordGroup>();
  for (const shape of shapes) {
    const key = chordName(shape.chord);
    const group = groups.get(key);
    if (group) group.shapes.push(shape);
    else groups.set(key, { chord: shape.chord, shapes: [shape] });
  }
  return [...groups.values()];
}

/** The notes that sound, from the lowest string to the highest. */
export function notesInShape(shape: Shape): ChordTone[] {
  const tones = chordTones(shape.chord);
  return shape.strings.flatMap((string, index) => {
    if (string.kind === 'muted') return [];
    const fret = string.kind === 'open' ? 0 : string.fret;
    const pitchClass = (STANDARD_TUNING[index]! + fret) % 12;
    const tone = tones.find((candidate) => candidate.pitchClass === pitchClass);
    if (!tone) {
      throw new Error(
        `${shape.id}: string ${6 - index} sounds a note outside ${chordName(shape.chord)}`,
      );
    }
    return [tone];
  });
}

export function chordTonesLeftOut(shape: Shape): ChordTone[] {
  const played = new Set(notesInShape(shape).map((note) => note.pitchClass));
  return chordTones(shape.chord).filter((tone) => !played.has(tone.pitchClass));
}
