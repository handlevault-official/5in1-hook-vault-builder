import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Palette,
  RotateCcw,
} from 'lucide-react';
import { DeskCompanions } from './components/DeskCompanions';
import { Libraries33xPanel } from './components/Libraries33xPanel';
import { SavedVaultPanel } from './components/SavedVaultPanel';
import { DEFAULT_CUSTOM_FEATURES } from './data/libraries33x';
import {
  ANGLE_OPTIONS,
  FORMAT_VARIATION_OPTIONS,
  STARTER_MODES,
  TONE_INTENSITY_OPTIONS,
} from './data/presets';
import {
  ExportPresetPayload,
  HookBuilderState,
  LibraryEntry,
  OutputTab,
  SavedVaultHook,
  StarterModeId,
  StudioThemeId,
} from './types/vault';
import {
  generateAbPack,
  generateCaptionOutput,
  generateHookVariations,
  generateVoiceoverPairs,
} from './utils/hookEngine';

type AppSection = 'builder' | 'libraries' | 'vault' | 'presets';

const STORAGE_KEY = 'handlevault_hook_builder_v1';

const THEMES: Array<{ id: StudioThemeId; label: string; dark: boolean }> = [
  { id: 'paper-light', label: 'Paper Studio', dark: false },
  { id: 'ink-dark', label: 'Ink Slate', dark: true },
  { id: 'editorial-stone', label: 'Editorial Stone', dark: false },
  { id: 'midnight-press', label: 'Midnight Press', dark: true },
];

const OUTPUT_TABS: Array<{ id: OutputTab; label: string }> = [
  { id: 'variations', label: 'Hook Variations' },
  { id: 'voiceover', label: 'Voiceover + Text' },
  { id: 'caption', label: 'DM / Caption Hook' },
  { id: 'ab-pack', label: 'A/B Hook Pack' },
];

interface StoredWorkspace {
  theme: StudioThemeId;
  builder: HookBuilderState;
  savedHooks: SavedVaultHook[];
  customLibrary: LibraryEntry[];
}

function loadInitialWorkspace(): StoredWorkspace {
  const fallback: StoredWorkspace = {
    theme: 'paper-light',
    builder: STARTER_MODES[0].defaultState,
    savedHooks: [],
    customLibrary: DEFAULT_CUSTOM_FEATURES,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredWorkspace>;
    return {
      theme: parsed.theme ?? fallback.theme,
      builder: parsed.builder ? { ...fallback.builder, ...parsed.builder } : fallback.builder,
      savedHooks: Array.isArray(parsed.savedHooks) ? parsed.savedHooks : fallback.savedHooks,
      customLibrary:
        Array.isArray(parsed.customLibrary) && parsed.customLibrary.length > 0
          ? parsed.customLibrary
          : fallback.customLibrary,
    };
  } catch {
    return fallback;
  }
}

export function App() {
  const initial = useMemo(() => loadInitialWorkspace(), []);

  const [activeSection, setActiveSection] = useState<AppSection>('builder');
  const [theme, setTheme] = useState<StudioThemeId>(initial.theme);
  const [builder, setBuilder] = useState<HookBuilderState>(initial.builder);
  const [outputTab, setOutputTab] = useState<OutputTab>('variations');
  const [savedHooks, setSavedHooks] = useState<SavedVaultHook[]>(initial.savedHooks);
  const [customLibrary, setCustomLibrary] = useState<LibraryEntry[]>(initial.customLibrary);
  const [presetIndexByMode, setPresetIndexByMode] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  // Sync studio theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-studio-theme', theme);
    const isDark = THEMES.find((t) => t.id === theme)?.dark ?? false;
    root.classList.toggle('dark', isDark);
  }, [theme]);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      const payload: StoredWorkspace = {
        theme,
        builder,
        savedHooks,
        customLibrary,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [theme, builder, savedHooks, customLibrary]);

  const activeModeConfig = useMemo(
    () => STARTER_MODES.find((m) => m.id === builder.mode) ?? STARTER_MODES[0],
    [builder.mode]
  );

  const hookVariations = useMemo(() => generateHookVariations(builder), [builder]);
  const voiceoverPairs = useMemo(() => generateVoiceoverPairs(builder), [builder]);
  const captionOutput = useMemo(() => generateCaptionOutput(builder), [builder]);
  const abPack = useMemo(() => generateAbPack(builder), [builder]);

  const primaryHook = hookVariations[0];

  const handleModeSwitch = (modeId: StarterModeId) => {
    const modeCfg = STARTER_MODES.find((m) => m.id === modeId);
    if (!modeCfg) return;
    setBuilder(modeCfg.defaultState);
  };

  const handleApplyQuickPreset = (index: number) => {
    const preset = activeModeConfig.quickPresets[index];
    if (!preset) return;
    setBuilder((prev) => ({
      ...prev,
      ...preset.state,
    }));
  };

  const handleShufflePreset = () => {
    const currentIdx = presetIndexByMode[builder.mode] ?? 0;
    const nextIdx = (currentIdx + 1) % activeModeConfig.quickPresets.length;
    setPresetIndexByMode((prev) => ({ ...prev, [builder.mode]: nextIdx }));
    handleApplyQuickPreset(nextIdx);
  };

  const handleFlipAngle = () => {
    const currentIdx = ANGLE_OPTIONS.findIndex((a) => a.id === builder.angle);
    const nextAngle = ANGLE_OPTIONS[(currentIdx + 1) % ANGLE_OPTIONS.length].id;
    setBuilder((prev) => ({ ...prev, angle: nextAngle }));
  };

  const copyWithFeedback = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const formatPackForCopy = (): string => {
    if (outputTab === 'variations') {
      return hookVariations
        .map((h, i) => `${i + 1}. [${h.label}] ${h.text}`)
        .join('\n\n');
    }
    if (outputTab === 'voiceover') {
      return voiceoverPairs
        .map(
          (v) =>
            `${v.label}\nVO: ${v.spokenVo}\nOn-Screen: ${v.onScreenText}\nVisual: ${v.visualCue}`
        )
        .join('\n\n---\n\n');
    }
    if (outputTab === 'caption') {
      return `${captionOutput.captionHook}\n\n${captionOutput.captionBody}\n\n${captionOutput.ctaLine}\n\nDM Opener:\n${captionOutput.dmOpener}`;
    }
    return abPack
      .map(
        (v) =>
          `Variant ${v.slot} (${v.angleLabel})\nHook: ${v.hookText}\nHypothesis: ${v.hypothesis}`
      )
      .join('\n\n');
  };

  const handleDownloadTxt = () => {
    const content = formatPackForCopy();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hook-pack-${builder.mode}-${outputTab}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveHook = (customText?: string, formatLabel?: string) => {
    const hookText = customText ?? primaryHook.text;
    const entry: SavedVaultHook = {
      id: `hook-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      mode: builder.mode,
      angle: builder.angle,
      topic: builder.topic,
      hookText,
      onScreenText: voiceoverPairs[0]?.onScreenText ?? builder.topic,
      formatLabel:
        formatLabel ??
        (ANGLE_OPTIONS.find((a) => a.id === builder.angle)?.label ?? builder.angle),
    };
    setSavedHooks((prev) => [entry, ...prev]);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const handleApplyLibraryEntry = (entry: LibraryEntry) => {
    if (entry.suggestedAngle) {
      setBuilder((prev) => ({
        ...prev,
        angle: entry.suggestedAngle ?? prev.angle,
      }));
    }
    setActiveSection('builder');
  };

  const handleAddCustomLibraryEntry = (
    item: Omit<LibraryEntry, 'id' | 'index' | 'collection'>
  ) => {
    setCustomLibrary((prev) => {
      if (prev.length >= 33) return prev;
      return [
        ...prev,
        {
          ...item,
          id: `cust-${Date.now()}`,
          index: prev.length + 1,
          collection: 'custom',
        },
      ];
    });
  };

  const handleDeleteCustomLibraryEntry = (id: string) => {
    setCustomLibrary((prev) =>
      prev
        .filter((item) => item.id !== id)
        .map((item, idx) => ({ ...item, index: idx + 1 }))
    );
  };

  const handleImportPreset = (payload: ExportPresetPayload) => {
    if (payload.builder) {
      setBuilder((prev) => ({ ...prev, ...payload.builder }));
    }
    if (payload.theme) {
      setTheme(payload.theme);
    }
    if (Array.isArray(payload.savedHooks)) {
      setSavedHooks(payload.savedHooks);
    }
    if (Array.isArray(payload.customLibrary) && payload.customLibrary.length > 0) {
      setCustomLibrary(payload.customLibrary);
    }
  };

  const handleLoadSavedHook = (hook: SavedVaultHook) => {
    setBuilder((prev) => ({
      ...prev,
      mode: hook.mode,
      angle: hook.angle,
      topic: hook.topic,
    }));
    setActiveSection('builder');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header
        className="border-b sticky top-0 z-30 backdrop-blur-sm"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#builder"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('builder');
            }}
            className="font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            5-in-1 Hook Vault Builder
          </a>

          <nav
            aria-label="Primary studio sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {(
              [
                ['builder', 'Builder'],
                ['libraries', '33x Libraries'],
                ['vault', `Saved Vault (${savedHooks.length})`],
                ['presets', 'Presets'],
              ] as Array<[AppSection, string]>
            ).map(([id, label]) => {
              const active = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  className="py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSaveHook()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              {savedToast ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  Save Hook
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile single-row sub-nav */}
        <div
          className="flex md:hidden items-center gap-2 px-4 py-2 border-t overflow-x-auto"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          {(
            [
              ['builder', 'Builder'],
              ['libraries', '33x Libraries'],
              ['vault', `Vault (${savedHooks.length})`],
              ['presets', 'Presets'],
            ] as Array<[AppSection, string]>
          ).map(([id, label]) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Workspace Toolbar: 5-in-1 Starter Modes + Global Studio Theme Switcher */}
      <div
        className="border-b"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {STARTER_MODES.map((mode) => {
              const active = builder.mode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    handleModeSwitch(mode.id);
                    if (activeSection !== 'builder') setActiveSection('builder');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    border: active
                      ? '1px solid var(--border-hairline)'
                      : '1px solid transparent',
                  }}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Palette className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
            <label htmlFor="studio-theme-select" className="text-xs font-medium shrink-0" style={{ color: 'var(--text-muted)' }}>
              Theme
            </label>
            <select
              id="studio-theme-select"
              value={theme}
              onChange={(e) => setTheme(e.target.value as StudioThemeId)}
              className="studio-input rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer"
            >
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeSection === 'builder' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                  {activeModeConfig.label} Studio
                </h1>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {activeModeConfig.summary}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Starter presets:
                </span>
                {activeModeConfig.quickPresets.map((preset, idx) => (
                  <button
                    key={preset.title}
                    type="button"
                    onClick={() => handleApplyQuickPreset(idx)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Hook & Angle Builder + Desk Companions */}
              <div className="lg:col-span-5 space-y-6">
                <section
                  aria-label="Hook and Angle Builder"
                  className="studio-surface rounded-xl p-5 sm:p-6 space-y-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-base font-semibold">
                      Hook &amp; Angle Builder
                    </h2>
                    <button
                      type="button"
                      onClick={() => setBuilder(activeModeConfig.defaultState)}
                      className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset Mode
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="input-topic"
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Core Topic or Offer
                      </label>
                      <input
                        id="input-topic"
                        type="text"
                        value={builder.topic}
                        onChange={(e) =>
                          setBuilder((prev) => ({ ...prev, topic: e.target.value }))
                        }
                        placeholder="e.g. 3-second retention editing"
                        className="studio-input w-full rounded-lg px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="input-viewer"
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Target Viewer
                      </label>
                      <input
                        id="input-viewer"
                        type="text"
                        value={builder.targetViewer}
                        onChange={(e) =>
                          setBuilder((prev) => ({ ...prev, targetViewer: e.target.value }))
                        }
                        placeholder="e.g. solo creators posting 3x a week"
                        className="studio-input w-full rounded-lg px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <span
                        className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Psychological Angle
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {ANGLE_OPTIONS.map((opt) => {
                          const active = builder.angle === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setBuilder((prev) => ({ ...prev, angle: opt.id }))
                              }
                              className="text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                              style={{
                                backgroundColor: active
                                  ? 'var(--accent-soft)'
                                  : 'var(--bg-subtle)',
                                color: active ? 'var(--accent)' : 'var(--text-primary)',
                                border: active
                                  ? '1px solid var(--accent)'
                                  : '1px solid transparent',
                              }}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="input-payoff"
                          className="block text-xs font-semibold mb-1.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Payoff Promise
                        </label>
                        <input
                          id="input-payoff"
                          type="text"
                          value={builder.payoff}
                          onChange={(e) =>
                            setBuilder((prev) => ({ ...prev, payoff: e.target.value }))
                          }
                          placeholder="e.g. double watch time"
                          className="studio-input w-full rounded-lg px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="input-timeframe"
                          className="block text-xs font-semibold mb-1.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Timeframe / Constraint
                        </label>
                        <input
                          id="input-timeframe"
                          type="text"
                          value={builder.timeframe}
                          onChange={(e) =>
                            setBuilder((prev) => ({ ...prev, timeframe: e.target.value }))
                          }
                          placeholder="e.g. under 10 minutes"
                          className="studio-input w-full rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="select-format-var"
                          className="block text-xs font-semibold mb-1.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Opener Style
                        </label>
                        <select
                          id="select-format-var"
                          value={builder.formatVariation}
                          onChange={(e) =>
                            setBuilder((prev) => ({
                              ...prev,
                              formatVariation: e.target
                                .value as HookBuilderState['formatVariation'],
                            }))
                          }
                          className="studio-input w-full rounded-lg px-3 py-2 text-sm cursor-pointer"
                        >
                          {FORMAT_VARIATION_OPTIONS.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="select-intensity"
                          className="block text-xs font-semibold mb-1.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Delivery Tone
                        </label>
                        <select
                          id="select-intensity"
                          value={builder.intensity}
                          onChange={(e) =>
                            setBuilder((prev) => ({
                              ...prev,
                              intensity: e.target.value as HookBuilderState['intensity'],
                            }))
                          }
                          className="studio-input w-full rounded-lg px-3 py-2 text-sm cursor-pointer"
                        >
                          {TONE_INTENSITY_OPTIONS.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </section>

                <DeskCompanions
                  primaryHookText={primaryHook.text}
                  wordCount={primaryHook.wordCount}
                  estimatedSeconds={primaryHook.estimatedSeconds}
                  tightened={builder.tightened}
                  onToggleTighten={() =>
                    setBuilder((prev) => ({ ...prev, tightened: !prev.tightened }))
                  }
                  onFlipAngle={handleFlipAngle}
                  onShufflePreset={handleShufflePreset}
                />
              </div>

              {/* Right Column: Multi-Format Live Output */}
              <div className="lg:col-span-7">
                <section
                  aria-label="Multi-Format Live Output"
                  className="studio-surface rounded-xl p-5 sm:p-6 space-y-5"
                >
                  <div
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <div
                      className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      {OUTPUT_TABS.map((tab) => {
                        const active = outputTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setOutputTab(tab.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            style={{
                              backgroundColor: active
                                ? 'var(--bg-surface)'
                                : 'transparent',
                              color: active
                                ? 'var(--text-primary)'
                                : 'var(--text-muted)',
                            }}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => copyWithFeedback('pack', formatPackForCopy())}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {copiedId === 'pack' ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Copied Pack
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy Pack
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadTxt}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <Download className="w-3.5 h-3.5" />
                        .txt
                      </button>
                    </div>
                  </div>

                  {/* Output 1: Hook Variations List */}
                  {outputTab === 'variations' && (
                    <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                      {hookVariations.map((item, idx) => {
                        const isCopied = copiedId === item.id;
                        return (
                          <div
                            key={item.id}
                            className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                          >
                            <div className="space-y-1.5 min-w-0">
                              <div
                                className="flex items-center gap-2 text-xs"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                <span className="font-mono-tabular font-semibold">
                                  0{idx + 1}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{item.label}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">
                                  {item.wordCount} words ({item.estimatedSeconds}s)
                                </span>
                              </div>
                              <p className="text-base font-medium leading-snug">
                                {item.text}
                              </p>
                              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                {item.deliveryNote}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => copyWithFeedback(item.id, item.text)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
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
                                    Copy
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveHook(item.text, item.label)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                                style={{
                                  backgroundColor: 'var(--accent-soft)',
                                  color: 'var(--accent)',
                                }}
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Output 2: Voiceover + On-Screen Text */}
                  {outputTab === 'voiceover' && (
                    <div className="space-y-4">
                      {voiceoverPairs.map((pair) => {
                        const combined = `VO: ${pair.spokenVo}\nOn-Screen: ${pair.onScreenText}\nShot Cue: ${pair.visualCue}`;
                        const isCopied = copiedId === pair.id;
                        return (
                          <div
                            key={pair.id}
                            className="rounded-xl p-4 space-y-3"
                            style={{
                              backgroundColor: 'var(--bg-canvas)',
                              border: '1px solid var(--border-hairline)',
                            }}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div
                                className="flex items-center gap-2 text-xs"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                <span className="font-semibold">{pair.label}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">
                                  {pair.estimatedSeconds}s spoken
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => copyWithFeedback(pair.id, combined)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                                style={{
                                  backgroundColor: 'var(--bg-surface)',
                                  color: 'var(--text-primary)',
                                  border: '1px solid var(--border-hairline)',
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
                                    Copy Take
                                  </>
                                )}
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                              <div className="md:col-span-2 space-y-1">
                                <span
                                  className="text-xs font-medium"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  Spoken Voiceover (0–3s)
                                </span>
                                <p className="text-sm font-medium leading-relaxed">
                                  {pair.spokenVo}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <span
                                  className="text-xs font-medium"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  On-Screen Text Overlay
                                </span>
                                <p
                                  className="font-display text-sm font-bold"
                                  style={{ color: 'var(--accent)' }}
                                >
                                  {pair.onScreenText}
                                </p>
                              </div>
                            </div>

                            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                              Visual direction: {pair.visualCue}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Output 3: Short DM / Caption Hook */}
                  {outputTab === 'caption' && (
                    <div className="space-y-5">
                      <div
                        className="rounded-xl p-4 space-y-3"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-xs font-semibold"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            Social Post / Reel Caption
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyWithFeedback(
                                'caption-full',
                                `${captionOutput.captionHook}\n\n${captionOutput.captionBody}\n\n${captionOutput.ctaLine}`
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--text-primary)',
                              border: '1px solid var(--border-hairline)',
                            }}
                          >
                            {copiedId === 'caption-full' ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy Caption
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-base font-semibold leading-snug">
                          {captionOutput.captionHook}
                        </p>
                        <p
                          className="text-sm whitespace-pre-line leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {captionOutput.captionBody}
                        </p>
                        <p className="text-sm font-medium" style={{ color: 'var(--accent)' }}>
                          {captionOutput.ctaLine}
                        </p>
                      </div>

                      <div
                        className="rounded-xl p-4 space-y-3"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-xs font-semibold"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            Short 1-on-1 DM Opener
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyWithFeedback('dm-opener', captionOutput.dmOpener)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--text-primary)',
                              border: '1px solid var(--border-hairline)',
                            }}
                          >
                            {copiedId === 'dm-opener' ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy DM
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-sm leading-relaxed">{captionOutput.dmOpener}</p>
                      </div>
                    </div>
                  )}

                  {/* Output 4: A/B Hook Pack */}
                  {outputTab === 'ab-pack' && (
                    <div className="space-y-4">
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Record the same core body script once, then swap these three opening lines to isolate which psychological angle retains viewers best.
                      </p>
                      <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                        {abPack.map((variant) => {
                          const key = `ab-${variant.slot}`;
                          const isCopied = copiedId === key;
                          return (
                            <div key={variant.slot} className="py-4 first:pt-1 last:pb-1 space-y-2">
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 text-xs">
                                  <span
                                    className="font-mono-tabular font-bold"
                                    style={{ color: 'var(--accent)' }}
                                  >
                                    Variant {variant.slot}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span style={{ color: 'var(--text-muted)' }}>
                                    {variant.angleLabel}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => copyWithFeedback(key, variant.hookText)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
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
                                      Copy
                                    </>
                                  )}
                                </button>
                              </div>
                              <p className="text-base font-medium leading-snug">
                                {variant.hookText}
                              </p>
                              <div
                                className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs"
                                style={{ color: 'var(--text-secondary)' }}
                              >
                                <span>{variant.hypothesis}</span>
                                <span className="hidden sm:inline" aria-hidden="true">
                                  ·
                                </span>
                                <span style={{ color: 'var(--text-muted)' }}>
                                  {variant.retentionCue}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'libraries' && (
          <Libraries33xPanel
            builder={builder}
            customLibrary={customLibrary}
            onApplyTemplate={handleApplyLibraryEntry}
            onAddCustomEntry={handleAddCustomLibraryEntry}
            onDeleteCustomEntry={handleDeleteCustomLibraryEntry}
          />
        )}

        {(activeSection === 'vault' || activeSection === 'presets') && (
          <SavedVaultPanel
            section={activeSection}
            savedHooks={savedHooks}
            builder={builder}
            theme={theme}
            customLibrary={customLibrary}
            onLoadHookIntoBuilder={handleLoadSavedHook}
            onDeleteHook={(id) =>
              setSavedHooks((prev) => prev.filter((item) => item.id !== id))
            }
            onSaveCurrentHook={() => handleSaveHook()}
            onImportPreset={handleImportPreset}
            onSwitchToBuilder={() => setActiveSection('builder')}
          />
        )}
      </main>

      <footer
        className="border-t mt-10"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div
          className="max-w-[1380px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>
            5-in-1 Hook Vault Builder · Built by HandleVault · Changes auto-save locally in your browser
          </span>
          <a
            href="https://ko-fi.com/handlevaultofficial"
            target="_blank"
            rel="noreferrer"
            className="hover:underline"
            style={{ color: 'var(--text-secondary)' }}
          >
            Support HandleVault on Ko-fi
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
