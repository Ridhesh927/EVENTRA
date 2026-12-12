import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { HomePage } from './HomePage';

const mockUseAuth = vi.fn();

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('HomePage', () => {
  it('renders hero, featured events, and upcoming events when logged out', () => {
    mockUseAuth.mockReturnValue({ user: null });
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /discover & book unforgettable live experiences/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /featured events/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /upcoming events/i })).toBeInTheDocument();
  });

  it('hides hero banner when user is logged in', () => {
    mockUseAuth.mockReturnValue({ user: { uid: '123', email: 'user@example.com' } });
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(
      screen.queryByRole('heading', { name: /discover & book unforgettable live experiences/i })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /upcoming events/i })).toBeInTheDocument();
  });

  it('filters events by search query', () => {
    mockUseAuth.mockReturnValue({ user: null });
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    const searchInput = screen.getByLabelText(/search events/i);
    fireEvent.change(searchInput, { target: { value: 'TDD' } });

    expect(screen.getAllByText('Full-Stack TDD Summit 2026').length).toBeGreaterThan(0);
    expect(screen.queryByText('Midnight Synthwave Live')).not.toBeInTheDocument();
  });
});
