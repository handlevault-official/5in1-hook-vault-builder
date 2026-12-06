export type StarterModeId =
  | 'short-form'
  | 'youtube'
  | 'carousel'
  | 'educational'
  | 'offer';

export type AngleType =
  | 'curiosity'
  | 'contrarian'
  | 'mistake'
  | 'case-study'
  | 'before-after'
  | 'blueprint';

export type FormatVariation =
  | 'direct'
  | 'story'
  | 'pattern-interrupt'
  | 'question';

export type ToneIntensity = 'calm' | 'sharp' | 'urgent';

export type OutputTab = 'variations' | 'voiceover' | 'caption' | 'ab-pack';

export type StudioThemeId =
  | 'paper-light'
  | 'ink-dark'
  | 'editorial-stone'
  | 'midnight-press';

export type LibraryCollectionId = 'core' | 'advances' | 'extras' | 'custom';

export interface HookBuilderState {
  mode: StarterModeId;
  topic: string;
  targetViewer: string;
  angle: AngleType;
  payoff: string;
  timeframe: string;
  formatVariation: FormatVariation;
  intensity: ToneIntensity;
  tightened: boolean;
}

export interface StarterModeConfig {
  id: StarterModeId;
  label: string;
  shortLabel: string;
  summary: string;
  defaultState: HookBuilderState;
  quickPresets: Array<{
    title: string;
    state: Partial<HookBuilderState>;
  }>;
}

export interface GeneratedHookItem {
  id: string;
  label: string;
  text: string;
  deliveryNote: string;
  wordCount: number;
  estimatedSeconds: number;
}

export interface VoiceoverPair {
  id: string;
  label: string;
  spokenVo: string;
  onScreenText: string;
  visualCue: string;
  wordCount: number;
  estimatedSeconds: number;
}

export interface CaptionOutput {
  captionHook: string;
  captionBody: string;
  ctaLine: string;
  dmOpener: string;
}

export interface AbTestVariant {
  slot: 'A' | 'B' | 'C';
  angleLabel: string;
  hookText: string;
  hypothesis: string;
  retentionCue: string;
}

export interface LibraryEntry {
  id: string;
  index: number;
  collection: LibraryCollectionId;
  title: string;
  category: string;
  template: string;
  usageTip: string;
  suggestedAngle?: AngleType;
}

export interface SavedVaultHook {
  id: string;
  createdAt: string;
  mode: StarterModeId;
  angle: AngleType;
  topic: string;
  hookText: string;
  onScreenText: string;
  formatLabel: string;
}

export interface ExportPresetPayload {
  schema: 'handlevault-hook-builder-v1';
  exportedAt: string;
  theme: StudioThemeId;
  builder: HookBuilderState;
  savedHooks: SavedVaultHook[];
  customLibrary: LibraryEntry[];
}
