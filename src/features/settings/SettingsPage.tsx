import { PlaybackSpeedSelector } from '@/components/PlaybackSpeedSelector';
import { useTheme } from '@/components/theme-provider';
import { useToast } from '@/components/toast-provider';
import { clearPracticeHistory } from '@/lib/clear-practice-history';
import { checkForAppUpdate } from '@/lib/app-update';
import { APP_VERSION } from '@/lib/constants';
import { replayTutorial } from '@/lib/useTutorial';
import { useTTS } from '@/hooks/useTTS';
import { db, getOrCreateUserStats } from '@/lib/db';
import { BackButton } from '@/components/BackButton';
import { PaceChoice } from '@/features/guidedStudy/PaceChoice';
import type { CourseDuration } from '@/features/guidedStudy/coursePlan';
import { hasBundledAudio } from '@/lib/bundled-audio';
import { useLiveQuery } from 'dexie-react-hooks';
import { usePWAInstall, usePWAUpdate } from '@/lib/usePWA';
import { motion } from 'framer-motion';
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
import { useCallback, useEffect, useRef, useState } from 'react';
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
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
  const [storageUsage, setStorageUsage] = useState<{ usage: number; quota: number } | null>(null);
  const [pendingBackup, setPendingBackup] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importButtonRef = useRef<HTMLButtonElement>(null);
  const importConfirmRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pendingBackup) importConfirmRef.current?.focus();
  }, [pendingBackup]);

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
          detail: `${String(result.deckCount)} decks, ${String(result.cardCount)} cards, ${String(result.mediaCount)} media files`,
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
    importButtonRef.current?.focus();
  };

  const handleClearHistory = useCallback(async () => {
    const id = toast.show('Clearing all progress…', { type: 'loading', persistent: true });
    try {
      await clearPracticeHistory();
      setShowClearHistoryConfirm(false);
      toast.update(id, { type: 'success', message: 'All progress cleared', persistent: false });
    } catch {
      toast.update(id, { type: 'error', message: 'Failed to clear progress', persistent: false });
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

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };

  const item = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-full flex flex-col p-6 max-w-lg mx-auto">
      {/* Hidden file input for import */}
      <input ref={fileInputRef} type="file" accept=".nong" onChange={handleFileChange} className="hidden" />

      {/* Header */}
      <header className="flex items-center gap-3 py-4 mb-6">
        <BackButton fallback="/me" />
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
      </header>

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
        <motion.section id="settings-pace" variants={item}>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">
            Course pace
          </h2>
          <div className="bg-card border border-border rounded-xl p-4">
            <PaceChoice
              value={userStats?.courseDuration === 30 ? 30 : 45}
              onChange={value => void handlePace(value)}
              disabled={savingPace}
            />
          </div>
        </motion.section>

        {/* ── Appearance ── */}
        <motion.section variants={item}>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">Appearance</h2>
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-4">
              <p className="text-sm font-medium text-foreground mb-3">Theme</p>
              <div className="grid grid-cols-3 gap-2">
                {THEME_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setTheme(opt.value);
                    }}
                    className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      theme === opt.value
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            {/* Playback Speed */}
            <div id="settings-audio" className="p-4 border-t border-border">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Playback Speed</p>
                  <p className="text-xs text-muted-foreground">Default speed for text-to-speech</p>
                </div>
                {userStats && (
                  <PlaybackSpeedSelector
                    currentSpeed={userStats.playbackSpeed}
                    onSpeedChange={speed => void db.userStats.update(1, { playbackSpeed: speed })}
                    size="medium"
                  />
                )}
              </div>
              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => {
                    if (isSpeaking) stop();
                    else speak('สวัสดีค่ะ ขอบคุณค่ะ');
                  }}
                  className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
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
        </motion.section>

        {/* ── App ── */}
        <motion.section variants={item}>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">App</h2>
          <div className="bg-card border border-border rounded-xl overflow-hidden divide-y divide-border">
            {/* Install */}
            {!isInstalled && (
              <button
                onClick={handleInstall}
                className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors text-left"
              >
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Smartphone className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Install App</p>
                  <p className="text-xs text-muted-foreground">Add to your home screen</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
            {isInstalled && (
              <div className="flex items-center gap-3 p-4">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <Check className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">App Installed</p>
                  <p className="text-xs text-muted-foreground">Running as standalone</p>
                </div>
              </div>
            )}

            {/* Check Updates */}
            <button
              onClick={() => void handleCheckUpdate()}
              className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors text-left"
            >
              <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg">
                <RefreshCw className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  {updateReady ? 'Update ready' : 'Check for Updates'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {updateReady ? 'Tap to refresh and start using it' : `v${APP_VERSION}`}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>

            {/* Tutorial */}
            <button
              onClick={handleStartTutorial}
              className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors text-left"
            >
              <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg">
                <HelpCircle className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Take the tour</p>
                <p className="text-xs text-muted-foreground">A guided walk through the app</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>

            {/* Spaced Repetition Guide */}
            <Link
              to="/settings/algorithm"
              className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors text-left"
            >
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <BrainCircuit className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">How the Algorithm Works</p>
                <p className="text-xs text-muted-foreground">Understand Spaced Repetition (SM-2)</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </Link>
          </div>
        </motion.section>

        {/* ── Data Management ── */}
        <motion.section id="settings-backup" variants={item}>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">Data</h2>
          <div className="bg-card border border-border rounded-xl overflow-hidden divide-y divide-border">
            {/* Export */}
            <button
              onClick={() => void handleExportData()}
              className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors text-left"
            >
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Download className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Export Full Backup</p>
                <p className="text-xs text-muted-foreground">Download a .nong backup (data + media)</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>

            {/* Import */}
            <button
              ref={importButtonRef}
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors text-left"
            >
              <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg">
                <Upload className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Import Backup</p>
                <p className="text-xs text-muted-foreground">Restore from a .nong backup file</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>

            {pendingBackup && (
              <div
                ref={importConfirmRef}
                tabIndex={-1}
                role="group"
                aria-labelledby="import-confirm-title"
                aria-describedby="import-confirm-detail"
                className="p-4 bg-destructive/5 outline-none"
              >
                <p id="import-confirm-title" className="text-sm font-medium text-foreground break-words">
                  Replace your data with “{pendingBackup.name}”?
                </p>
                <p id="import-confirm-detail" className="text-sm text-muted-foreground mt-2 mb-3">
                  Your decks, cards, media files and study history on this device will be deleted. Course progress,
                  practice history, rewards and study settings are replaced too if the backup has them. This cannot be
                  undone, so export a backup first if you want to keep them.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      closeImportConfirm();
                      void handleImportData(pendingBackup);
                    }}
                    className="flex-1 px-4 py-2 text-sm font-semibold bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors"
                  >
                    Yes, replace my data
                  </button>
                  <button
                    onClick={closeImportConfirm}
                    className="px-4 py-2 text-sm font-medium bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Clear Study History */}
            {!showClearHistoryConfirm ? (
              <button
                onClick={() => {
                  setShowClearHistoryConfirm(true);
                }}
                className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors text-left"
              >
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Clear all progress</p>
                  <p className="text-xs text-muted-foreground">Clear course, practice history & rewards</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            ) : (
              <div className="p-4 bg-purple-500/5">
                <p className="text-sm font-medium text-foreground mb-3">
                  Clear lessons, item reviews, practice entries, flashcard review history, writing history, graduated
                  words and rewards? Decks, cards, card schedules and preferences will stay.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => void handleClearHistory()}
                    className="flex-1 px-4 py-2 text-sm font-semibold bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                  >
                    Yes, clear all progress
                  </button>
                  <button
                    onClick={() => {
                      setShowClearHistoryConfirm(false);
                    }}
                    className="px-4 py-2 text-sm font-medium bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Reset */}
            {!showResetConfirm ? (
              <button
                onClick={() => {
                  setShowResetConfirm(true);
                }}
                className="w-full flex items-center gap-3 p-4 hover:bg-destructive/5 transition-colors text-left"
              >
                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                  <Trash2 className="w-5 h-5 text-destructive" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-destructive">Reset All Data</p>
                  <p className="text-xs text-muted-foreground">Permanently delete all progress</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            ) : (
              <div className="p-4 bg-destructive/5">
                <p className="text-sm font-medium text-foreground mb-3">Are you sure? This cannot be undone.</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => void handleResetData()}
                    disabled={isResetting}
                    className="flex-1 px-4 py-2 text-sm font-semibold bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors disabled:opacity-50"
                  >
                    {isResetting ? 'Resetting…' : 'Yes, delete everything'}
                  </button>
                  <button
                    onClick={() => {
                      setShowResetConfirm(false);
                    }}
                    className="px-4 py-2 text-sm font-medium bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Storage Usage */}
            {storageUsage && (
              <div className="flex items-center gap-3 p-4">
                <div className="p-2 bg-muted rounded-lg">
                  <Database className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Storage</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(storageUsage.usage)} of {formatBytes(storageUsage.quota)} used
                  </p>
                </div>
                <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${String(Math.min((storageUsage.usage / storageUsage.quota) * 100, 100))}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </motion.section>

        {/* ── About ── */}
        <motion.section variants={item}>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">About</h2>
          <div className="bg-card border border-border rounded-xl overflow-hidden divide-y divide-border">
            <div className="flex items-center gap-3 p-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Info className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Nong LiMing</p>
                <p className="text-xs text-muted-foreground">Version {APP_VERSION}</p>
                {hasBundledAudio() && (
                  <p className="text-xs text-muted-foreground">Thai audio voiced with ElevenLabs (elevenlabs.io)</p>
                )}
              </div>
            </div>
            <a
              href="https://github.com/rahidmondal/nong-liming"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="p-2 bg-muted rounded-lg">
                <ExternalLink className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Source Code</p>
                <p className="text-xs text-muted-foreground">View on GitHub</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </a>
          </div>
        </motion.section>
      </motion.div>
    </div>
  );
}
