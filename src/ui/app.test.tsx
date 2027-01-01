import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { routes } from './routes';

function openApp(url = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  return router;
}

const diagram = () => screen.getByRole('img', { name: /chord diagram/i });

describe('browsing Shapes', () => {
  it('lists every built-in Shape', () => {
    openApp();
    expect(within(screen.getByRole('main')).getAllByRole('link')).toHaveLength(32);
  });

  it('puts G open and G barre under the one Chord they share', () => {
    openApp();
    const chord = screen.getByRole('region', { name: 'G major' });
    const links = within(chord).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      expect.stringContaining('G open'),
      expect.stringContaining('G barre'),
    ]);
  });

  it('opens a Shape on its own URL and goes back to the list', async () => {
    const router = openApp();
    await userEvent.click(screen.getByRole('link', { name: 'G barre' }));
    expect(router.state.location.pathname).toBe('/shapes/g-barre-e-shape');
    expect(screen.getByRole('heading', { level: 1, name: 'G barre' })).toBeVisible();
    expect(document.title).toBe('G barre · Guitar Trainer');

    await userEvent.click(screen.getByRole('link', { name: /all shapes/i }));
    expect(router.state.location.pathname).toBe('/');
    expect(document.title).toBe('Guitar Trainer');
  });

  it('says so when a URL matches no Shape', () => {
    openApp('/shapes/h-open');
    expect(screen.getByRole('heading', { name: /not found/i })).toBeVisible();
    expect(screen.getByRole('link', { name: /all shapes/i })).toHaveAttribute('href', '/');
  });
});

describe('a Shape page', () => {
  it('shows the notes from the lowest string to the highest', () => {
    openApp('/shapes/am-open');
    const notes = within(screen.getByRole('list', { name: /notes/i })).getAllByRole('listitem');
    expect(notes.map((note) => note.textContent)).toEqual(['A', 'E', 'A', 'C', 'E']);
  });

  it('explains why a minor Chord is minor', () => {
    openApp('/shapes/am-open');
    const text = screen.getByRole('region', { name: /how a minor is built/i }).textContent;
    expect(text).toContain('A, C and E');
    expect(text).toContain('3 frets above');
    expect(text).toContain('C♯');
  });

  it('explains that a power chord is neither major nor minor', () => {
    openApp('/shapes/a5-open');
    expect(screen.getByText(/neither major nor minor/i)).toBeVisible();
  });

  it('says which Chord note a Shape leaves out', () => {
    openApp('/shapes/c7-open');
    expect(screen.getByText(/leaves out G/)).toBeVisible();
  });
});

describe('chord diagram', () => {
  it('describes every string for screen readers', () => {
    openApp('/shapes/c-open');
    expect(diagram()).toHaveAccessibleName(
      'Chord diagram for C open. String 6 muted. String 5 fret 3, finger 3. ' +
        'String 4 fret 2, finger 2. String 3 open. String 2 fret 1, finger 1. String 1 open.',
    );
  });

  it('draws the 6th string on the left, with open and muted marks and finger numbers', () => {
    openApp('/shapes/c-open');
    const marks = [...diagram().querySelectorAll('text')]
      .map((text) => ({ text: text.textContent, x: Number(text.getAttribute('x')) }))
      .sort((a, b) => a.x - b.x);
    expect(marks.map((mark) => mark.text)).toEqual(['×', '3', '2', '○', '1', '○']);
  });

  it('shows the starting fret up the neck and one barre with its finger', () => {
    openApp('/shapes/g-barre-e-shape');
    const marks = within(diagram());
    expect(marks.getByText('3fr')).toBeVisible();
    expect(marks.getAllByText('1')).toHaveLength(1);
    expect(diagram()).toHaveAccessibleName(/Barre with finger 1 at fret 3, strings 6 to 1\./);
  });

  it('shows no starting fret at the nut', () => {
    openApp('/shapes/f-barre-e-shape');
    expect(within(diagram()).queryByText(/fr$/)).not.toBeInTheDocument();
  });
});
