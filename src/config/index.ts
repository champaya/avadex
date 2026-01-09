/**
 * Configuration loader
 */

import { Config } from '../types';
import { DEFAULT_CONFIG } from './default';

export { THEMES, getDefaultPatterns } from './default';

/** Parse CLI arguments and merge with defaults */
export function parseConfig(args: string[]): Partial<Config> {
  const config: Partial<Config> = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg.startsWith('--position=')) {
      const val = arg.split('=')[1] as Config['position'];
      if (['top', 'bottom', 'off'].includes(val)) {
        config.position = val;
      }
    } else if (arg.startsWith('--theme=')) {
      config.theme = arg.split('=')[1];
    } else if (arg.startsWith('--rate=')) {
      const rate = parseInt(arg.split('=')[1], 10);
      if (!isNaN(rate) && rate > 0) {
        config.rate = rate;
      }
    } else if (arg === '--debug') {
      config.debug = true;
    } else if (arg === '--no-avatar') {
      config.noAvatar = true;
    }
  }

  return config;
}

/** Load and merge configuration */
export function loadConfig(cliArgs: string[]): Config {
  const cliConfig = parseConfig(cliArgs);

  // Future: merge with env vars and config file
  const config: Config = {
    ...DEFAULT_CONFIG,
    ...cliConfig,
  };

  // Auto-disable avatar if not TTY
  if (!process.stdout.isTTY) {
    config.noAvatar = true;
    config.position = 'off';
  }

  return config;
}
