/**
 * Default configuration and themes
 */

import { Config, Theme, PatternDict } from '../types';

export const DEFAULT_CONFIG: Config = {
  position: 'bottom',
  theme: 'classic',
  rate: 10,
  debug: false,
  noAvatar: false,
  waitingTimeout: 2500,
  stickyDuration: 800,
  debounceTime: 200,
  alternateScreenBehavior: 'off',
};

export const THEMES: Record<string, Theme> = {
  classic: {
    idle: '(・ω・)',
    thinking: '(・ω・)',
    planning: '(・ω・)',
    writing: '(・ω・)',
    waiting: '(・ω・)',
    done: '(・ω・)',
    error: '(；ω；)',
  },
  emoji: {
    idle: '😐',
    thinking: '🤔',
    planning: '📋',
    writing: '✍️',
    waiting: '⏳',
    done: '✅',
    error: '❌',
  },
  minimal: {
    idle: '○',
    thinking: '◐',
    planning: '◑',
    writing: '◒',
    waiting: '◓',
    done: '●',
    error: '✕',
  },
};

/** Default pattern dictionaries for each tool */
export const CODEX_PATTERNS: PatternDict = {
  thinking: [
    /thinking/i,
    /analyz/i,
    /consider/i,
    /evaluat/i,
    /reason/i,
    /understand/i,
    /checking/i,
    /reviewing/i,
  ],
  planning: [
    /plan/i,
    /steps/i,
    /strategy/i,
    /approach/i,
    /will\s+(create|update|modify)/i,
    /going\s+to/i,
    /first.*then/i,
  ],
  writing: [
    /writ/i,
    /creat/i,
    /updat/i,
    /modif/i,
    /edit/i,
    /apply/i,
    /patch/i,
    /generat/i,
    /add/i,
    /remov/i,
    /delet/i,
    /chang/i,
  ],
  waiting: [
    /waiting/i,
    /input/i,
    /prompt/i,
    /enter/i,
    /type/i,
    /\?\s*$/,
  ],
};

export const CLAUDE_PATTERNS: PatternDict = {
  thinking: [
    /thinking/i,
    /analyz/i,
    /consider/i,
    /let me/i,
    /understand/i,
    /check/i,
    /review/i,
    /examin/i,
    /investigat/i,
  ],
  planning: [
    /plan/i,
    /step/i,
    /approach/i,
    /strategy/i,
    /first.*then/i,
    /going\s+to/i,
    /will\s+(create|update|modify)/i,
    /need\s+to/i,
  ],
  writing: [
    /writ/i,
    /creat/i,
    /updat/i,
    /modif/i,
    /edit/i,
    /apply/i,
    /chang/i,
    /add/i,
    /remov/i,
    /delet/i,
    /generat/i,
    /implement/i,
  ],
  waiting: [
    /waiting/i,
    /input/i,
    /enter/i,
    /type/i,
    /\?\s*$/,
    /continue/i,
  ],
};

export function getDefaultPatterns(toolType: string): PatternDict {
  return toolType === 'claude' ? CLAUDE_PATTERNS : CODEX_PATTERNS;
}
