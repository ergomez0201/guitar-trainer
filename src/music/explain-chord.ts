import { chordName, chordTones, toneAbove, type Chord, type Interval } from './chord';

/** Explains in plain language how a Chord is built, one sentence or two per paragraph. */
export function explainChord(chord: Chord): string[] {
  const name = chordName(chord);
  const noteList = new Intl.ListFormat('en-GB').format(chordTones(chord).map((tone) => tone.name));
  const tone = (interval: Interval) => toneAbove(chord.root, interval);
  const above = (interval: Interval) => `${tone(interval).semitonesAboveRoot} frets above the root`;
  const rootAndFifth = `${chord.root} is the root, the note the Chord is named after. ${tone('fifth').name} is the fifth, ${above('fifth')}, and it makes the sound fuller and steadier.`;

  switch (chord.quality) {
    case 'major':
      return [
        `${name} has three notes: ${noteList}.`,
        rootAndFifth,
        `${tone('major third').name} makes it major. It is the major third, ${above('major third')}, and it gives the Chord its bright sound. One fret lower it would be ${tone('minor third').name}, and the Chord would be ${chord.root} minor.`,
      ];
    case 'minor':
      return [
        `${name} has three notes: ${noteList}.`,
        rootAndFifth,
        `${tone('minor third').name} makes it minor. It is the minor third, ${above('minor third')}, and it gives the Chord its darker sound. One fret higher it would be ${tone('major third').name}, and the Chord would be ${chord.root} major.`,
      ];
    case '7th':
      return [
        `${name} has four notes: ${noteList}. The first three are ${chord.root} major.`,
        `${tone('minor seventh').name} makes it a 7th. It is the minor seventh, ${above('minor seventh')}, or 2 frets below the next ${chord.root}. It adds a tension that makes the Chord want to move on to another one.`,
      ];
    case 'power':
      return [
        `${name} has only two notes: ${noteList}.`,
        rootAndFifth,
        `The third is missing, and the third is what makes a Chord major or minor. A power chord is therefore neither major nor minor, so it fits over both.`,
      ];
  }
}
