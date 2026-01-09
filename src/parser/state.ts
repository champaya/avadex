/**
 * State machine for phase management with hysteresis and timeouts
 */

import { EventEmitter } from 'events';
import { Phase, StateChange, Config } from '../types';

export class StateMachine extends EventEmitter {
  private currentPhase: Phase = 'idle';
  private config: Config;

  private lastTransitionTime: number = Date.now();
  private lastOutputTime: number = Date.now();

  private stickyTimer: NodeJS.Timeout | null = null;
  private debounceTimer: NodeJS.Timeout | null = null;
  private waitingTimer: NodeJS.Timeout | null = null;

  private pendingPhase: Phase | null = null;

  constructor(config: Config) {
    super();
    this.config = config;
    this.startWaitingTimer();
  }

  /** Get current phase */
  getCurrentPhase(): Phase {
    return this.currentPhase;
  }

  /** Request phase transition */
  requestTransition(newPhase: Phase, reason?: string): void {
    if (newPhase === this.currentPhase) {
      return;
    }

    // Update last output time (for waiting timeout)
    this.lastOutputTime = Date.now();
    this.resetWaitingTimer();

    // Apply debouncing
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    this.pendingPhase = newPhase;

    this.debounceTimer = setTimeout(() => {
      this.applyTransition(newPhase, reason);
    }, this.config.debounceTime);
  }

  /** Force immediate transition (for exit codes) */
  forceTransition(newPhase: Phase, reason?: string): void {
    this.clearAllTimers();
    this.doTransition(newPhase, reason);
  }

  /** Apply transition with hysteresis */
  private applyTransition(newPhase: Phase, reason?: string): void {
    const now = Date.now();
    const timeSinceTransition = now - this.lastTransitionTime;

    // Check hysteresis (sticky duration)
    if (timeSinceTransition < this.config.stickyDuration) {
      // Too soon, delay
      if (this.stickyTimer) {
        clearTimeout(this.stickyTimer);
      }
      this.stickyTimer = setTimeout(() => {
        this.doTransition(newPhase, reason);
      }, this.config.stickyDuration - timeSinceTransition);
      return;
    }

    this.doTransition(newPhase, reason);
  }

  /** Actually perform transition */
  private doTransition(newPhase: Phase, reason?: string): void {
    const oldPhase = this.currentPhase;
    this.currentPhase = newPhase;
    this.lastTransitionTime = Date.now();

    const change: StateChange = {
      from: oldPhase,
      to: newPhase,
      timestamp: this.lastTransitionTime,
      reason,
    };

    this.emit('change', change);

    if (this.config.debug) {
      console.error(`[debug] State: ${oldPhase} -> ${newPhase}${reason ? ` (${reason})` : ''}`);
    }
  }

  /** Start waiting timeout timer */
  private startWaitingTimer(): void {
    this.waitingTimer = setInterval(() => {
      const now = Date.now();
      const timeSinceOutput = now - this.lastOutputTime;

      if (timeSinceOutput > this.config.waitingTimeout) {
        if (this.currentPhase !== 'waiting' &&
            this.currentPhase !== 'done' &&
            this.currentPhase !== 'error') {
          this.requestTransition('waiting', 'timeout');
        }
      }
    }, 500);
  }

  /** Reset waiting timer */
  private resetWaitingTimer(): void {
    // Just update lastOutputTime, timer continues running
    this.lastOutputTime = Date.now();
  }

  /** Clear all timers */
  private clearAllTimers(): void {
    if (this.stickyTimer) {
      clearTimeout(this.stickyTimer);
      this.stickyTimer = null;
    }
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (this.waitingTimer) {
      clearInterval(this.waitingTimer);
      this.waitingTimer = null;
    }
  }

  /** Cleanup */
  destroy(): void {
    this.clearAllTimers();
    this.removeAllListeners();
  }
}
