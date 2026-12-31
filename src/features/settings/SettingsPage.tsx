import { PlaybackSpeedSelector } from '@/components/PlaybackSpeedSelector';
import { useTheme } from '@/components/theme-provider';
import { useToast } from '@/components/toast-provider';
import { clearPracticeHistory } from '@/lib/clear-practice-history';
import { checkForAppUpdate } from '@/lib/app-update';
import { APP_VERSION } from '@/lib/constants';
import { replayTutorial } from '@/lib/useTutorial';
import { useTTS } from '@/hooks/useTTS';
import { db, getOrCreateUserStats } from '@/lib/db';
import { ConfirmDialog } from '@/components/Dialog';
import { Page, PageHeader } from '@/components/Page';
import { card, sectionTitle, segmentedItem, segmentedList } from '@/lib/ui';
import { PaceChoice } from '@/features/guidedStudy/PaceChoice';
import type { CourseDuration } from '@/features/guidedStudy/coursePlan';
import { hasBundledAudio } from '@/lib/bundled-audio';
import { useLiveQuery } from 'dexie-react-hooks';
import { usePWAInstall, usePWAUpdate } from '@/lib/usePWA';
import { ThaiManuscriptIcon as BrainCircuit } from '@/components/ThaiIcons';
import {
  Check,
  ChevronRight,
  Clock,
  Database,
  Download,
  ExternalLink,
  HelpCircle,
  Info,
  Monitor,
  Moon,
  RefreshCw,
  Smartphone,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Theme = 'light' | 'dark' | 'system';

const THEME_OPTIONS: { value: Theme; label: string; icon: React.ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun className="w-4 h-4" /> },
  { value: 'dark', label: 'Dark', icon: <Moon className="w-4 h-4" /> },
  { value: 'system', label: 'System', icon: <Monitor className="w-4 h-4" /> },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${String(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function plural(count: number, noun: string): string {
  return `${String(count)} ${noun}${count === 1 ? '' : 's'}`;
}

const rowClass = 'w-full flex items-center gap-3 p-4 text-left transition-colors hover:bg-muted/50';

function RowContent({
  Icon,
  title,
  detail,
  destructive = false,
  chevron = true,
  children,
}: {
  Icon: ComponentType<{ className?: string }>;
  title: ReactNode;
  detail?: ReactNode;
  destructive?: boolean;
  chevron?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${destructive ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}
      >
        <Icon className="w-5 h-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-sm font-semibold ${destructive ? 'text-destructive' : 'text-foreground'}`}>
          {title}
        </span>
        {detail && <span className="block text-xs text-muted-foreground mt-0.5">{detail}</span>}
      </span>
      {children}
      {chevron && <ChevronRight className="w-4 h-4 shrink-0 text-muted-foreground" />}
    </>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={title} className="space-y-3">
      <h2 className={sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const { canInstall, isInstalled, install } = usePWAInstall();
  const { needRefresh, update: installUpdate } = usePWAUpdate();
  const [updateFound, setUpdateFound] = useState(false);
  const updateReady = needRefresh || updateFound;
  const checkingUpdate = useRef(false);
  const [isResetting, setIsResetting] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showClearHistoryConfirm, setShowClearHistoryConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [storageUsage, setStorageUsage] = useState<{ usage: number; quota: number } | null>(null);
  const [pendingBackup, setPendingBackup] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importButtonRef = useRef<HTMLButtonElement>(null);
  const clearHistoryButtonRef = useRef<HTMLButtonElement>(null);
  const resetButtonRef = useRef<HTMLButtonElement>(null);

  const userStats = useLiveQuery(() => db.userStats.get(1));
  const { speak, stop, isAvailable, isSpeaking } = useTTS('th-TH', userStats?.playbackSpeed ?? 0.8);

  useEffect(() => {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      void navigator.storage.estimate().then(est => {
        setStorageUsage({ usage: est.usage ?? 0, quota: est.quota ?? 0 });
      });
    }
  }, []);

  const handleExportData = useCallback(async () => {
    const id = toast.show('Exporting full backup…', { type: 'loading', persistent: true });
    try {
      const { exportAndDownload } = await import('@/lib/backup-utils');
      await exportAndDownload();
      toast.update(id, { type: 'success', message: 'Backup exported!', persistent: false });
    } catch {
      toast.update(id, { type: 'error', message: 'Export failed', persistent: false });
    }
  }, [toast]);

  const handleImportData = useCallback(
    async (file: File) => {
      const id = toast.show('Restoring backup…', { type: 'loading', persistent: true });
      try {
        const { importBackup } = await import('@/lib/backup-utils');
        const result = await importBackup(file);
        toast.update(id, {
          type: 'success',
          message: 'Backup restored! Reloading…',
          detail: [
            plural(result.deckCount, 'deck'),
            plural(result.cardCount, 'card'),
            plural(result.mediaCount, 'media file'),
          ].join(', '),
          persistent: false,
        });
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } catch (e) {
        toast.update(id, {
          type: 'error',
          message: 'Import failed',
          detail: e instanceof Error ? e.message : 'Invalid .nong file',
          persistent: false,
        });
      }
    },
    [toast],
  );

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPendingBackup(file);
    e.target.value = '';
  }, []);

  const closeImportConfirm = () => {
    setPendingBackup(null);
  };

  const handleClearHistory = useCallback(async () => {
    setIsClearing(true);
    const id = toast.show('Clearing all progress…', { type: 'loading', persistent: true });
    try {
      await clearPracticeHistory();
      setShowClearHistoryConfirm(false);
      toast.update(id, { type: 'success', message: 'All progress cleared', persistent: false });
    } catch {
      toast.update(id, { type: 'error', message: 'Failed to clear progress', persistent: false });
    } finally {
      setIsClearing(false);
    }
  }, [toast]);

  const [savingPace, setSavingPace] = useState(false);
  const handlePace = useCallback(
    async (value: CourseDuration) => {
      setSavingPace(true);
      try {
        await getOrCreateUserStats();
        await db.userStats.update(1, { courseDuration: value });
      } catch {
        toast.show('Your pace could not be saved', { type: 'error', detail: 'Please try again.' });
      } finally {
        setSavingPace(false);
      }
    },
    [toast],
  );

  const handleResetData = useCallback(async () => {
    setIsResetting(true);
    const id = toast.show('Resetting all data…', { type: 'loading', persistent: true });
    try {
      await db.delete();
      toast.update(id, { type: 'success', message: 'All data cleared. Reloading…', persistent: false });
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch {
      toast.update(id, { type: 'error', message: 'Reset failed', persistent: false });
      setIsResetting(false);
    }
  }, [toast]);

  const handleCheckUpdate = useCallback(async () => {
    if (updateReady) {
      installUpdate();
      return;
    }
    if (checkingUpdate.current) return;
    checkingUpdate.current = true;
    const id = toast.show('Checking for updates…', { type: 'loading', persistent: true });
    const result = await checkForAppUpdate();
    checkingUpdate.current = false;
    if (result === 'ready') {
      setUpdateFound(true);
      toast.dismiss(id);
      return;
    }
    const failed = result === 'failed';
    toast.update(id, {
      type: failed ? 'error' : 'success',
      message: failed ? 'Update failed' : 'You have the latest version',
      detail: failed ? 'Check your connection and try again in a few minutes.' : `Version ${APP_VERSION}`,
      persistent: false,
    });
  }, [updateReady, installUpdate, toast]);

  const handleInstall = useCallback(() => {
    if (canInstall) {
      void install();
    } else {
      toast.show("Tap 'Share' then 'Add to Home Screen'", {
        type: 'success',
        detail: 'from your browser menu',
      });
    }
  }, [install, canInstall, toast]);

  const handleStartTutorial = useCallback(() => {
    replayTutorial();
  }, []);

  return (
    <Page>
      <input ref={fileInputRef} type="file" accept=".nong" onChange={handleFileChange} className="hidden" />
      <PageHeader back="/me" title="Settings" />

      <main className="space-y-8">
        <Section id="settings-pace" title="Course pace">
          <div className={`${card} p-5`}>
            <PaceChoice
              value={userStats?.courseDuration === 30 ? 30 : 45}
              onChange={value => void handlePace(value)}
              disabled={savingPace}
            />
          </div>
        </Section>

        <Section title="Appearance and audio">
          <div className={`${card} overflow-hidden divide-y divide-border`}>
            <div className="p-5">
              <p className="text-sm font-semibold text-foreground mb-3">Theme</p>
              <div className={segmentedList} role="group" aria-label="Theme">
                {THEME_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={theme === opt.value}
                    onClick={() => {
                      setTheme(opt.value);
                    }}
                    className={segmentedItem(theme === opt.value)}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div id="settings-audio" className="p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">Playback speed</p>
                  <p className="text-xs text-muted-foreground">Default speed for Thai audio</p>
                </div>
                {userStats && (
                  <PlaybackSpeedSelector
                    currentSpeed={userStats.playbackSpeed}
                    onSpeedChange={speed => void db.userStats.update(1, { playbackSpeed: speed })}
                    size="medium"
                  />
                )}
              </div>
              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => {
                    if (isSpeaking) stop();
                    else speak('สวัสดีค่ะ ขอบคุณค่ะ');
                  }}
                  className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSpeaking ? 'Stop audio' : 'Test Thai audio'}
                </button>
                <p className="text-xs text-muted-foreground" role="status">
                  {isAvailable
                    ? 'Thai audio is ready. Test it at your selected playback speed.'
                    : 'No Thai voice is available on this device. Add a Thai speech voice or try another browser.'}
                </p>
              </div>
            </div>
          </div>
        </Section>

        <Section title="App">
          <div className={`${card} overflow-hidden divide-y divide-border`}>
            {isInstalled ? (
              <div className="flex items-center gap-3 p-4">
                <RowContent Icon={Check} title="App installed" detail="Running as standalone" chevron={false} />
              </div>
            ) : (
              <button type="button" onClick={handleInstall} className={rowClass}>
                <RowContent Icon={Smartphone} title="Install app" detail="Add to your home screen" />
              </button>
            )}
            <button type="button" onClick={() => void handleCheckUpdate()} className={rowClass}>
              <RowContent
                Icon={RefreshCw}
                title={updateReady ? 'Update ready' : 'Check for updates'}
                detail={updateReady ? 'Tap to refresh and start using it' : `v${APP_VERSION}`}
              />
            </button>
            <button type="button" onClick={handleStartTutorial} className={rowClass}>
              <RowContent Icon={HelpCircle} title="Take the tour" detail="A guided walk through the app" />
            </button>
            <Link to="/settings/algorithm" className={rowClass}>
              <RowContent
                Icon={BrainCircuit}
                title="How flashcard scheduling works"
                detail="Spaced repetition (SM-2) in plain words"
              />
            </Link>
          </div>
        </Section>

        <Section id="settings-backup" title="Data">
          <div className={`${card} overflow-hidden divide-y divide-border`}>
            <button type="button" onClick={() => void handleExportData()} className={rowClass}>
              <RowContent
                Icon={Download}
                title="Export full backup"
                detail="Download a .nong backup (data and media)"
              />
            </button>
            <button
              ref={importButtonRef}
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={rowClass}
            >
              <RowContent Icon={Upload} title="Import backup" detail="Restore from a .nong backup file" />
            </button>
            <button
              ref={clearHistoryButtonRef}
              type="button"
              onClick={() => {
                setShowClearHistoryConfirm(true);
              }}
              className={rowClass}
            >
              <RowContent Icon={Clock} title="Clear all progress" detail="Clear course, practice history and rewards" />
            </button>
            <button
              ref={resetButtonRef}
              type="button"
              onClick={() => {
                setShowResetConfirm(true);
              }}
              className={`${rowClass} hover:bg-destructive/5`}
            >
              <RowContent Icon={Trash2} title="Reset all data" detail="Permanently delete everything" destructive />
            </button>
            {storageUsage && (
              <div className="flex items-center gap-3 p-4">
                <RowContent
                  Icon={Database}
                  title="Storage"
                  detail={`${formatBytes(storageUsage.usage)} of ${formatBytes(storageUsage.quota)} used`}
                  chevron={false}
                >
                  <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${String(Math.min((storageUsage.usage / storageUsage.quota) * 100, 100))}%` }}
                    />
                  </div>
                </RowContent>
              </div>
            )}
          </div>
        </Section>

        <Section title="About">
          <div className={`${card} overflow-hidden divide-y divide-border`}>
            <div className="flex items-center gap-3 p-4">
              <RowContent
                Icon={Info}
                title="Nong LiMing"
                chevron={false}
                detail={
                  <>
                    Version {APP_VERSION}
                    {hasBundledAudio() && (
                      <span className="block">Thai audio voiced with ElevenLabs (elevenlabs.io)</span>
                    )}
                  </>
                }
              />
            </div>
            <a
              href="https://github.com/rahidmondal/nong-liming"
              target="_blank"
              rel="noopener noreferrer"
              className={rowClass}
            >
              <RowContent Icon={ExternalLink} title="Source code" detail="View on GitHub" />
            </a>
          </div>
        </Section>
      </main>

      <ConfirmDialog
        open={pendingBackup !== null}
        title={`Replace your data with “${pendingBackup?.name ?? ''}”?`}
        description="Your decks, cards, media files and study history on this device will be deleted. Course progress, practice history, rewards and study settings are replaced too if the backup has them. This cannot be undone, so export a backup first if you want to keep them."
        confirmLabel="Yes, replace my data"
        destructive
        returnFocusRef={importButtonRef}
        onCancel={closeImportConfirm}
        onConfirm={() => {
          const file = pendingBackup;
          closeImportConfirm();
          if (file) void handleImportData(file);
        }}
      />
      <ConfirmDialog
        open={showClearHistoryConfirm}
        title="Clear all progress?"
        description="This clears lessons, item reviews, practice entries, flashcard review history, writing history, words you have learned from flashcards and rewards. Decks, cards, card schedules and preferences stay."
        confirmLabel={isClearing ? 'Clearing…' : 'Yes, clear all progress'}
        destructive
        busy={isClearing}
        returnFocusRef={clearHistoryButtonRef}
        onCancel={() => {
          setShowClearHistoryConfirm(false);
        }}
        onConfirm={() => void handleClearHistory()}
      />
      <ConfirmDialog
        open={showResetConfirm}
        title="Delete everything?"
        description="This deletes all your decks, cards, progress and settings on this device. It cannot be undone."
        confirmLabel={isResetting ? 'Resetting…' : 'Yes, delete everything'}
        destructive
        busy={isResetting}
        returnFocusRef={resetButtonRef}
        onCancel={() => {
          setShowResetConfirm(false);
        }}
        onConfirm={() => void handleResetData()}
      />
    </Page>
  );
}
