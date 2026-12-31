import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { importBackup } from '@/lib/backup-utils';
import { SettingsPage } from '../SettingsPage';

const installUpdate = vi.hoisted(() => vi.fn());

vi.mock('@/lib/app-update', () => ({ checkForAppUpdate: () => Promise.resolve('ready') }));
vi.mock('@/lib/backup-utils', () => ({ importBackup: vi.fn(), exportAndDownload: vi.fn() }));
vi.mock('@/lib/db', () => ({ db: {} }));
vi.mock('dexie-react-hooks', () => ({ useLiveQuery: () => undefined }));
vi.mock('@/hooks/useTTS', () => ({ useTTS: () => ({ speak: vi.fn(), stop: vi.fn(), isAvailable: false }) }));
vi.mock('@/lib/usePWA', () => ({
  usePWAInstall: () => ({ install: vi.fn() }),
  usePWAUpdate: () => ({ update: installUpdate }),
}));
vi.mock('@/components/theme-provider', () => ({ useTheme: () => ({ theme: 'light', setTheme: vi.fn() }) }));
vi.mock('@/components/toast-provider', () => ({
  useToast: () => ({ show: vi.fn(), update: vi.fn(), dismiss: vi.fn() }),
}));

describe('backup import confirmation', () => {
  const file = new File(['backup'], 'mine.nong');

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(importBackup).mockRejectedValue(new Error('stop before reload'));
  });

  function chooseFile() {
    const { container } = render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>,
    );
    const input = container.querySelector('input[type="file"]');
    if (!input) throw new Error('File input missing');
    fireEvent.change(input, { target: { files: [file] } });
    return input;
  }

  it('asks in a dialog and keeps the data when the import is cancelled', async () => {
    chooseFile();
    const dialog = screen.getByRole('dialog', { name: 'Replace your data with “mine.nong”?' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Import backup/ })).toHaveFocus();
    await vi.dynamicImportSettled();
    expect(importBackup).not.toHaveBeenCalled();
  });

  it('imports the chosen file only after confirming', async () => {
    chooseFile();
    await vi.dynamicImportSettled();
    expect(importBackup).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, replace my data' }));
    await waitFor(() => {
      expect(importBackup).toHaveBeenCalledExactlyOnceWith(file);
    });
  });
});

describe('app update', () => {
  it('offers a found update and installs it on the next press', async () => {
    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Check for updates/ }));
    const ready = await screen.findByRole('button', { name: /Update ready/ });
    expect(installUpdate).not.toHaveBeenCalled();
    fireEvent.click(ready);
    expect(installUpdate).toHaveBeenCalledOnce();
  });
});
