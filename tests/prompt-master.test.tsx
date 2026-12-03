import { expect, test } from 'claude-code/testing'
import type { ModelCompleteResult } from 'claude-code'

const BAND = {
  plugin: 'prompt-master',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 5,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 5 },
    view: {},
  },
} as const
const USAGE = { input_tokens: 10, output_tokens: 20, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  test(`the button rewrites the draft and Undo restores it on ${surface}`, async ($, on) => {
    let box = 'fix login bug pls its broken'
    const asked: string[] = []
    on('session.model', () => ({ value: 'claude-test' }))
    on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
    on('prompt.fill', (_, e) => {
      box = e.text

      return { isFilled: true, text: e.text, cursor: e.text.length }
    })
    on('model.complete', (_, e) => {
      asked.push(e.prompt)

      const value: ModelCompleteResult = { isAnswered: true, text: '```\nPlease fix the login bug.\n```', usage: USAGE, model: 'claude-test' }

      return { value }
    })

    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ key: 'undo' })).toBeUndefined()
    await ui.press({ key: 'prompt-master' })

    expect(asked[0]).toContain('fix login bug pls its broken')
    expect(box).toBe('Please fix the login bug.')

    await ui.press({ key: 'undo' })
    expect(box).toBe('fix login bug pls its broken')
    expect(await ui.find({ key: 'undo' })).toBeUndefined()
    await ui.unmount()
  })
}

test('an empty draft is left alone and calls no model', async ($, on) => {
  let calls = 0
  on('prompt.read', () => ({ value: { text: '   ', cursor: 0 } }))
  on('model.complete', () => {
    calls += 1

    const value: ModelCompleteResult = { isAnswered: false, reason: 'empty-reply', usage: USAGE }

    return { value }
  })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await ui.press({ key: 'prompt-master' })
  expect(calls).toBe(0)
  await ui.unmount()
})
