/**
 * Core type definitions for avadex
 */

/** Phase states for avatar */
export type Phase = 'idle' | 'thinking' | 'planning' | 'writing' | 'waiting' | 'done' | 'error';

/** Avatar position */
export type Position = 'top' | 'bottom' | 'off';

/** Supported CLI tools */
export type ToolType = 'codex' | 'claude';

/** Configuration options */
export interface Config {
  /** Avatar display position */
  position: Position;
  /** Theme name */
  theme: string;
  /** Max update rate in FPS */
  rate: number;
  /** Enable debug output to stderr */
  debug: boolean;
  /** Disable avatar completely */
  noAvatar: boolean;
  /** Timeout for transitioning to 'waiting' state (ms) */
  waitingTimeout: number;
  /** Minimum time to stay in a state (hysteresis, ms) */
  stickyDuration: number;
  /** Debounce time for state changes (ms) */
  debounceTime: number;
  /** Behavior when alternate screen is detected */
  alternateScreenBehavior: 'off' | 'title';
}

/** Pattern dictionary for detecting phases */
export interface PatternDict {
  thinking: RegExp[];
  planning: RegExp[];
  writing: RegExp[];
  waiting: RegExp[];
}

/** Avatar theme definition */
export interface Theme {
  idle: string;
  thinking: string;
  planning: string;
  writing: string;
  waiting: string;
  done: string;
  error: string;
}

/** State change event */
export interface StateChange {
  from: Phase;
  to: Phase;
  timestamp: number;
  reason?: string;
}
