export async function requestPersistentStorage(): Promise<void> {
  try {
    await (navigator as { storage?: Partial<StorageManager> }).storage?.persist?.();
  } catch {
    return;
  }
}
