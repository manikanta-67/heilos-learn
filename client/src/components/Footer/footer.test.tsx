import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Footer from '.';

describe('<Footer />', () => {
  it('renders HEILOS Learn project and team links', () => {
    render(<Footer />);

    expect(
      screen.getByText(/A developer learning platform/)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'heilos.service.tech@gmail.com' })
    ).toHaveAttribute('href', 'mailto:heilos.service.tech@gmail.com');
    expect(screen.getByRole('link', { name: 'Curriculum' })).toHaveAttribute(
      'href',
      '/learn'
    );
    expect(
      screen.getByRole('link', { name: 'Learning Sprint Studio' })
    ).toHaveAttribute('href', '/study-planner');
    expect(screen.getByRole('link', { name: 'K. Anirudh' })).toHaveAttribute(
      'href',
      'https://github.com/andykthebest-cmyk'
    );
  });
});
