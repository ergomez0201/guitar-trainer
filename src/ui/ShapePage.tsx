import { Link, useParams } from 'react-router';
import { chordName } from '../music/chord';
import { explainChord } from '../music/explain-chord';
import { chordTonesLeftOut, findShape, notesInShape, type Shape } from '../music/shapes';
import { ChordDiagram } from './ChordDiagram';
import { NotFoundPage } from './NotFoundPage';
import { useTitle } from './use-title';

export function ShapePage() {
  const shape = findShape(useParams().shapeId);
  return shape ? <ShapeDetails shape={shape} /> : <NotFoundPage />;
}

function ShapeDetails({ shape }: { shape: Shape }) {
  useTitle(shape.name);
  const chord = chordName(shape.chord);
  const leftOut = chordTonesLeftOut(shape);

  return (
    <>
      <Link className="back" to="/">
        ← All Shapes
      </Link>
      <div className="shape-page">
        <div>
          <h1>{shape.name}</h1>
          <p className="subtitle">A Shape of {chord}</p>
          <ChordDiagram shape={shape} />
        </div>
        <div>
          <section>
            <h2 id="notes">Notes, low to high</h2>
            <ol className="notes" aria-labelledby="notes">
              {notesInShape(shape).map((note, index) => (
                <li key={index} className={note.interval === 'root' ? 'root' : undefined}>
                  {note.name}
                </li>
              ))}
            </ol>
            <p className="subtitle">The root is highlighted.</p>
          </section>
          <section aria-labelledby="built">
            <h2 id="built">How {chord} is built</h2>
            {explainChord(shape.chord).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {leftOut.map((tone) => (
              <p key={tone.name}>
                This Shape leaves out {tone.name} (the {tone.interval}). It still sounds like{' '}
                {chord}.
              </p>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
