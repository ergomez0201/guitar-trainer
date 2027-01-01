import type { Shape } from '../music/shapes';
import { describeDiagram, layOutDiagram, ROWS } from './diagram-layout';

const STRING_GAP = 32;
const FRET_GAP = 40;
const LEFT = 60; // leaves room for the starting fret
const TOP = 36;
const RIGHT = LEFT + 5 * STRING_GAP;
const BOTTOM = TOP + ROWS * FRET_GAP;
const DOT_RADIUS = 13;

/** `index` counts from the 6th string, which a right-handed diagram puts on the left. */
const stringX = (index: number) => LEFT + index * STRING_GAP;

type Props = {
  shape: Shape;
  /** Set when the surrounding text already names the Shape. */
  decorative?: boolean;
};

export function ChordDiagram({ shape, decorative = false }: Props) {
  const { startFret, barres, dots, openAndMuted } = layOutDiagram(shape);
  const fretY = (fret: number) => TOP + (fret - startFret + 0.5) * FRET_GAP;
  const accessibility = decorative
    ? { 'aria-hidden': true }
    : { role: 'img', 'aria-label': describeDiagram(shape) };

  return (
    <svg className="diagram" viewBox={`0 0 ${RIGHT + 20} ${BOTTOM + 8}`} {...accessibility}>
      {shape.strings.map((_, index) => (
        <line
          key={index}
          className="diagram-line"
          x1={stringX(index)}
          x2={stringX(index)}
          y1={TOP}
          y2={BOTTOM}
        />
      ))}
      {Array.from({ length: ROWS + 1 }, (_, row) => (
        <line
          key={row}
          className={row === 0 && startFret === 1 ? 'diagram-nut' : 'diagram-line'}
          x1={LEFT}
          x2={RIGHT}
          y1={TOP + row * FRET_GAP}
          y2={TOP + row * FRET_GAP}
        />
      ))}
      {startFret > 1 && (
        <text className="diagram-start-fret" x={LEFT - 18} y={fretY(startFret)}>
          {startFret}fr
        </text>
      )}
      {openAndMuted.map(({ index, kind }) => (
        <text key={index} className="diagram-mark" x={stringX(index)} y={TOP - 18}>
          {kind === 'open' ? '○' : '×'}
        </text>
      ))}
      {barres.map(({ from, to, fret, finger }) => (
        <g key={finger}>
          <rect
            className="diagram-dot"
            x={stringX(from) - DOT_RADIUS}
            y={fretY(fret) - DOT_RADIUS}
            width={stringX(to) - stringX(from) + 2 * DOT_RADIUS}
            height={2 * DOT_RADIUS}
            rx={DOT_RADIUS}
          />
          <text className="diagram-finger" x={stringX(from)} y={fretY(fret)}>
            {finger}
          </text>
        </g>
      ))}
      {dots.map(({ index, fret, finger }) => (
        <g key={index}>
          <circle className="diagram-dot" cx={stringX(index)} cy={fretY(fret)} r={DOT_RADIUS} />
          <text className="diagram-finger" x={stringX(index)} y={fretY(fret)}>
            {finger}
          </text>
        </g>
      ))}
    </svg>
  );
}
