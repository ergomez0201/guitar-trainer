import type { Finger, Shape } from '../music/shapes';

/** How many frets a diagram shows. */
export const ROWS = 4;

type Dot = { index: number; fret: number; finger: Finger };
type Barre = { from: number; to: number; fret: number; finger: Finger };

export function layOutDiagram(shape: Shape) {
  const dots: Dot[] = [];
  const openAndMuted: { index: number; kind: 'open' | 'muted' }[] = [];
  shape.strings.forEach((string, index) => {
    if (string.kind === 'fretted') dots.push({ index, fret: string.fret, finger: string.finger });
    else openAndMuted.push({ index, kind: string.kind });
  });

  // One finger on several strings is a barre.
  const barres: Barre[] = [];
  for (const finger of new Set(dots.map((dot) => dot.finger))) {
    const held = dots.filter((dot) => dot.finger === finger);
    const first = held[0]!;
    const last = held.at(-1)!;
    if (first !== last) barres.push({ from: first.index, to: last.index, fret: first.fret, finger });
  }

  const frets = dots.map((dot) => dot.fret);
  return {
    // Keep the nut in view whenever the whole Shape fits below it.
    startFret: Math.max(...frets) <= ROWS ? 1 : Math.min(...frets),
    barres,
    dots: dots.filter((dot) => !barres.some((barre) => barre.finger === dot.finger)),
    openAndMuted,
  };
}

/** The whole diagram in words, for screen readers. */
export function describeDiagram(shape: Shape): string {
  const strings = shape.strings.map((string, index) => {
    const position =
      string.kind === 'fretted' ? `fret ${string.fret}, finger ${string.finger}` : string.kind;
    return `String ${6 - index} ${position}.`;
  });
  const barres = layOutDiagram(shape).barres.map(
    ({ from, to, fret, finger }) =>
      `Barre with finger ${finger} at fret ${fret}, strings ${6 - from} to ${6 - to}.`,
  );
  return [`Chord diagram for ${shape.name}.`, ...barres, ...strings].join(' ');
}
