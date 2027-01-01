import { describe, expect, it } from 'vitest';
import { chordName } from './chord';
import { builtInShapes, chordTonesLeftOut, notesInShape, type Shape } from './shapes';

// Standard theory, written out by hand so it can disagree with the code.
const expectedChordNotes: Record<string, string[]> = {
  'C major': ['C', 'E', 'G'],
  'D major': ['D', 'F♯', 'A'],
  'E major': ['E', 'G♯', 'B'],
  'F major': ['F', 'A', 'C'],
  'G major': ['G', 'B', 'D'],
  'A major': ['A', 'C♯', 'E'],
  'B major': ['B', 'D♯', 'F♯'],
  'C minor': ['C', 'E♭', 'G'],
  'D minor': ['D', 'F', 'A'],
  'E minor': ['E', 'G', 'B'],
  'F minor': ['F', 'A♭', 'C'],
  'G minor': ['G', 'B♭', 'D'],
  'A minor': ['A', 'C', 'E'],
  'B minor': ['B', 'D', 'F♯'],
  C7: ['C', 'E', 'G', 'B♭'],
  D7: ['D', 'F♯', 'A', 'C'],
  E7: ['E', 'G♯', 'B', 'D'],
  G7: ['G', 'B', 'D', 'F'],
  A7: ['A', 'C♯', 'E', 'G'],
  B7: ['B', 'D♯', 'F♯', 'A'],
  A5: ['A', 'E'],
  B5: ['B', 'F♯'],
  C5: ['C', 'G'],
  D5: ['D', 'A'],
  E5: ['E', 'B'],
  F5: ['F', 'C'],
  G5: ['G', 'D'],
};

function shapeWithId(id: string): Shape {
  const shape = builtInShapes.find((candidate) => candidate.id === id);
  if (!shape) throw new Error(`No Shape with id ${id}`);
  return shape;
}

const noteNames = (id: string) => notesInShape(shapeWithId(id)).map((note) => note.name);

describe('built-in Shapes', () => {
  // Saved data will refer to these ids. Add to this list; never change an entry.
  it('keeps every published id, and the Chord it stands for', () => {
    const published = Object.fromEntries(
      builtInShapes.map((shape) => [shape.id, chordName(shape.chord)]),
    );
    expect(builtInShapes).toHaveLength(32);
    expect(published).toEqual({
      'c-open': 'C major',
      'a-open': 'A major',
      'g-open': 'G major',
      'e-open': 'E major',
      'd-open': 'D major',
      'am-open': 'A minor',
      'em-open': 'E minor',
      'dm-open': 'D minor',
      'a7-open': 'A7',
      'b7-open': 'B7',
      'c7-open': 'C7',
      'd7-open': 'D7',
      'e7-open': 'E7',
      'g7-open': 'G7',
      'e5-open': 'E5',
      'a5-open': 'A5',
      'd5-open': 'D5',
      'f5-root-6': 'F5',
      'g5-root-6': 'G5',
      'b5-root-5': 'B5',
      'c5-root-5': 'C5',
      'f-barre-e-shape': 'F major',
      'g-barre-e-shape': 'G major',
      'a-barre-e-shape': 'A major',
      'fm-barre-e-shape': 'F minor',
      'gm-barre-e-shape': 'G minor',
      'am-barre-e-shape': 'A minor',
      'b-barre-a-shape': 'B major',
      'c-barre-a-shape': 'C major',
      'd-barre-a-shape': 'D major',
      'bm-barre-a-shape': 'B minor',
      'cm-barre-a-shape': 'C minor',
    });
  });

  it.each(builtInShapes.map((shape) => [shape.id, shape] as const))(
    '%s sounds only notes of its Chord, with the root lowest',
    (_id, shape) => {
      const chordNotes = expectedChordNotes[chordName(shape.chord)] ?? [];
      const played = notesInShape(shape).map((note) => note.name);
      expect(chordNotes).toEqual(expect.arrayContaining(played));
      expect(played[0]).toBe(chordNotes[0]);
    },
  );

  it.each(builtInShapes.map((shape) => [shape.id, shape] as const))(
    '%s can be held: each finger stays on one fret, higher fingers never on lower frets',
    (_id, shape) => {
      const fretted = shape.strings.filter((string) => string.kind === 'fretted');
      for (const a of fretted) {
        for (const b of fretted) {
          if (a.finger === b.finger) expect(a.fret).toBe(b.fret);
          if (a.finger > b.finger) expect(a.fret).toBeGreaterThanOrEqual(b.fret);
        }
      }
    },
  );
});

describe('notes in a Shape', () => {
  it('reads them from the lowest string to the highest, skipping muted strings', () => {
    expect(noteNames('c-open')).toEqual(['C', 'E', 'G', 'C', 'E']);
    expect(noteNames('g-barre-e-shape')).toEqual(['G', 'D', 'G', 'B', 'D', 'G']);
  });

  it('spells them for the Chord', () => {
    expect(noteNames('cm-barre-a-shape')).toEqual(['C', 'G', 'C', 'E♭', 'G']);
    expect(noteNames('b7-open')).toEqual(['B', 'D♯', 'A', 'B', 'F♯']);
  });

  it('names the Chord notes a Shape leaves out', () => {
    expect(chordTonesLeftOut(shapeWithId('c7-open')).map((tone) => tone.name)).toEqual(['G']);
    expect(chordTonesLeftOut(shapeWithId('g7-open'))).toEqual([]);
  });
});
