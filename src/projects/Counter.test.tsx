import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Counter } from './Counter';

describe('Counter', () => {
  it('renders initial zero count and state label', () => {
    render(<Counter />);

    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('Zero')).toBeInTheDocument();
  });

  it('increments, decrements into negative state, and resets to zero', async () => {
    const user = userEvent.setup();
    render(<Counter />);

    const increaseBtn = screen.getByRole('button', { name: /increase/i });
    const decreaseBtn = screen.getByRole('button', { name: /decrease/i });
    const resetBtn = screen.getByRole('button', { name: /reset/i });

    await user.click(increaseBtn);
    await user.click(increaseBtn);
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Positive')).toBeInTheDocument();

    await user.click(decreaseBtn);
    await user.click(decreaseBtn);
    await user.click(decreaseBtn);
    expect(screen.getByText('-1')).toBeInTheDocument();
    expect(screen.getByText('Negative')).toBeInTheDocument();

    await user.click(resetBtn);
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('Zero')).toBeInTheDocument();
  });

  it('applies selected step sizes (±5 and ±10)', async () => {
    const user = userEvent.setup();
    render(<Counter />);

    await user.click(screen.getByRole('button', { name: '±5' }));
    await user.click(screen.getByRole('button', { name: /increase/i }));
    expect(screen.getByText('5')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '±10' }));
    await user.click(screen.getByRole('button', { name: /decrease/i }));
    expect(screen.getByText('-5')).toBeInTheDocument();
  });

  it('supports ArrowUp, ArrowDown, and R keyboard shortcuts when not typing in an input', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <input aria-label="External input" />
        <Counter />
      </div>
    );

    await user.click(screen.getByRole('button', { name: '±5' }));

    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(screen.getByText('5')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'ArrowDown' });
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(screen.getByText('-5')).toBeInTheDocument();

    // Shortcuts must be ignored when dispatched from an input element
    const input = screen.getByLabelText('External input');
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    fireEvent.keyDown(input, { key: 'r' });
    expect(screen.getByText('-5')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'r' });
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
