/**
 * Avatar renderer
 */

import stringWidth from 'string-width';
import { Phase, Position, Theme, Config } from '../types';
import { ANSI } from './ansi';
import { THEMES } from '../config';

export class AvatarRenderer {
  private config: Config;
  private theme: Theme;
  private lastRender: string = '';
  private renderQueue: NodeJS.Timeout | null = null;
  private inAlternateScreen: boolean = false;

  constructor(config: Config) {
    this.config = config;
    this.theme = THEMES[config.theme] || THEMES.classic;
  }

  /** Check if avatar should be rendered */
  shouldRender(): boolean {
    if (this.config.noAvatar || this.config.position === 'off') {
      return false;
    }
    if (!process.stdout.isTTY) {
      return false;
    }
    if (this.inAlternateScreen) {
      return this.config.alternateScreenBehavior !== 'off';
    }
    return true;
  }

  /** Set alternate screen state */
  setAlternateScreen(isAlternate: boolean): void {
    this.inAlternateScreen = isAlternate;
  }

  /** Render avatar for given phase */
  render(phase: Phase, hint?: string): void {
    if (!this.shouldRender()) {
      return;
    }

    // Rate limiting
    if (this.renderQueue) {
      clearTimeout(this.renderQueue);
    }

    const minInterval = 1000 / this.config.rate;
    this.renderQueue = setTimeout(() => {
      this.doRender(phase, hint);
    }, minInterval);
  }

  /** Actual render implementation */
  private doRender(phase: Phase, hint?: string): void {
    const content = this.buildContent(phase, hint);

    // Don't re-render if content hasn't changed
    if (content === this.lastRender) {
      return;
    }
    this.lastRender = content;

    if (this.inAlternateScreen && this.config.alternateScreenBehavior === 'title') {
      // Use title bar instead
      process.stdout.write(ANSI.setTitle(content));
      return;
    }

    // Render to fixed line
    const row = this.config.position === 'top' ? 1 : (process.stdout.rows || 24);
    const col = 1;

    // Save cursor, move to target, clear line, write content, restore cursor
    const output =
      ANSI.saveCursor() +
      ANSI.moveTo(row, col) +
      ANSI.clearLine() +
      content +
      ANSI.restoreCursor();

    process.stdout.write(output);
  }

  /** Build avatar content string */
  private buildContent(phase: Phase, hint?: string): string {
    const avatar = this.theme[phase];
    const phaseLabel = this.getPhaseLabel(phase);

    let content = `${avatar} ${phaseLabel}`;

    if (hint) {
      content += ` ${hint}`;
    }

    // Truncate if too wide
    const maxWidth = (process.stdout.columns || 80) - 2;
    if (stringWidth(content) > maxWidth) {
      // Simple truncation for now
      while (stringWidth(content) > maxWidth - 1) {
        content = content.slice(0, -1);
      }
      content += '…';
    }

    return content;
  }

  /** Get phase label with emoji */
  private getPhaseLabel(phase: Phase): string {
    switch (phase) {
      case 'idle':
        return '…';
      case 'thinking':
        return '… thinking';
      case 'planning':
        return '📋 planning';
      case 'writing':
        return '✎ writing';
      case 'waiting':
        return '⏳ waiting';
      case 'done':
        return '✓ done';
      case 'error':
        return '! error';
      default:
        return '';
    }
  }

  /** Clear avatar display */
  clear(): void {
    if (!this.shouldRender()) {
      return;
    }

    const row = this.config.position === 'top' ? 1 : (process.stdout.rows || 24);
    const output =
      ANSI.saveCursor() +
      ANSI.moveTo(row, 1) +
      ANSI.clearLine() +
      ANSI.restoreCursor();

    process.stdout.write(output);
    this.lastRender = '';
  }
}
