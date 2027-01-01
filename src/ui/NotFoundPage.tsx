import { Link } from 'react-router';
import { useTitle } from './use-title';

export function NotFoundPage() {
  useTitle('Not found');
  return (
    <>
      <Link className="back" to="/">
        ← All Shapes
      </Link>
      <h1>Not found</h1>
      <p>There is no Shape at this address.</p>
    </>
  );
}
