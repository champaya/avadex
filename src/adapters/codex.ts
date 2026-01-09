/**
 * Adapter for OpenAI codex CLI
 */

import { PatternDict, ToolType } from '../types';
import { BaseAdapter } from './base';
import { CODEX_PATTERNS } from '../config/default';

export class CodexAdapter extends BaseAdapter {
  getToolType(): ToolType {
    return 'codex';
  }

  getPatterns(): PatternDict {
    return CODEX_PATTERNS;
  }

  isInteractive(data: string): boolean {
    // codex typically shows prompts with '>'
    return /^>/.test(data.trim());
  }
}
