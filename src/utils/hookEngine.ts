import {
  AbTestVariant,
  AngleType,
  CaptionOutput,
  GeneratedHookItem,
  HookBuilderState,
  VoiceoverPair,
} from '../types/vault';

function cleanPhrase(value: string, fallback: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export function countWords(text: string): number {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  return tokens.length;
}

export function estimateSeconds(text: string): number {
  const words = countWords(text);
  // Typical crisp spoken delivery is ~2.6 words/second
  return Number((words / 2.6).toFixed(1));
}

export function tightenSentence(text: string): string {
  return text
    .replace(/\bactually\b/gi, '')
    .replace(/\breally\b/gi, '')
    .replace(/\bjust\b/gi, '')
    .replace(/\bin order to\b/gi, 'to')
    .replace(/\bthat is why\b/gi, 'so')
    .replace(/\bvery\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.?!—])/g, '$1')
    .trim();
}

function formatPrefix(state: HookBuilderState): string {
  if (state.formatVariation === 'story') return 'Last week I tested';
  if (state.formatVariation === 'pattern-interrupt') return 'Pause for 3 seconds:';
  if (state.formatVariation === 'question') return 'Quick question—';
  return '';
}

function intensityVerb(state: HookBuilderState): string {
  if (state.intensity === 'urgent') return 'Stop losing reach on';
  if (state.intensity === 'calm') return 'A calmer way to approach';
  return 'Fix';
}

export function interpolateTemplate(template: string, state: HookBuilderState): string {
  const topic = cleanPhrase(state.topic, 'your core topic');
  const viewer = cleanPhrase(state.targetViewer, 'creators');
  const payoff = cleanPhrase(state.payoff, 'get stronger results');
  const timeframe = cleanPhrase(state.timeframe, 'this week');

  const raw = template
    .replace(/\{topic\}/gi, topic)
    .replace(/\{viewer\}/gi, viewer)
    .replace(/\{payoff\}/gi, payoff)
    .replace(/\{timeframe\}/gi, timeframe);

  return state.tightened ? tightenSentence(raw) : raw;
}

export function generateHookVariations(state: HookBuilderState): GeneratedHookItem[] {
  const topic = cleanPhrase(state.topic, 'your hook opener');
  const viewer = cleanPhrase(state.targetViewer, 'creators');
  const payoff = cleanPhrase(state.payoff, 'boost 3-second retention');
  const timeframe = cleanPhrase(state.timeframe, 'in under 10 minutes');
  const prefix = formatPrefix(state);
  const verb = intensityVerb(state);

  const modeTag =
    state.mode === 'short-form'
      ? '3-Second Reel Opener'
      : state.mode === 'youtube'
        ? 'YouTube Intro Bridge'
        : state.mode === 'carousel'
          ? 'Slide 1 Cover Headline'
          : state.mode === 'educational'
            ? 'Lesson Opener'
            : 'Offer Value Lead';

  const angleTemplates: Record<AngleType, Array<[string, string, string]>> = {
    curiosity: [
      [
        'Curiosity Loop',
        `${prefix ? `${prefix} ` : ''}why ${viewer} miss the simplest part of ${topic}—and how to ${payoff}.`,
        'Hold eye contact; deliver the dash as a brief beat.',
      ],
      [
        'Unspoken Detail',
        `Nobody tells ${viewer} what actually makes ${topic} ${payoff} ${timeframe}.`,
        'Start mid-thought with zero greeting.',
      ],
      [
        'Hidden Lever',
        `There is one quiet shift in ${topic} that helps ${viewer} ${payoff}.`,
        'Keep voice measured so the contrast feels earned.',
      ],
      [
        'Open-Tab Question',
        `Why do two posts on ${topic} look identical—yet one helps ${viewer} ${payoff}?`,
        'Show two side-by-side examples on screen.',
      ],
      [
        'Behind-the-Scenes Note',
        `Here is the exact ${topic} detail we stopped skipping ${timeframe}.`,
        'Zoom into the template or draft live.',
      ],
      [
        modeTag,
        `Before you publish another ${topic} piece, check what happens in line one.`,
        'Pair with crisp 4-word on-screen headline.',
      ],
    ],
    contrarian: [
      [
        'Anti-Advice Flip',
        `${verb} ${topic} by cutting half the steps—it is how ${viewer} ${payoff} ${timeframe}.`,
        'Pair with a physical reset (closing a tab or clearing desk).',
      ],
      [
        'Quiet Truth',
        `Unpopular note for ${viewer}: more volume on ${topic} will not help you ${payoff}.`,
        'Calm delivery outperforms hype shouting here.',
      ],
      [
        'Myth Reversal',
        `Everyone complicates ${topic}. One clean structure lets ${viewer} ${payoff} ${timeframe}.`,
        'Cross out the bloated checklist visually.',
      ],
      [
        'Constraint Challenge',
        `You do not need a bigger team for ${topic}—you need a tighter opener.`,
        'Direct address; keep under 12 words.',
      ],
      [
        'Reverse Sequence',
        `Write the payoff of ${topic} before the hook if you want to ${payoff}.`,
        'Great for educational breakdowns and carousels.',
      ],
      [
        modeTag,
        `${prefix ? `${prefix} ` : ''}stop copying loud templates for ${topic}. Use this instead.`,
        'Transition immediately into your clean framework.',
      ],
    ],
    mistake: [
      [
        'Silent Leak',
        `Most ${viewer} lose attention on ${topic} in second two—here is the quiet fix.`,
        'Point directly to the weak line in a live draft.',
      ],
      [
        'Diagnostic Callout',
        `If your ${topic} gets views but zero action, check this single line first.`,
        'Pause 0.3s before "check this single line".',
      ],
      [
        'Common Opener Trap',
        `${verb} the #1 ${topic} habit keeping ${viewer} from ${payoff}.`,
        'Use red/neutral strikethrough comparison on screen.',
      ],
      [
        'Draft Audit Pattern',
        `I reviewed dozens of ${topic} openers—almost every miss came down to vague stakes.`,
        'Back up with a real before/after swap.',
      ],
      [
        'Wasted Effort Fix',
        `Stop spending hours polishing ${topic} when the first 6 words need this rewrite.`,
        'Keep the pacing brisk in the first 3 seconds.',
      ],
      [
        modeTag,
        `${prefix ? `${prefix} ` : ''}why ${viewer} stall on ${topic} (and how to fix it ${timeframe}).`,
        'Show the fix checklist right on slide/frame 2.',
      ],
    ],
    'case-study': [
      [
        'Constraint Proof',
        `How ${viewer} can ${payoff} using ${topic}—${timeframe}.`,
        'Show the real deliverable in frame 1.',
      ],
      [
        'Live Teardown',
        `Watch how one clean ${topic} rewrite helped ${viewer} ${payoff}.`,
        'Start with cursor moving over the draft.',
      ],
      [
        'A/B Result Lead',
        `Same ${topic}, two openers: one helped ${viewer} ${payoff}, the other fell flat.`,
        'Read both versions inside 6 seconds.',
      ],
      [
        'Time-Boxed Test',
        `${prefix ? `${prefix} ` : ''}rebuilding ${topic} ${timeframe} so ${viewer} can ${payoff}.`,
        'Add a clean timer or step counter.',
      ],
      [
        'Practical Proof',
        `We trimmed 18 words from a ${topic} intro—suddenly ${viewer} stayed to the end.`,
        'Highlight the exact deleted filler words.',
      ],
      [
        modeTag,
        `Here is the exact ${topic} breakdown built to ${payoff} ${timeframe}.`,
        'Use as a save-worthy summary opener.',
      ],
    ],
    'before-after': [
      [
        'Side-by-Side Swap',
        `Old ${topic} vs. clean ${topic}: one small shift helps ${viewer} ${payoff}.`,
        'Split screen or red-to-green text transition.',
      ],
      [
        'Two-Word Upgrade',
        `Swapping two vague words in ${topic} helps ${viewer} ${payoff} ${timeframe}.`,
        'Underline the exact two words on screen.',
      ],
      [
        'Clutter to Clarity',
        `From messy notes to a ${topic} opener that lets ${viewer} ${payoff}.`,
        'Great visual transition from sticky notes to clean card.',
      ],
      [
        'Before / After Proof',
        `${prefix ? `${prefix} ` : ''}what ${topic} looks like before and after tightening the stake.`,
        'Let the contrast speak without over-explaining.',
      ],
      [
        'Quiet Polish',
        `You are one clean ${topic} adjustment away from helping ${viewer} ${payoff}.`,
        'Calm, encouraging cadence.',
      ],
      [
        modeTag,
        `Trade bloated ${topic} intros for this 1-line structure ${timeframe}.`,
        'Flash the 1-line structure in bold text.',
      ],
    ],
    blueprint: [
      [
        '3-Step Map',
        `Copy this 3-part ${topic} blueprint so ${viewer} can ${payoff} ${timeframe}.`,
        'Hold up 3 fingers or animate 3 clean lines.',
      ],
      [
        'One-Page Checklist',
        `Run ${topic} through these 3 checks before publishing anything.`,
        'Frame explicitly as a bookmarkable checklist.',
      ],
      [
        'Repeatable Routine',
        `A simple ${topic} system built for ${viewer} who want to ${payoff}.`,
        'Start directly with Step 1 right after the dash.',
      ],
      [
        'Zero-Fluff Guide',
        `Everything ${viewer} need for ${topic}, structured ${timeframe}.`,
        'Deliver clearly at steady pace.',
      ],
      [
        'Starter Formula',
        `Use this fill-in-the-blank ${topic} opener whenever you need to ${payoff}.`,
        'Put bracketed blanks on screen for screenshot saves.',
      ],
      [
        modeTag,
        `${prefix ? `${prefix} ` : ''}follow this ${topic} sequence ${timeframe} to ${payoff}.`,
        'Pair with a clean numbered progress bar.',
      ],
    ],
  };

  return angleTemplates[state.angle].map(([label, rawText, deliveryNote], idx) => {
    const formatted = rawText.charAt(0).toUpperCase() + rawText.slice(1);
    const text = state.tightened ? tightenSentence(formatted) : formatted;
    return {
      id: `var-${idx + 1}`,
      label,
      text,
      deliveryNote,
      wordCount: countWords(text),
      estimatedSeconds: estimateSeconds(text),
    };
  });
}

export function generateVoiceoverPairs(state: HookBuilderState): VoiceoverPair[] {
  const variations = generateHookVariations(state).slice(0, 3);
  const topic = cleanPhrase(state.topic, 'your topic');
  const payoff = cleanPhrase(state.payoff, 'improve watch time');

  const overlays = [
    `Fix ${topic.split(' ').slice(0, 3).join(' ')} fast`,
    `Stop losing second 3`,
    `The 1-line ${state.angle} shift`,
  ];

  const visualCues = [
    'Tight chest-up framing; lean slightly toward camera on word 4, clean jump cut at 2.8s.',
    'Start over screen capture showing the draft headline; highlight the payoff phrase in bold.',
    'Desk overhead shot: place a crisp index card with 3 numbered steps into frame as you speak.',
  ];

  return variations.map((v, i) => ({
    id: `vo-${i + 1}`,
    label: `Take ${i + 1} · ${v.label}`,
    spokenVo: v.text,
    onScreenText: overlays[i] || `How to ${payoff}`,
    visualCue: visualCues[i],
    wordCount: v.wordCount,
    estimatedSeconds: v.estimatedSeconds,
  }));
}

export function generateCaptionOutput(state: HookBuilderState): CaptionOutput {
  const variations = generateHookVariations(state);
  const lead = variations[0]?.text ?? '';
  const topic = cleanPhrase(state.topic, 'your topic');
  const viewer = cleanPhrase(state.targetViewer, 'creators');
  const payoff = cleanPhrase(state.payoff, 'get clearer results');
  const timeframe = cleanPhrase(state.timeframe, 'this week');

  const captionBody = [
    `Most ${viewer} try to solve ${topic} by adding more detail.`,
    `In practice, the fastest way to ${payoff} (${timeframe}) is tightening the very first line:`,
    `1. Name who it is for in the first 4 words.`,
    `2. Contrast the common friction with one clear shift.`,
    `3. Deliver the promised payoff without a slow preamble.`,
  ].join('\n\n');

  const ctaLine =
    state.mode === 'offer'
      ? `Reply "VAULT" and I will send the 1-page ${topic} checklist.`
      : `Save this for your next ${topic} draft—and share which line you would test first.`;

  const dmOpener = `Hey! Saw you are working on ${topic}—I put together a quick 3-line hook pack to help ${viewer} ${payoff} ${timeframe}. Want me to drop the JSON/text sheet here?`;

  return {
    captionHook: lead,
    captionBody,
    ctaLine,
    dmOpener,
  };
}

export function generateAbPack(state: HookBuilderState): AbTestVariant[] {
  const curiosity = generateHookVariations({ ...state, angle: 'curiosity' })[0].text;
  const contrarian = generateHookVariations({ ...state, angle: 'contrarian' })[0].text;
  const blueprint = generateHookVariations({ ...state, angle: 'blueprint' })[0].text;

  return [
    {
      slot: 'A',
      angleLabel: 'Curiosity Gap',
      hookText: curiosity,
      hypothesis: 'Tests whether an unanswered loop drives higher 3-second hold rate.',
      retentionCue: 'Measure 3-second hold vs. average baseline.',
    },
    {
      slot: 'B',
      angleLabel: 'Contrarian Truth',
      hookText: contrarian,
      hypothesis: 'Tests whether challenging conventional advice triggers more comments and debates.',
      retentionCue: 'Watch comment-to-view ratio and early drop-off.',
    },
    {
      slot: 'C',
      angleLabel: 'Step-by-Step Blueprint',
      hookText: blueprint,
      hypothesis: 'Tests whether structured utility drives higher saves and shares.',
      retentionCue: 'Compare saves/bookmarks per 1,000 impressions.',
    },
  ];
}
