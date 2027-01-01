import { Link } from 'react-router';
import { chordName, type Quality } from '../music/chord';
import { builtInShapes, groupByChord, type ChordGroup } from '../music/shapes';
import { ChordDiagram } from './ChordDiagram';
import { useTitle } from './use-title';

const SECTIONS: { quality: Quality; title: string }[] = [
  { quality: 'major', title: 'Major' },
  { quality: 'minor', title: 'Minor' },
  { quality: '7th', title: '7th' },
  { quality: 'power', title: 'Power chords' },
];

const chordGroups = groupByChord(builtInShapes);

export function ShapeListPage() {
  useTitle();
  return (
    <>
      <h1>Shapes</h1>
      {SECTIONS.map(({ quality, title }) => (
        <div key={quality}>
          <h2>{title}</h2>
          <div className="chords">
            {chordGroups
              .filter((group) => group.chord.quality === quality)
              .map((group) => (
                <ChordSection key={chordName(group.chord)} {...group} />
              ))}
          </div>
        </div>
      ))}
    </>
  );
}

function ChordSection({ chord, shapes }: ChordGroup) {
  const name = chordName(chord);
  const headingId = `chord-${name.replace(' ', '-')}`;
  return (
    <section className="chord" aria-labelledby={headingId}>
      <h3 id={headingId}>{name}</h3>
      <ul className="shapes">
        {shapes.map((shape) => (
          <li key={shape.id}>
            <Link className="shape-card" to={`/shapes/${shape.id}`}>
              <ChordDiagram shape={shape} decorative />
              <span>{shape.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
