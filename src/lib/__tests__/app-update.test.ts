import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkForAppUpdate, installAppUpdate } from '../app-update';

class FakeWorker extends EventTarget {
  state = 'installing';
  postMessage = vi.fn();
  finish(state: string) {
    this.state = state;
    this.dispatchEvent(new Event('statechange'));
  }
}

function useRegistration(registration: object | undefined) {
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { getRegistration: () => Promise.resolve(registration) },
  });
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

describe('checkForAppUpdate', () => {
  it.each([
    ['current', { waiting: null }],
    ['ready', { waiting: {} }],
  ])('reports %s when nothing is installing', async (expected, workers) => {
    useRegistration({ ...workers, installing: null, update: () => Promise.resolve() });
    await expect(checkForAppUpdate()).resolves.toBe(expected);
  });

  it.each([
    ['installed', 'ready'],
    ['redundant', 'failed'],
  ])('waits for the download, then turns %s into %s', async (state, expected) => {
    const worker = new FakeWorker();
    const registration: { installing: FakeWorker | null } & Record<string, unknown> = {
      waiting: null,
      installing: null,
      update: () => {
        registration.installing = worker;
        return Promise.resolve();
      },
    };
    useRegistration(registration);
    const settled = vi.fn();
    const result = checkForAppUpdate().then(value => {
      settled();
      return value;
    });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(settled).not.toHaveBeenCalled();
    worker.finish(state);
    await expect(result).resolves.toBe(expected);
  });

  it('reports failed when offline', async () => {
    useRegistration({ waiting: null, installing: null, update: () => Promise.reject(new TypeError('offline')) });
    await expect(checkForAppUpdate()).resolves.toBe('failed');
  });
});

describe('installAppUpdate', () => {
  it('reloads only once the new version is active', async () => {
    const worker = new FakeWorker();
    const reload = vi.fn();
    useRegistration({ waiting: worker });
    await installAppUpdate(reload);
    expect(worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    worker.finish('activating');
    expect(reload).not.toHaveBeenCalled();
    worker.finish('activated');
    expect(reload).toHaveBeenCalledOnce();
  });
});
