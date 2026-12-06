import React, { useMemo, useState } from 'react';
import { Check, Copy, Plus, Search, Trash2, Wand2 } from 'lucide-react';
import {
  ADVANCES_33_FEATURES,
  CORE_33_FEATURES,
  EXTRAS_33_FEATURES,
} from '../data/libraries33x';
import {
  AngleType,
  HookBuilderState,
  LibraryCollectionId,
  LibraryEntry,
} from '../types/vault';
import { interpolateTemplate } from '../utils/hookEngine';

interface Libraries33xPanelProps {
  builder: HookBuilderState;
  customLibrary: LibraryEntry[];
  onApplyTemplate: (entry: LibraryEntry) => void;
  onAddCustomEntry: (entry: Omit<LibraryEntry, 'id' | 'index' | 'collection'>) => void;
  onDeleteCustomEntry: (id: string) => void;
}

const COLLECTIONS: Array<{ id: LibraryCollectionId; label: string; subtitle: string }> = [
  { id: 'core', label: '33x Core Features', subtitle: 'Proven opener structures' },
  { id: 'advances', label: '33x Advances', subtitle: 'Retention & curiosity levers' },
  { id: 'extras', label: '33x Extras', subtitle: 'Visual & pacing enhancers' },
  { id: 'custom', label: '33x Custom Features', subtitle: 'Your editable hook templates' },
];

export const Libraries33xPanel: React.FC<Libraries33xPanelProps> = ({
  builder,
  customLibrary,
  onApplyTemplate,
  onAddCustomEntry,
  onDeleteCustomEntry,
}) => {
  const [activeCollection, setActiveCollection] = useState<LibraryCollectionId>('core');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Custom Template');
  const [newTemplate, setNewTemplate] = useState('');
  const [newTip, setNewTip] = useState('');
  const [newAngle, setNewAngle] = useState<AngleType>('curiosity');

  const sourceEntries = useMemo(() => {
    switch (activeCollection) {
      case 'core':
        return CORE_33_FEATURES;
      case 'advances':
        return ADVANCES_33_FEATURES;
      case 'extras':
        return EXTRAS_33_FEATURES;
      case 'custom':
        return customLibrary;
    }
  }, [activeCollection, customLibrary]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    sourceEntries.forEach((item) => set.add(item.category));
    return Array.from(set);
  }, [sourceEntries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sourceEntries.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.template.toLowerCase().includes(q) ||
        item.usageTip.toLowerCase().includes(q)
      );
    });
  }, [sourceEntries, searchQuery, selectedCategory]);

  const handleCollectionChange = (id: LibraryCollectionId) => {
    setActiveCollection(id);
    setSelectedCategory('All');
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTemplate.trim()) return;
    if (customLibrary.length >= 33) return;
    onAddCustomEntry({
      title: newTitle.trim(),
      category: newCategory.trim() || 'Custom Template',
      template: newTemplate.trim(),
      usageTip: newTip.trim() || 'Saved in your personal 33x custom library.',
      suggestedAngle: newAngle,
    });
    setNewTitle('');
    setNewTemplate('');
    setNewTip('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            33x Hook &amp; Retention Libraries
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Search across 33x Core structures, 33x Advances, 33x Extras, and your own 33x Custom slots.
          </p>
        </div>
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          {COLLECTIONS.map((col) => {
            const active = col.id === activeCollection;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => handleCollectionChange(col.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {col.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="studio-surface rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates, angles, or delivery cues..."
            aria-label="Search 33x library"
            className="studio-input w-full rounded-lg pl-9 pr-3 py-2 text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                  color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {activeCollection === 'custom' && (
        <form onSubmit={handleCreateCustom} className="studio-surface rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-semibold">
                Add Custom Hook Feature
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Use placeholders {'{topic}'}, {'{viewer}'}, {'{payoff}'}, and {'{timeframe}'} to auto-fill from the builder.
              </p>
            </div>
            <span className="font-mono-tabular text-xs" style={{ color: 'var(--text-muted)' }}>
              {customLibrary.length} / 33 slots used
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Feature title (e.g. Demo-First Lead)"
              className="studio-input rounded-lg px-3 py-2 text-sm"
              required
            />
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Category"
              className="studio-input rounded-lg px-3 py-2 text-sm"
            />
            <select
              value={newAngle}
              onChange={(e) => setNewAngle(e.target.value as AngleType)}
              className="studio-input rounded-lg px-3 py-2 text-sm"
              aria-label="Suggested angle"
            >
              <option value="curiosity">Angle: Curiosity Gap</option>
              <option value="contrarian">Angle: Contrarian Truth</option>
              <option value="mistake">Angle: Specific Mistake</option>
              <option value="case-study">Angle: Rapid Case Study</option>
              <option value="before-after">Angle: Before / After</option>
              <option value="blueprint">Angle: Blueprint</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              value={newTemplate}
              onChange={(e) => setNewTemplate(e.target.value)}
              placeholder="Template: Watch how {viewer} use {topic} to {payoff} {timeframe}."
              className="studio-input rounded-lg px-3 py-2 text-sm md:col-span-2"
              required
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newTip}
                onChange={(e) => setNewTip(e.target.value)}
                placeholder="Optional delivery note"
                className="studio-input rounded-lg px-3 py-2 text-sm flex-1"
              />
              <button
                type="submit"
                disabled={customLibrary.length >= 33}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Slot
              </button>
            </div>
          </div>
        </form>
      )}

      {filteredEntries.length === 0 ? (
        <div className="studio-surface rounded-xl p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold">No matching library items</p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Try clearing your search term or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="px-4 py-2 rounded-lg text-xs font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredEntries.map((entry) => {
            const hasVariables = /\{topic\}|\{viewer\}|\{payoff\}/i.test(entry.template);
            const livePreview = hasVariables
              ? interpolateTemplate(entry.template, builder)
              : entry.template;
            const isCopied = copiedId === entry.id;

            return (
              <article
                key={entry.id}
                className="studio-surface rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-2 text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span className="font-mono-tabular font-semibold">
                        {String(entry.index).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.category}</span>
                    </div>
                    {activeCollection === 'custom' && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomEntry(entry.id)}
                        aria-label={`Delete ${entry.title}`}
                        className="p-1.5 rounded-md transition-colors cursor-pointer"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <h3 className="font-display text-base font-semibold">{entry.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {livePreview}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {entry.usageTip}
                  </p>
                </div>

                <div
                  className="flex items-center justify-between gap-2 pt-3 border-t"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <button
                    type="button"
                    onClick={() => handleCopyText(entry.id, livePreview)}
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
                        Copy
                      </>
                    )}
                  </button>

                  {entry.suggestedAngle && (
                    <button
                      type="button"
                      onClick={() => onApplyTemplate(entry)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                      }}
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      Apply Angle
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
