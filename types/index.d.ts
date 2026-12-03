export type Phase = 'idle' | 'busy'

declare module 'claude-code' {
  interface PluginState {
    'prompt-master': {
      /** Whether a rewrite is running. */
      phase: Phase
      /** The draft as it was before the last rewrite, for Undo; null when there is nothing to undo. */
      original: string | null
    }
  }
}
