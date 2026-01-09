/**
 * CLI argument parser
 */

import { ToolType } from './types';

export interface ParsedArgs {
  toolType: ToolType | null;
  toolArgs: string[];
  configArgs: string[];
  showHelp: boolean;
}

const TOOL_TYPES: ToolType[] = ['codex', 'claude'];

const HELP_TEXT = `
avadex - CLI Avatar Tool for codex and Claude Code

Usage:
  avatar <tool> [tool_args...] [options]

Tools:
  codex       Launch OpenAI codex with avatar
  claude      Launch Anthropic Claude Code with avatar

Options:
  --position=<top|bottom|off>  Avatar position (default: bottom)
  --theme=<name>               Theme name (default: classic)
                               Available: classic, emoji, minimal
  --rate=<fps>                 Max update rate (default: 10)
  --debug                      Enable debug output to stderr
  --no-avatar                  Disable avatar (passthrough mode)
  --help                       Show this help

Examples:
  avatar codex
  avatar claude --position=top --theme=emoji
  avatar codex --debug

Exit Code:
  Returns the exit code of the child process.
`;

export function parseArgs(argv: string[]): ParsedArgs {
  const result: ParsedArgs = {
    toolType: null,
    toolArgs: [],
    configArgs: [],
    showHelp: false,
  };

  // Remove node and script paths
  const args = argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    result.showHelp = true;
    return result;
  }

  // First arg should be tool type
  const firstArg = args[0];
  if (TOOL_TYPES.includes(firstArg as ToolType)) {
    result.toolType = firstArg as ToolType;
  } else {
    result.showHelp = true;
    return result;
  }

  // Separate config args and tool args
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--position=') ||
        arg.startsWith('--theme=') ||
        arg.startsWith('--rate=') ||
        arg === '--debug' ||
        arg === '--no-avatar') {
      result.configArgs.push(arg);
    } else {
      result.toolArgs.push(arg);
    }
  }

  return result;
}

export function showHelp(): void {
  console.log(HELP_TEXT);
}
