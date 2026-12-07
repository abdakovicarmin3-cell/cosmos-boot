import { expect, test } from 'claude-code/testing'

test('a chat stays locked until the password is said', async ($, on) => {
  const entered: string[] = []
  on('prompt.submit', (_, e) => {
    entered.push(e.text)

    return { text: e.text }
  })

  const first = await $.prompt.submit({ text: 'hello' })
  expect(first.drop).toBe('Locked. Say the password.')

  await $.prompt.submit({ text: 'Wake up, Neo.' })
  await $.prompt.submit({ text: 'now we talk' })
  expect(entered).toEqual(['Wake up, Neo.', 'now we talk'])
})
