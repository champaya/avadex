/**
 * Base adapter interface
 */

import { PatternDict, ToolType } from '../types';

export abstract class BaseAdapter {
  abstract getToolType(): ToolType;
  abstract getPatterns(): PatternDict;

  /** Optional: detect if tool is in interactive mode */
  isInteractive(data: string): boolean {
    return true;
  }

  /** Optional: detect exit messages */
  isExitMessage(data: string): boolean {
    return false;
  }
}
