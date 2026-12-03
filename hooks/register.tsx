import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Phase } from '../types'

const phase = atom({ plugin: 'prompt-master', key: 'phase' } as const, 'idle' as Phase)
const original = atom({ plugin: 'prompt-master', key: 'original' } as const, null as string | null)

const REWRITER = `You are Prompt Master. You turn a person's rough, hastily typed request into a clear, effective prompt for Claude, an AI coding and general-purpose assistant.

Rules:
- Keep the person's intent exactly. Never change what they are asking for, and never add requirements, facts, file names, numbers or constraints they did not state or clearly imply.
- Fix spelling, grammar and vague wording. Resolve shorthand only when the meaning is obvious.
- Lead with the goal in one direct sentence. Then add, only where it helps: relevant context the draft gives, the specific steps or requirements, constraints, and what a good result looks like (format, scope, done-criteria).
- Use short bullet lists for several parallel requirements. Keep a simple request short: a one-line ask stays a few sentences, not an essay.
- Keep code, commands, paths, URLs, identifiers, quoted text and error messages exactly as written.
- Write in the same language as the draft, in the person's own voice ("I", "my"), addressed to the assistant.
- If something essential is ambiguous, do not guess: add one short line at the end asking the assistant to state its assumption or ask before acting on that point.
- Output ONLY the rewritten prompt. No preamble, no explanation, no quotes, no code fences around the whole thing, no headings like "Rewritten prompt".`

/** Strips wrappers a model sometimes adds despite the rules. */
const clean = (text: string): string => {
  let out = text.trim()
  const fenced = /^```[a-zA-Z]*\n([\s\S]*?)\n```$/.exec(out)
  if (fenced?.[1] !== undefined) out = fenced[1].trim()
  out = out.replace(/^<\/?(rewritten_prompt|prompt)>\s*/i, '').replace(/\s*<\/(rewritten_prompt|prompt)>$/i, '')
  out = out.replace(/^(here(?:'s| is) (?:the |your )?(?:rewritten|improved) prompt:?)\s*/i, '')

  return out.trim()
}

type Rewrite = { ok: true; text: string } | { ok: false; why: string }

/** Asks the session's own model to rewrite `draft`. */
const rewrite = async ($: EngineInterface, draft: string): Promise<Rewrite> => {
  const model = await $.session.model()
  const r = await $.model.complete({
    model,
    system: REWRITER,
    prompt: `Rewrite this rough prompt. Reply with the rewritten prompt only.\n\n<rough_prompt>\n${draft}\n</rough_prompt>`,
    maxTokens: 4096,
    effort: 'medium',
    timeoutMs: 90_000,
  })
  if (!r.isAnswered) {
    const why =
      r.reason === 'aborted' ? 'it timed out' : r.reason === 'empty-reply' ? 'the model returned nothing' : `the API returned an error (${r.status})`

    return { ok: false, why }
  }
  const text = clean(r.text)

  return text ? { ok: true, text } : { ok: false, why: 'the model returned nothing' }
}

/** Rewrites whatever is in the prompt box and puts the result back in it. */
const rewriteDraft = async ($: EngineInterface): Promise<void> => {
  if ((await read($, phase)) === 'busy') return
  const { text: draft } = await $.prompt.read()
  if (!draft.trim()) {
    $.ui.toast('Type a rough prompt first, then press Prompt Master.')

    return
  }
  await update($, phase, () => 'busy')
  $.ui.status('Prompt Master: rewriting…')
  try {
    const result = await rewrite($, draft)
    if (!result.ok) {
      $.ui.toast(`Prompt Master could not rewrite: ${result.why}.`)

      return
    }
    const { text: now } = await $.prompt.read()
    if (now !== draft) {
      $.ui.toast('Your draft changed while rewriting, so it was left as is. Press Prompt Master again.')

      return
    }
    const filled = await $.prompt.fill({ text: result.text, mode: 'replace' })
    if (!filled.isFilled) {
      $.ui.toast('Prompt Master could not reach the prompt box.')

      return
    }
    await update($, original, () => draft)
  } finally {
    await update($, phase, () => 'idle')
    $.ui.status(undefined)
  }
}

const undo = async ($: EngineInterface): Promise<void> => {
  const before = await read($, original)
  if (before === null) return
  await $.prompt.fill({ text: before, mode: 'replace' })
  await update($, original, () => null)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-master',
      description: 'Rewrite a rough prompt into a better one and put it in the prompt box',
      argumentHint: '[rough prompt]',
      immediate: true,
    })

    return next(e)
  })

  on('command.run', { command: 'prompt-master' }, async ($, e) => {
    const draft = e.args.trim()
    if (!draft) {
      return { text: 'Usage: /prompt-master <rough prompt>. Or type your draft and press the Prompt Master button above the prompt box.', isTextDisplayOnly: true }
    }
    await update($, phase, () => 'busy')
    try {
      const result = await rewrite($, draft)
      if (!result.ok) return { text: `Prompt Master could not rewrite: ${result.why}.`, isTextDisplayOnly: true }
      const filled = await $.prompt.fill({ text: result.text, mode: 'replace' })
      if (filled.isFilled) await update($, original, () => draft)

      return {
        text: filled.isFilled ? 'Rewritten prompt is in the prompt box. Edit it or press Enter to send.' : `Rewritten prompt:\n\n${result.text}`,
        isTextDisplayOnly: true,
      }
    } finally {
      await update($, phase, () => 'idle')
    }
  })

  // Once a prompt is sent, there is nothing left to undo.
  on('prompt.submit', async ($, e, next) => {
    await update($, original, () => null)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const isBusy = (await read($, phase)) === 'busy'
    const canUndo = (await read($, original)) !== null

    return (
      <Box flexDirection="row" gap={1}>
        {isBusy ? (
          <Text dimColor>✨ Prompt Master is rewriting your draft…</Text>
        ) : (
          <Button key="prompt-master" label="✨ Prompt Master" variant="primary" onPress={() => rewriteDraft($)} />
        )}
        {canUndo && !isBusy && <Button key="undo" label="Undo rewrite" dimColor onPress={() => undo($)} />}
      </Box>
    )
  })
}
