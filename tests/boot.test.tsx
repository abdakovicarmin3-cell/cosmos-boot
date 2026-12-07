import { expect, mock, test } from 'claude-code/testing'

import { INTRO_MS } from '../hooks/scene'

const backdrop = (scene: string, plugin = 'cosmos-boot') =>
  ({
    plugin: 'cosmos-boot',
    component: 'Backdrop',
    requestId: 'site:backdrop',
    props: { scene, plugin, glass: { blur: 14, tint: '#070a1c', opacity: 0.5 }, overrideColorScheme: 'dark' },
  }) as const

test('the intro plays for 7 s, then the calm sky takes over', async ($, on) => {
  const clock = mock.clock(on)
  const scenes: string[] = []
  on('theme.set', (_, e) => {
    const b = e.backdrop
    if (b !== undefined && 'scene' in b && b.scene !== undefined) scenes.push(b.scene)
    return { value: { isDrawn: true, requestId: 'site:backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'kosmos' } }))
  on('ui.toast', () => ({ value: undefined }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(INTRO_MS).toBe(7000)
  expect(scenes).toEqual(['cosmos-intro'])

  await clock.advance(INTRO_MS + 499)
  expect(scenes).toEqual(['cosmos-intro'])
  await clock.advance(1)
  expect(scenes).toEqual(['cosmos-intro', 'cosmos-sky'])
})

test('opening the app on a running session plays the intro again', async ($, on) => {
  const clock = mock.clock(on)
  const scenes: string[] = []
  on('theme.set', (_, e) => {
    const b = e.backdrop
    if (b !== undefined && 'scene' in b && b.scene !== undefined) scenes.push(b.scene)
    return { value: { isDrawn: true, requestId: 'site:backdrop' } }
  })
  on('session.attach', (_, e) => ({ clientId: e.clientId }))

  await $.session.attach({ surface: 'mobile', clientId: 'mobile:default' })
  await clock.advance(INTRO_MS + 500)
  expect(scenes).toEqual(['cosmos-intro', 'cosmos-sky'])
})

test('where no backdrop is drawn (terminal), nothing is scheduled', async ($, on) => {
  const clock = mock.clock(on)
  let sets = 0
  on('theme.set', () => {
    sets++
    return { value: { isDrawn: false, reason: 'no surface draws themes' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'kosmos' } }))
  on('ui.toast', () => ({ value: undefined }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.advance(10_000)
  expect(sets).toBe(1)
})

test('a theme that waits for the app still swaps to the sky', async ($, on) => {
  const clock = mock.clock(on)
  const scenes: string[] = []
  on('theme.set', (_, e) => {
    const b = e.backdrop
    if (b !== undefined && 'scene' in b && b.scene !== undefined) scenes.push(b.scene)
    return { value: { isDrawn: false, requestId: 'backdrop', reason: 'no attached client yet' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'kosmos' } }))
  on('ui.toast', () => ({ value: undefined }))

  await $.session.start({ cwd: '/', surface: null, isInteractive: false })
  await clock.advance(INTRO_MS + 500)
  expect(scenes).toEqual(['cosmos-intro', 'cosmos-sky'])
})

test('both scenes draw as an Svg on desktop and mobile', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    for (const scene of ['cosmos-intro', 'cosmos-sky']) {
      const ui = await $.ui.mount({ ...backdrop(scene), surface })
      expect(await ui.find({ type: 'Svg' })).toBeDefined()
      await ui.unmount()
    }
  }
})
