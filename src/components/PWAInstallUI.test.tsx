import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallUI';

describe('PWAInstallUI', () => {
  const originalOnLine = navigator.onLine;

  beforeEach(() => {
    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      value: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      value: originalOnLine,
    });
  });

  it('shows OfflineIndicator on offline event and hides when online returns', () => {
    render(<OfflineIndicator />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Offline mode/i);

    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows Install app button after beforeinstallprompt and triggers prompt()', async () => {
    const user = userEvent.setup();
    render(<PWAInstallButton accentColor="#2563EB" />);

    expect(screen.queryByRole('button', { name: /Install app/i })).not.toBeInTheDocument();

    const promptMock = vi.fn().mockResolvedValue(undefined);
    const installEvent = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
    };
    installEvent.prompt = promptMock;
    installEvent.userChoice = Promise.resolve({ outcome: 'accepted' });

    act(() => {
      window.dispatchEvent(installEvent);
    });

    const installBtn = screen.getByRole('button', { name: /Install app/i });
    await user.click(installBtn);

    expect(promptMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: /Install app/i })).not.toBeInTheDocument();
  });
});
