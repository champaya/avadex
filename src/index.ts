/**
 * Main entry point for avadex
 */

import { parseArgs, showHelp } from './cli';
import { loadConfig } from './config';
import { PTYManager } from './pty/manager';
import { AvatarRenderer } from './renderer/avatar';
import { ANSI } from './renderer/ansi';
import { OutputParser } from './parser/output';
import { StateMachine } from './parser/state';
import { createAdapter } from './adapters';
import { Phase } from './types';

async function main(): Promise<number> {
  const parsed = parseArgs(process.argv);

  if (parsed.showHelp || !parsed.toolType) {
    showHelp();
    return parsed.toolType === null && !parsed.showHelp ? 1 : 0;
  }

  const config = loadConfig(parsed.configArgs);

  if (config.debug) {
    console.error('[debug] Config:', JSON.stringify(config, null, 2));
  }

  // Create adapter for tool type
  const adapter = createAdapter(parsed.toolType);

  // Initialize components
  const avatarRenderer = new AvatarRenderer(config);
  const outputParser = new OutputParser(adapter.getPatterns());
  const stateMachine = new StateMachine(config);

  // PTY manager
  const ptyManager = new PTYManager({
    toolType: parsed.toolType,
    toolArgs: parsed.toolArgs,
    debug: config.debug,
  });

  // Hook up state machine to avatar renderer
  stateMachine.on('change', (change) => {
    avatarRenderer.render(change.to);
  });

  // Hook up PTY output to parser and state machine
  ptyManager.on('data', (data: string) => {
    // Check for alternate screen sequences
    if (ANSI.isAlternateScreenEnter(data)) {
      avatarRenderer.setAlternateScreen(true);
      if (config.debug) {
        console.error('[debug] Alternate screen detected: enter');
      }
    }
    if (ANSI.isAlternateScreenExit(data)) {
      avatarRenderer.setAlternateScreen(false);
      if (config.debug) {
        console.error('[debug] Alternate screen detected: exit');
      }
    }

    // Parse output for phase detection
    const detectedPhase = outputParser.processChunk(data);
    if (detectedPhase) {
      stateMachine.requestTransition(detectedPhase, `pattern match: ${detectedPhase}`);
    }
  });

  // Setup stdin forwarding (raw mode)
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
  }
  process.stdin.on('data', (data: Buffer) => {
    ptyManager.write(data.toString());
  });

  // Start child process
  try {
    ptyManager.start();

    // Initial avatar render
    avatarRenderer.render('idle');
  } catch (error) {
    console.error(`Error: ${(error as Error).message}`);
    if (config.debug) {
      console.error((error as Error).stack);
    }
    return 1;
  }

  // Wait for exit
  return new Promise<number>((resolve) => {
    ptyManager.on('exit', (exitCode: number) => {
      // Update avatar based on exit code
      const finalPhase: Phase = exitCode === 0 ? 'done' : 'error';
      stateMachine.forceTransition(finalPhase, `exit code: ${exitCode}`);

      // Give a brief moment for final render
      setTimeout(() => {
        // Clean up
        avatarRenderer.clear();
        stateMachine.destroy();

        // Restore terminal
        if (process.stdin.isTTY) {
          process.stdin.setRawMode(false);
        }

        resolve(exitCode);
      }, 100);
    });
  });
}

// Run and exit with child's exit code
main()
  .then((code) => {
    process.exit(code);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
