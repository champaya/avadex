# avadex

**CLI Avatar Tool for codex and Claude Code**

Visualize AI state with animated avatars while using OpenAI codex or Anthropic Claude Code CLI tools.

## 🎯 Features

- **Non-intrusive**: Wraps codex/claude without modifying their output
- **Real-time avatars**: Animated avatars reflect AI state (thinking, writing, waiting, etc.)
- **Smart detection**: Heuristic-based phase detection from stdout patterns
- **Flexible display**: Top/bottom/off positioning, multiple themes
- **Safe defaults**: Auto-disables in non-TTY environments
- **Passthrough mode**: Original tool experience with `--no-avatar`

## 📦 Installation

```bash
npm install -g avadex
```

Or build from source:

```bash
git clone <repository>
cd avadex
npm install
npm run build
npm link
```

## 🚀 Usage

### Basic

```bash
# Launch codex with avatar
avatar codex

# Launch Claude Code with avatar
avatar claude
```

### Options

```bash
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
  --help                       Show help
```

### Examples

```bash
# Use emoji theme at top
avatar claude --theme=emoji --position=top

# Debug mode with codex
avatar codex --debug

# Passthrough mode (no avatar)
avatar claude --no-avatar

# Pass arguments to the underlying tool
avatar codex --some-codex-option
```

## 🎨 Themes

### Classic (default)
```
(・ω・) … thinking
(・ω・) ✎ writing
(・ω・) ⏳ waiting
(・ω・) ✓ done
(；ω；) ! error
```

### Emoji
```
🤔 … thinking
✍️ ✎ writing
⏳ ⏳ waiting
✅ ✓ done
❌ ! error
```

### Minimal
```
◐ … thinking
◒ ✎ writing
◓ ⏳ waiting
● ✓ done
✕ ! error
```

## 🔧 How It Works

1. **PTY Wrapper**: Launches codex/claude in a pseudo-terminal
2. **Output Analysis**: Parses stdout for keywords (thinking, writing, etc.)
3. **State Machine**: Manages phase transitions with debouncing and hysteresis
4. **Avatar Rendering**: Updates a fixed single line without disrupting output

### Phase Detection

The tool uses pattern matching to detect AI activity:

- **thinking**: Keywords like "analyzing", "considering", "understanding"
- **planning**: Keywords like "plan", "steps", "approach"
- **writing**: Keywords like "creating", "updating", "modifying"
- **waiting**: Inactivity timeout (2.5s default)
- **done/error**: Based on exit code

## 🛡️ Safety Features

- **Non-TTY detection**: Auto-disables avatar in pipes/redirects
- **Alternate screen handling**: Detects full-screen UIs and adapts
- **No output modification**: Original output is never altered
- **Exit code preservation**: Returns child process exit code

## 📁 Project Structure

```
avadex/
├── bin/            # Executable entry point
├── src/
│   ├── adapters/   # Tool-specific adapters (codex, claude)
│   ├── config/     # Configuration and defaults
│   ├── parser/     # Output parsing and state machine
│   ├── pty/        # PTY process management
│   ├── renderer/   # Avatar rendering and ANSI control
│   ├── cli.ts      # CLI argument parser
│   ├── types.ts    # TypeScript definitions
│   └── index.ts    # Main entry point
├── docs/
│   └── REQUIREMENTS.md  # Detailed requirements (Japanese)
└── package.json
```

## 🐛 Debug Mode

Enable debug output to stderr:

```bash
avatar claude --debug
```

Debug output includes:
- Configuration values
- State transitions
- Pattern matches
- Alternate screen detection
- PTY events

## ⚙️ Configuration

Currently supports CLI options. Future versions may support:
- Environment variables
- Config files (`~/.config/avatar/config.json`)
- Custom pattern dictionaries per tool

## 📝 Requirements

- Node.js >= 18.0.0
- macOS or Linux (Windows via ConPTY, experimental)
- Terminal with ANSI escape sequence support
- codex or claude CLI installed

## 🤝 Contributing

Contributions welcome! See [REQUIREMENTS.md](docs/REQUIREMENTS.md) for detailed specifications.

## 📄 License

MIT

## 🙏 Acknowledgments

- Built with [node-pty](https://github.com/microsoft/node-pty)
- Inspired by the need for better AI CLI UX
