import { AngleType, FormatVariation, StarterModeConfig, ToneIntensity } from '../types/vault';

export const ANGLE_OPTIONS: Array<{
  id: AngleType;
  label: string;
  cue: string;
}> = [
  { id: 'curiosity', label: 'Curiosity Gap', cue: 'Open an unanswered loop in line one' },
  { id: 'contrarian', label: 'Contrarian Truth', cue: 'Challenge common advice respectfully' },
  { id: 'mistake', label: 'Specific Mistake', cue: 'Name a hidden friction viewers recognize' },
  { id: 'case-study', label: 'Rapid Case Study', cue: 'Lead with a concrete result and constraint' },
  { id: 'before-after', label: 'Before / After Proof', cue: 'Contrast old struggle with clean shift' },
  { id: 'blueprint', label: 'Step-by-Step Blueprint', cue: 'Promise a clear repeatable sequence' },
];

export const FORMAT_VARIATION_OPTIONS: Array<{
  id: FormatVariation;
  label: string;
}> = [
  { id: 'direct', label: 'Direct Opener' },
  { id: 'story', label: 'Story Lead-In' },
  { id: 'pattern-interrupt', label: 'Visual Interrupt' },
  { id: 'question', label: 'Question Hook' },
];

export const TONE_INTENSITY_OPTIONS: Array<{
  id: ToneIntensity;
  label: string;
}> = [
  { id: 'calm', label: 'Measured' },
  { id: 'sharp', label: 'Sharp' },
  { id: 'urgent', label: 'High-Urgency' },
];

export const STARTER_MODES: StarterModeConfig[] = [
  {
    id: 'short-form',
    label: 'Short-Form Video',
    shortLabel: 'Short-Form',
    summary: 'Reels, TikTok, and Shorts built for the first 3 seconds.',
    defaultState: {
      mode: 'short-form',
      topic: '3-second retention editing',
      targetViewer: 'solo creators posting 3x a week',
      angle: 'mistake',
      payoff: 'hold viewers past the 5-second drop-off',
      timeframe: 'under 10 minutes per edit',
      formatVariation: 'direct',
      intensity: 'sharp',
      tightened: false,
    },
    quickPresets: [
      {
        title: 'Retention Edit Fix',
        state: {
          topic: '3-second retention editing',
          targetViewer: 'solo creators posting 3x a week',
          angle: 'mistake',
          payoff: 'hold viewers past the 5-second drop-off',
          timeframe: 'under 10 minutes per edit',
          formatVariation: 'direct',
        },
      },
      {
        title: 'B-Roll Framing Shift',
        state: {
          topic: 'desk setup lighting for talking-head reels',
          targetViewer: 'founders filming in small rooms',
          angle: 'before-after',
          payoff: 'look studio-lit with one window',
          timeframe: 'in 5 minutes',
          formatVariation: 'pattern-interrupt',
        },
      },
      {
        title: 'Daily Posting Myth',
        state: {
          topic: 'posting every day without a hook bank',
          targetViewer: 'burned-out educators',
          angle: 'contrarian',
          payoff: 'get 2x saves from half the uploads',
          timeframe: 'this month',
          formatVariation: 'question',
        },
      },
    ],
  },
  {
    id: 'youtube',
    label: 'YouTube & Long-Form',
    shortLabel: 'YouTube',
    summary: 'Title-to-intro alignment and 15-second retention bridges.',
    defaultState: {
      mode: 'youtube',
      topic: 'structuring a 12-minute deep dive',
      targetViewer: 'niche YouTube educators',
      angle: 'curiosity',
      payoff: 'keep 65% of viewers through chapter two',
      timeframe: 'from your very next upload',
      formatVariation: 'story',
      intensity: 'calm',
      tightened: false,
    },
    quickPresets: [
      {
        title: 'Chapter Two Retention',
        state: {
          topic: 'structuring a 12-minute deep dive',
          targetViewer: 'niche YouTube educators',
          angle: 'curiosity',
          payoff: 'keep 65% of viewers through chapter two',
          timeframe: 'from your very next upload',
          formatVariation: 'story',
        },
      },
      {
        title: 'Thumbnail-Intro Sync',
        state: {
          topic: 'matching your first sentence to the thumbnail',
          targetViewer: 'channels stuck under 1,000 views',
          angle: 'mistake',
          payoff: 'stop early 30-second viewer abandonment',
          timeframe: 'in one script pass',
          formatVariation: 'direct',
        },
      },
      {
        title: 'Solo Studio Workflow',
        state: {
          topic: 'batching 4 long-form outlines',
          targetViewer: 'part-time creators with day jobs',
          angle: 'blueprint',
          payoff: 'publish weekly without weekend burnout',
          timeframe: 'in 90 minutes on Sunday',
          formatVariation: 'direct',
        },
      },
    ],
  },
  {
    id: 'carousel',
    label: 'Carousel & Thread Posts',
    shortLabel: 'Carousels',
    summary: 'Cover-slide curiosity and swipe-worthy narrative tension.',
    defaultState: {
      mode: 'carousel',
      topic: 'designing slide-one headlines that earn the swipe',
      targetViewer: 'LinkedIn and Instagram strategists',
      angle: 'blueprint',
      payoff: 'turn passive scrollers into profile visitors',
      timeframe: 'using a 4-line cover grid',
      formatVariation: 'direct',
      intensity: 'sharp',
      tightened: false,
    },
    quickPresets: [
      {
        title: 'Cover Slide Grid',
        state: {
          topic: 'designing slide-one headlines that earn the swipe',
          targetViewer: 'LinkedIn and Instagram strategists',
          angle: 'blueprint',
          payoff: 'turn passive scrollers into profile visitors',
          timeframe: 'using a 4-line cover grid',
          formatVariation: 'direct',
        },
      },
      {
        title: 'Swipe-Through Drop',
        state: {
          topic: 'why people quit on slide two',
          targetViewer: 'brand designers',
          angle: 'mistake',
          payoff: 'double completion rate across 8 slides',
          timeframe: 'without shrinking font sizes',
          formatVariation: 'question',
        },
      },
      {
        title: 'Client Audit Breakdown',
        state: {
          topic: 'rewriting 5 landing page headlines',
          targetViewer: 'freelance copywriters',
          angle: 'case-study',
          payoff: 'show proof before pitching',
          timeframe: 'in 7 crisp slides',
          formatVariation: 'story',
        },
      },
    ],
  },
  {
    id: 'educational',
    label: 'Educational / Tutorial',
    shortLabel: 'Tutorials',
    summary: 'Clear problem-to-framework openers for step-by-step teaching.',
    defaultState: {
      mode: 'educational',
      topic: 'turning complex SOPs into 60-second lessons',
      targetViewer: 'course creators and coaches',
      angle: 'blueprint',
      payoff: 'make beginners finish every step',
      timeframe: 'in 3 simple checkpoints',
      formatVariation: 'direct',
      intensity: 'calm',
      tightened: false,
    },
    quickPresets: [
      {
        title: '3-Checkpoint SOP',
        state: {
          topic: 'turning complex SOPs into 60-second lessons',
          targetViewer: 'course creators and coaches',
          angle: 'blueprint',
          payoff: 'make beginners finish every step',
          timeframe: 'in 3 simple checkpoints',
          formatVariation: 'direct',
        },
      },
      {
        title: 'Skip the Jargon',
        state: {
          topic: 'explaining pricing tiers clearly',
          targetViewer: 'service consultants',
          angle: 'contrarian',
          payoff: 'answer buyer objections before the call',
          timeframe: 'in under 45 seconds',
          formatVariation: 'question',
        },
      },
      {
        title: 'Tool Stack Walkthrough',
        state: {
          topic: 'organizing reusable content templates',
          targetViewer: 'one-person media studios',
          angle: 'before-after',
          payoff: 'cut prep time in half every week',
          timeframe: 'starting today',
          formatVariation: 'pattern-interrupt',
        },
      },
    ],
  },
  {
    id: 'offer',
    label: 'Offer & Lead-Gen Hooks',
    shortLabel: 'Offer & Leads',
    summary: 'Direct-response openers for lead magnets, audits, and offers.',
    defaultState: {
      mode: 'offer',
      topic: 'a 5-minute homepage conversion checklist',
      targetViewer: 'SaaS founders preparing a launch',
      angle: 'case-study',
      payoff: 'spot hidden sign-up leaks before paid ads',
      timeframe: 'without hiring an agency',
      formatVariation: 'direct',
      intensity: 'urgent',
      tightened: false,
    },
    quickPresets: [
      {
        title: 'Launch Checklist Lead',
        state: {
          topic: 'a 5-minute homepage conversion checklist',
          targetViewer: 'SaaS founders preparing a launch',
          angle: 'case-study',
          payoff: 'spot hidden sign-up leaks before paid ads',
          timeframe: 'without hiring an agency',
          formatVariation: 'direct',
        },
      },
      {
        title: 'Free Audit Angle',
        state: {
          topic: 'teardown of 3 creator bio links',
          targetViewer: 'digital product sellers',
          angle: 'mistake',
          payoff: 'turn profile clicks into email subscribers',
          timeframe: 'in one weekend',
          formatVariation: 'pattern-interrupt',
        },
      },
      {
        title: 'DM Keyword Magnet',
        state: {
          topic: 'our 1-page client onboarding sheet',
          targetViewer: 'boutique agencies',
          angle: 'before-after',
          payoff: 'eliminate messy kickoff email threads',
          timeframe: 'in 10 minutes flat',
          formatVariation: 'story',
        },
      },
    ],
  },
];
