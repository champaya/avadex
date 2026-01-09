/**
 * PTY (Pseudo Terminal) manager for child process execution
 */

import * as pty from 'node-pty';
import { EventEmitter } from 'events';
import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { ToolType } from '../types';

export interface PTYManagerOptions {
  toolType: ToolType;
  toolArgs: string[];
  debug: boolean;
}

export class PTYManager extends EventEmitter {
  private ptyProcess: pty.IPty | null = null;
  private options: PTYManagerOptions;

  constructor(options: PTYManagerOptions) {
    super();
    this.options = options;
  }

  /** Resolve command path and determine how to execute it */
  private resolveCommand(toolType: string, debug: boolean): { cmd: string; args: string[] } {
    try {
      // Try to find the command using 'which'
      const fullPath = execSync(`which ${toolType}`, { encoding: 'utf8' }).trim();

      if (debug) {
        console.error(`[debug] Resolved ${toolType} to: ${fullPath}`);
      }

      // Check if it's a Node.js script by reading the shebang
      if (existsSync(fullPath)) {
        try {
          const firstLine = readFileSync(fullPath, 'utf8').split('\n')[0];
          if (firstLine.includes('node')) {
            if (debug) {
              console.error(`[debug] Detected Node.js script, using 'node' to execute`);
            }
            // Execute via node
            return { cmd: 'node', args: [fullPath] };
          }
        } catch (readError) {
          // If we can't read the file, fall through to direct execution
          if (debug) {
            console.error(`[debug] Could not read shebang, will try direct execution`);
          }
        }
      }

      // Use the resolved full path
      return { cmd: fullPath, args: [] };
    } catch (error) {
      // 'which' failed, try direct execution
      if (debug) {
        console.error(`[debug] 'which' failed, will try direct execution of ${toolType}`);
      }
      return { cmd: toolType, args: [] };
    }
  }

  /** Start the child process with PTY */
  start(): void {
    const { toolType, toolArgs, debug } = this.options;

    // Get terminal size
    const cols = process.stdout.columns || 80;
    const rows = process.stdout.rows || 24;

    if (debug) {
      console.error(`[debug] Starting ${toolType} with PTY (${cols}x${rows})`);
      console.error(`[debug] Args: ${JSON.stringify(toolArgs)}`);
    }

    try {
      // Resolve how to execute the command
      const { cmd, args } = this.resolveCommand(toolType, debug);
      const allArgs = [...args, ...toolArgs];

      if (debug) {
        console.error(`[debug] Executing: ${cmd} ${allArgs.join(' ')}`);
      }

      this.ptyProcess = pty.spawn(cmd, allArgs, {
        name: 'xterm-256color',
        cols,
        rows,
        cwd: process.cwd(),
        env: process.env as { [key: string]: string },
      });

      // Forward PTY output to stdout (passthrough)
      this.ptyProcess.onData((data: string) => {
        process.stdout.write(data);
        this.emit('data', data);
      });

      // Handle exit
      this.ptyProcess.onExit(({ exitCode, signal }) => {
        if (debug) {
          console.error(`[debug] Child exited: code=${exitCode}, signal=${signal}`);
        }
        this.emit('exit', exitCode);
      });

      // Handle terminal resize
      process.stdout.on('resize', () => {
        if (this.ptyProcess) {
          const newCols = process.stdout.columns || 80;
          const newRows = process.stdout.rows || 24;
          this.ptyProcess.resize(newCols, newRows);
          if (debug) {
            console.error(`[debug] Terminal resized: ${newCols}x${newRows}`);
          }
        }
      });

    } catch (error) {
      if (debug) {
        console.error(`[debug] Failed to spawn ${toolType}:`, error);
      }
      throw new Error(`Failed to start ${toolType}: ${(error as Error).message}`);
    }
  }

  /** Write to PTY stdin */
  write(data: string): void {
    if (this.ptyProcess) {
      this.ptyProcess.write(data);
    }
  }

  /** Kill the child process */
  kill(signal?: string): void {
    if (this.ptyProcess) {
      this.ptyProcess.kill(signal);
    }
  }

  /** Check if process is running */
  isRunning(): boolean {
    return this.ptyProcess !== null;
  }
}
