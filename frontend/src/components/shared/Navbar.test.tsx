import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../features/auth/AuthContext';
import { Navbar } from './Navbar';

describe('Navbar', () => {
  it('renders brand, links, and toggles mobile menu', () => {
    const onToggleTheme = vi.fn();
    render(
      <MemoryRouter>
        <AuthProvider>
          <Navbar theme="dark" onToggleTheme={onToggleTheme} />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('EVENTRA')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Events' }).length).toBeGreaterThan(0);

    const menuButton = screen.getByRole('button', { name: /toggle navigation/i });
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  });
});
