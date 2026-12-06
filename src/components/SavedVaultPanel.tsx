import React, { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { STARTER_MODES } from '../data/presets';
import {
  ExportPresetPayload,
  HookBuilderState,
  LibraryEntry,
  SavedVaultHook,
  StudioThemeId,
} from '../types/vault';

interface SavedVaultPanelProps {
  section: 'vault' | 'presets';
  savedHooks: SavedVaultHook[];
  builder: HookBuilderState;
  theme: StudioThemeId;
  customLibrary: LibraryEntry[];
  onLoadHookIntoBuilder: (hook: SavedVaultHook) => void;
  onDeleteHook: (id: string) => void;
  onSaveCurrentHook: () => void;
  onImportPreset: (payload: ExportPresetPayload) => void;
  onSwitchToBuilder: () => void;
}

export const SavedVaultPanel: React.FC<SavedVaultPanelProps> = ({
  section,
  savedHooks,
  builder,
  theme,
  customLibrary,
  onLoadHookIntoBuilder,
  onDeleteHook,
  onSaveCurrentHook,
  onImportPreset,
  onSwitchToBuilder,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleExportJson = () => {
    const payload: ExportPresetPayload = {
      schema: 'handlevault-hook-builder-v1',
      exportedAt: new Date().toISOString(),
      theme,
      builder,
      savedHooks,
      customLibrary,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hook-vault-preset-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ExportPresetPayload;
        if (!parsed || typeof parsed !== 'object' || !parsed.builder) {
          setImportFeedback('Invalid preset file structure.');
          return;
        }
        onImportPreset(parsed);
        setImportFeedback(`Imported preset from ${file.name}.`);
      } catch {
        setImportFeedback('Could not parse JSON preset file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const modeTitle = (id: string) =>
    STARTER_MODES.find((m) => m.id === id)?.shortLabel ?? id;

  if (section === 'presets') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            JSON Presets &amp; Workspace Portability
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Export your active Hook Builder settings, saved vault hooks, and custom 33x library as a portable JSON file.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="studio-surface rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold">Export Studio Preset</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Includes your active starter mode ({modeTitle(builder.mode)}),{' '}
              <span className="font-mono-tabular">{savedHooks.length}</span> saved hooks, and{' '}
              <span className="font-mono-tabular">{customLibrary.length}</span> custom 33x templates.
            </p>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <Download className="w-4 h-4" />
              Download Preset (.json)
            </button>
          </div>

          <div className="studio-surface rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold">Import Preset File</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Restore a saved campaign pack or client hook workspace from any exported HandleVault JSON file.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileImport}
              className="hidden"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <Upload className="w-4 h-4" />
                Choose JSON File
              </button>
              {importFeedback && (
                <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                  {importFeedback}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            Saved Hook Vault
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Stored automatically in your browser’s localStorage across sessions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSaveCurrentHook}
            className="px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            Save Active Hook
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
        </div>
      </div>

      {savedHooks.length === 0 ? (
        <div className="studio-surface rounded-xl p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold">Your Hook Vault is empty</p>
          <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text-muted)' }}>
            Build a hook in the studio and click Save Hook to collect your winning openers for reels, carousels, and launches.
          </p>
          <button
            type="button"
            onClick={onSwitchToBuilder}
            className="px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            Open Hook Builder
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedHooks.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="studio-surface rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div
                    className="flex items-center justify-between gap-2 text-xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <div className="flex items-center gap-2 min-w-0 truncate">
                      <span>{modeTitle(item.mode)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.formatLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteHook(item.id)}
                      aria-label="Remove saved hook"
                      className="p-1.5 rounded-md cursor-pointer shrink-0"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-base font-medium leading-snug">{item.hookText}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    On-screen cue: {item.onScreenText}
                  </p>
                </div>

                <div
                  className="flex items-center justify-between gap-2 pt-3 border-t"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.hookText)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Hook
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onLoadHookIntoBuilder(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    Load in Builder
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
