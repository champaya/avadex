/**
 * Adapter for Anthropic Claude Code CLI
 */

import { PatternDict, ToolType } from '../types';
import { BaseAdapter } from './base';
import { CLAUDE_PATTERNS } from '../config/default';

export class ClaudeAdapter extends BaseAdapter {
  getToolType(): ToolType {
    return 'claude';
  }

  getPatterns(): PatternDict {
    return CLAUDE_PATTERNS;
  }

  isInteractive(data: string): boolean {
    // Claude Code typically shows 'User:' or similar prompts
    return /user:/i.test(data.trim());
  }
}
