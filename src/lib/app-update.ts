export type UpdateResult = 'current' | 'ready' | 'failed';

export async function checkForAppUpdate(): Promise<UpdateResult> {
  if (!('serviceWorker' in navigator)) return 'failed';
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) return 'failed';
    await registration.update();
    const worker = registration.installing;
    if (!worker) return registration.waiting ? 'ready' : 'current';
    return await new Promise(resolve => {
      const settle = () => {
        if (worker.state === 'installing') return;
        worker.removeEventListener('statechange', settle);
        resolve(worker.state === 'redundant' ? 'failed' : 'ready');
      };
      worker.addEventListener('statechange', settle);
      settle();
    });
  } catch {
    return 'failed';
  }
}

export async function installAppUpdate(
  reload = () => {
    window.location.reload();
  },
) {
  const registration = await navigator.serviceWorker.getRegistration();
  const worker = registration?.waiting;
  if (!worker) {
    reload();
    return;
  }
  worker.addEventListener('statechange', () => {
    if (worker.state === 'activated') reload();
  });
  worker.postMessage({ type: 'SKIP_WAITING' });
}
