import { Dialog } from '@/components/Dialog';
import { useToast } from '@/components/toast-provider';
import type { ParsedApkg } from '@/lib/apkg-parser';
import { FileUp, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface ImportDialogProps {
  open: boolean;
  onClose: () => void;
}

type ImportStep = 'select' | 'parsing' | 'preview' | 'error';

import { describeImportProgress, importApkgToDb } from '@/lib/import-utils';

const runImport = importApkgToDb;

export function ImportDialog({ open, onClose }: ImportDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<ImportStep>('select');
  const [parsedResult, setParsedResult] = useState<ParsedApkg | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const toast = useToast();
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && !bodyRef.current?.contains(document.activeElement)) bodyRef.current?.focus();
  }, [open, step]);

  const resetState = () => {
    setStep('select');
    setParsedResult(null);
    setErrorMessage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStep('parsing');
    try {
      const { parseApkgFile } = await import('@/lib/apkg-parser');
      const result = await parseApkgFile(file);
      if (result.decks.length === 0) {
        setErrorMessage('No cards found in this .apkg file.');
        setStep('error');
        return;
      }
      setParsedResult(result);
      setStep('preview');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to parse .apkg file.';
      setErrorMessage(message);
      setStep('error');
    }
  };

  const handleImport = () => {
    if (!parsedResult) return;

    const totalNotes = parsedResult.decks.reduce((sum, d) => sum + d.notes.length, 0);
    const deckCount = parsedResult.decks.length;

    handleClose();

    const toastId = toast.show('Importing cards…', {
      type: 'loading',
      detail: describeImportProgress({ stage: 'cards', done: 0, total: totalNotes }),
      persistent: true,
      id: 'import-progress',
    });

    void runImport(parsedResult, progress => {
      toast.update(toastId, { detail: describeImportProgress(progress) });
    })
      .then((importedCount: number) => {
        toast.update(toastId, {
          type: 'success',
          message: 'Import complete!',
          detail: `${String(importedCount)} cards across ${String(deckCount)} deck${deckCount > 1 ? 's' : ''}`,
          persistent: false,
        });
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Import failed';
        toast.update(toastId, {
          type: 'error',
          message: 'Import failed',
          detail: message,
          persistent: false,
        });
      });
  };

  const totalNotes = parsedResult?.decks.reduce((sum, d) => sum + d.notes.length, 0) ?? 0;
  const totalModels = parsedResult?.models.length ?? 0;

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".apkg"
        onChange={e => void handleFileSelect(e)}
        className="hidden"
        id="apkg-file-input"
      />
      <Dialog open={open} onClose={handleClose} title="Import .apkg">
        <div ref={bodyRef} tabIndex={-1} className="outline-none">
          {step === 'select' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Select an Anki deck file (.apkg) to import your flashcards.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex flex-col items-center gap-3 p-8 border-2 border-dashed border-input rounded-xl cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
              >
                <FileUp className="w-10 h-10 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Click to select .apkg file</span>
                <span className="text-xs text-muted-foreground">Supports Anki 2.x deck files</span>
              </button>
            </div>
          )}

          {step === 'parsing' && (
            <div className="flex flex-col items-center gap-4 py-8">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">Parsing deck file...</p>
            </div>
          )}

          {step === 'preview' && parsedResult && (
            <div className="space-y-4">
              <div className="bg-background rounded-xl border border-input p-4 space-y-2">
                <p className="text-sm font-medium text-foreground">Found:</p>
                {parsedResult.decks.map((deck, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-foreground truncate mr-2">{deck.name}</span>
                    <span className="text-muted-foreground whitespace-nowrap">{deck.notes.length} notes</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-border space-y-1">
                  <div className="flex justify-between text-sm font-medium">
                    <span>Total Notes</span>
                    <span className="text-primary">{totalNotes}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Note Types</span>
                    <span>{totalModels}</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                Import will run in the background — you can continue using the app.
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 px-4 py-3 bg-muted text-foreground rounded-xl font-medium hover:bg-muted/80 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImport}
                  className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-xl font-medium shadow-md hover:shadow-lg transition-all"
                >
                  Import {totalNotes} Notes
                </button>
              </div>
            </div>
          )}

          {step === 'error' && (
            <div className="space-y-4 text-center py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-destructive/20 flex items-center justify-center">
                <span className="text-3xl">❌</span>
              </div>
              <div>
                <p className="font-semibold text-foreground">Import Failed</p>
                <p className="text-sm text-muted-foreground mt-1">{errorMessage}</p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 px-4 py-3 bg-muted text-foreground rounded-xl font-medium hover:bg-muted/80 transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={resetState}
                  className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-xl font-medium shadow-md hover:shadow-lg transition-all"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}
        </div>
      </Dialog>
    </>
  );
}
