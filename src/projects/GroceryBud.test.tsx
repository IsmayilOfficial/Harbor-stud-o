import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GroceryBud } from './GroceryBud';

const STORAGE_KEY = 'js-basic-projects-grocery-bud-v2';

describe('GroceryBud', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders seeded grocery items and calculates remaining summary accurately', () => {
    render(<GroceryBud />);

    expect(screen.getByText('Sourdough loaf')).toBeInTheDocument();
    expect(screen.getByText('Organic eggs')).toBeInTheDocument();
    expect(screen.getByText('Fresh blueberries')).toBeInTheDocument();
    expect(screen.getByText('Olive oil')).toBeInTheDocument();
    expect(screen.getByText('3 remaining · 16 total units')).toBeInTheDocument();
  });

  it('shows a validation alert when submitting an empty or whitespace item name', async () => {
    const user = userEvent.setup();
    render(<GroceryBud />);

    await user.type(screen.getByLabelText('Grocery item name'), '   ');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByRole('status')).toHaveTextContent('Please enter an item name.');
  });

  it('adds a new item with quantity and category and persists it to localStorage', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<GroceryBud />);

    const nameInput = screen.getByLabelText('Grocery item name');
    const qtyInput = screen.getByLabelText('Quantity');
    const categorySelect = screen.getByLabelText('Category');

    await user.type(nameInput, 'Oat milk');
    fireEvent.change(qtyInput, { target: { value: '3' } });
    await user.selectOptions(categorySelect, 'Beverages');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByRole('status')).toHaveTextContent('Item added to list.');
    expect(screen.getByText('Oat milk')).toBeInTheDocument();
    expect(screen.getByText('4 remaining · 19 total units')).toBeInTheDocument();

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    expect(stored[0]).toMatchObject({
      title: 'Oat milk',
      quantity: 3,
      category: 'Beverages',
      purchased: false,
    });

    // Verify state survives unmount + remount
    unmount();
    render(<GroceryBud />);
    expect(screen.getByText('Oat milk')).toBeInTheDocument();
    expect(screen.getByText('4 remaining · 19 total units')).toBeInTheDocument();
  });

  it('edits an existing item and supports cancelling edit mode', async () => {
    const user = userEvent.setup();
    render(<GroceryBud />);

    await user.click(screen.getByRole('button', { name: 'Edit Sourdough loaf' }));
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel editing' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancel editing' }));
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
    expect(screen.getByLabelText('Grocery item name')).toHaveValue('');

    // Now perform an actual edit
    await user.click(screen.getByRole('button', { name: 'Edit Sourdough loaf' }));
    const nameInput = screen.getByLabelText('Grocery item name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Rye boule');
    await user.selectOptions(screen.getByLabelText('Category'), 'Pantry');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByRole('status')).toHaveTextContent('Item updated.');
    expect(screen.getByText('Rye boule')).toBeInTheDocument();
    expect(screen.queryByText('Sourdough loaf')).not.toBeInTheDocument();
  });

  it('toggles purchased state, adjusts item quantity, and deletes items', async () => {
    const user = userEvent.setup();
    render(<GroceryBud />);

    // Increase & decrease quantity for Sourdough loaf (starts at 1, cannot drop below 1)
    const increaseBtn = screen.getByRole('button', { name: 'Increase quantity for Sourdough loaf' });
    const decreaseBtn = screen.getByRole('button', { name: 'Decrease quantity for Sourdough loaf' });
    const row = increaseBtn.closest('li') as HTMLElement;

    await user.click(increaseBtn);
    expect(within(row).getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3 remaining · 17 total units')).toBeInTheDocument();

    await user.click(decreaseBtn);
    await user.click(decreaseBtn); // stays clamped at 1
    expect(within(row).getByText('1')).toBeInTheDocument();

    // Toggle purchased
    await user.click(within(row).getByRole('button', { name: /^Sourdough loaf/i }));
    expect(screen.getByText('2 remaining · 16 total units')).toBeInTheDocument();

    // Delete item
    await user.click(screen.getByRole('button', { name: 'Delete Olive oil' }));
    expect(screen.queryByText('Olive oil')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Item removed.');
  });

  it('filters by category, clears checked items, and clears all items', async () => {
    const user = userEvent.setup();
    render(<GroceryBud />);

    await user.click(screen.getByRole('button', { name: 'Bakery' }));
    expect(screen.getByText('Sourdough loaf')).toBeInTheDocument();
    expect(screen.queryByText('Organic eggs')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Beverages' }));
    expect(screen.getByText('No items in Beverages.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'All' }));
    await user.click(screen.getByRole('button', { name: 'Clear checked' }));
    expect(screen.queryByText('Fresh blueberries')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Purchased items cleared.');

    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(
      screen.getByText('Your grocery list is empty. Add your first item above.')
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('List cleared.');
  });

  it('copies Markdown checklist to clipboard and exports JSON', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<GroceryBud />);

    await user.click(screen.getByRole('button', { name: 'Copy list' }));
    expect(writeText).toHaveBeenCalledTimes(1);
    const copied = writeText.mock.calls[0][0] as string;
    expect(copied).toContain('- [ ] Sourdough loaf (x1) — Bakery');
    expect(copied).toContain('- [x] Fresh blueberries (x2) — Produce');
    expect(screen.getByRole('status')).toHaveTextContent('Copied Markdown checklist.');

    await user.click(screen.getByRole('button', { name: 'JSON' }));
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Downloaded grocery-list.json.');
  });
});
