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

test('the password passed on from a voice call unlocks too', async ($, on) => {
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const relayed = await $.prompt.submit({ text: 'The user said aloud: "Wake up, Neo." Please continue.' })
  expect(relayed.drop).toBeUndefined()
})
