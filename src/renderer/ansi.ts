/**
 * ANSI escape sequence utilities
 */

export class ANSI {
  /** Save cursor position */
  static saveCursor(): string {
    return '\x1b[s';
  }

  /** Restore cursor position */
  static restoreCursor(): string {
    return '\x1b[u';
  }

  /** Move cursor to specific position (1-indexed) */
  static moveTo(row: number, col: number): string {
    return `\x1b[${row};${col}H`;
  }

  /** Clear current line */
  static clearLine(): string {
    return '\x1b[2K';
  }

  /** Move cursor to beginning of line */
  static moveToLineStart(): string {
    return '\r';
  }

  /** Hide cursor */
  static hideCursor(): string {
    return '\x1b[?25l';
  }

  /** Show cursor */
  static showCursor(): string {
    return '\x1b[?25h';
  }

  /** Detect alternate screen buffer sequences */
  static isAlternateScreenEnter(data: string): boolean {
    return /\x1b\[\?1049h/.test(data) || /\x1b\[\?47h/.test(data);
  }

  static isAlternateScreenExit(data: string): boolean {
    return /\x1b\[\?1049l/.test(data) || /\x1b\[\?47l/.test(data);
  }

  /** Set terminal title (OSC sequence) */
  static setTitle(title: string): string {
    return `\x1b]0;${title}\x07`;
  }
}
