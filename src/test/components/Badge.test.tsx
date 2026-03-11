import { render, screen } from '@testing-library/react';
import { Badge } from '../../components/Badge';
import { describe, it, expect } from 'vitest';

describe('Badge', () => {
  it('renders the badge with correct text and color', () => {
    render(<Badge text="High" color="bg-red-500" />);
    
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('applies the correct color class', () => {
    const { container } = render(<Badge text="Medium" color="bg-yellow-500" />);
    
    expect(container.firstChild).toHaveClass('bg-yellow-500');
  });
});