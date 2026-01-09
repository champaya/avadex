/**
 * Output parser - analyzes PTY output to detect phases
 */

import stripAnsi from 'strip-ansi';
import { Phase, PatternDict } from '../types';

export class OutputParser {
  private buffer: string = '';
  private patterns: PatternDict;
  private maxBufferSize: number = 4096;

  constructor(patterns: PatternDict) {
    this.patterns = patterns;
  }

  /** Process incoming data chunk */
  processChunk(data: string): Phase | null {
    // Strip ANSI for pattern matching
    const cleanData = stripAnsi(data);

    // Add to buffer
    this.buffer += cleanData;

    // Keep buffer size manageable
    if (this.buffer.length > this.maxBufferSize) {
      this.buffer = this.buffer.slice(-this.maxBufferSize);
    }

    // Try to match patterns
    return this.detectPhase();
  }

  /** Detect phase from buffer */
  private detectPhase(): Phase | null {
    // Check in priority order
    const phases: Array<keyof PatternDict> = ['writing', 'planning', 'thinking', 'waiting'];

    for (const phase of phases) {
      const patterns = this.patterns[phase];
      for (const pattern of patterns) {
        if (pattern.test(this.buffer)) {
          return phase;
        }
      }
    }

    return null;
  }

  /** Clear buffer */
  clear(): void {
    this.buffer = '';
  }

  /** Get current buffer (for debugging) */
  getBuffer(): string {
    return this.buffer;
  }
}
