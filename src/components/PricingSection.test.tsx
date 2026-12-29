import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PricingSection } from './PricingSection';

describe('PricingSection', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('triggers onSelectFree when Starter Kit CTA is clicked and switches currency tabs', async () => {
    const user = userEvent.setup();
    const onSelectFree = vi.fn();
    const onChangeCurrency = vi.fn();

    render(
      <PricingSection
        accentColor="#2563EB"
        currency="USD"
        onChangeCurrency={onChangeCurrency}
        onSelectFree={onSelectFree}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Start free' }));
    expect(onSelectFree).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('tab', { name: /EUR/i }));
    expect(onChangeCurrency).toHaveBeenCalledWith('EUR');
  });

  it('applies HARBOR20 promo code, issues a unique license key, and supports in-app verification & revoke', async () => {
    const user = userEvent.setup();
    render(
      <PricingSection
        accentColor="#2563EB"
        currency="USD"
        onChangeCurrency={vi.fn()}
        onSelectFree={vi.fn()}
      />
    );

    // Open Pro checkout modal ($49)
    await user.click(screen.getByRole('button', { name: /Buy Pro/i }));
    const dialog = screen.getByRole('dialog');

    await user.type(within(dialog).getByLabelText('Full name'), 'Ismayil Tahmazov');
    await user.type(within(dialog).getByLabelText('Delivery email'), 'ismayil@harbor.dev');

    // Invalid promo shows error
    const promoInput = within(dialog).getByPlaceholderText('HARBOR20');
    await user.type(promoInput, 'BADCODE');
    await user.click(within(dialog).getByRole('button', { name: 'Apply' }));
    expect(within(dialog).getByText(/Invalid code/i)).toBeInTheDocument();

    // Valid HARBOR20 promo applies 20% off ($49 -> $39.20)
    await user.clear(promoInput);
    await user.type(promoInput, 'harbor20');
    await user.click(within(dialog).getByRole('button', { name: 'Apply' }));
    expect(within(dialog).getByText(/20% discount applied/i)).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /Complete demo order — \$39\.20 USD/i })).toBeInTheDocument();

    // Submit demo order
    await user.click(within(dialog).getByRole('button', { name: /Complete demo order/i }));
    expect(within(dialog).getByText('License ready')).toBeInTheDocument();

    const keyMatch = within(dialog).getByText(/^HS-PRO-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    const issuedKey = keyMatch.textContent ?? '';
    expect(issuedKey).toMatch(/^HS-PRO-/);

    await user.click(within(dialog).getByRole('button', { name: 'Close' }));

    // License verifier automatically displays active verification and supports revoking
    expect(screen.getByText('Verified active Pro License')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Simulate revoke' }));
    expect(screen.getByText('Revoked Pro License')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reactivate' }));
    expect(screen.getByText('Verified active Pro License')).toBeInTheDocument();

    // Unknown key reports no match
    const verifyInput = screen.getByLabelText('License key to verify');
    await user.clear(verifyInput);
    await user.type(verifyInput, 'HS-PRO-0000-0000-0000');
    await user.click(screen.getByRole('button', { name: 'Verify key' }));
    expect(screen.getByText(/No saved local license matches/i)).toBeInTheDocument();
  });

  it('triggers live FX sync, auto-sync toggle, and opens the printable invoice modal', async () => {
    const user = userEvent.setup();
    const onRequestSyncLiveFx = vi.fn();
    const onToggleAutoSyncFx = vi.fn();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined);

    render(
      <PricingSection
        accentColor="#2563EB"
        currency="USD"
        onChangeCurrency={vi.fn()}
        onSelectFree={vi.fn()}
        onRequestSyncLiveFx={onRequestSyncLiveFx}
        onToggleAutoSyncFx={onToggleAutoSyncFx}
        autoSyncFx={false}
      />
    );

    await user.click(screen.getByRole('button', { name: /Sync live FX/i }));
    expect(onRequestSyncLiveFx).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('checkbox', { name: /Auto-sync live FX/i }));
    expect(onToggleAutoSyncFx).toHaveBeenCalledTimes(1);

    // Complete an order and open its printable invoice
    await user.click(screen.getByRole('button', { name: /Buy Pro/i }));
    const checkoutDialog = screen.getByRole('dialog');
    await user.type(within(checkoutDialog).getByLabelText('Full name'), 'Samira Aliyeva');
    await user.type(within(checkoutDialog).getByLabelText('Delivery email'), 'samira@harbor.dev');
    await user.click(within(checkoutDialog).getByRole('button', { name: /Complete demo order/i }));

    await user.click(within(checkoutDialog).getByRole('button', { name: /Printable invoice/i }));

    const invoiceDialog = screen.getByRole('dialog', { name: /^HS-/i });
    expect(within(invoiceDialog).getByText('Samira Aliyeva')).toBeInTheDocument();
    expect(within(invoiceDialog).getByRole('button', { name: /Download HTML/i })).toBeInTheDocument();

    await user.click(within(invoiceDialog).getByRole('button', { name: /Print \/ Save PDF/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    printSpy.mockRestore();
  });
});
