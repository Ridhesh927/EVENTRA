import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders children and handles click', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Book Now</Button>);

    const btn = screen.getByRole('button', { name: 'Book Now' });
    fireEvent.click(btn);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disables button when isLoading is true', () => {
    render(<Button isLoading>Submitting</Button>);

    const btn = screen.getByRole('button', { name: /submitting/i });
    expect(btn).toBeDisabled();
  });
});
