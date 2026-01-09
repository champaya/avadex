/**
 * Adapter factory
 */

import { ToolType } from '../types';
import { BaseAdapter } from './base';
import { CodexAdapter } from './codex';
import { ClaudeAdapter } from './claude';

export { BaseAdapter } from './base';

export function createAdapter(toolType: ToolType): BaseAdapter {
  switch (toolType) {
    case 'codex':
      return new CodexAdapter();
    case 'claude':
      return new ClaudeAdapter();
    default:
      throw new Error(`Unknown tool type: ${toolType}`);
  }
}
