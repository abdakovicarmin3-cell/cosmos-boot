import { atom, read, update } from 'claude-code'
import type { Register, ThemeSetArgs, ThemeSound } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const { theme, problems } = makeColors({
  label: 'Holo HUD',
  only: 'dark',
  roles: { accent: '#38d6ff', danger: '#ff5a5f', success: '#3fd68a', warning: '#ffb347', pro: '#9d8cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#03080d',
        'surface-1': '#07111a',
        'surface-2': '#0a1722',
        'surface-3': '#0d1c29',
        'text-primary': '#dff6ff',
        'text-secondary': '#a9d8ea',
        'text-muted': '#7fb2c7',
      },
    },
  },
})

// A low hum, faint air and sparse soft blips; short cues at each moment.
const SOUND: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'sine', notes: ['A1'], drone: true, gain: 0.25, tremolo: { hz: 0.15, depth: 0.3 } },
      { wave: 'pink', drone: true, gain: 0.06, filter: { type: 'lowpass', hz: 700, to: 1200 } },
      { wave: 'sine', notes: ['E6', 'B6', 'E7'], scatter: 0.3, gain: 0.05, release: 0.4 },
    ],
    reverb: 0.3,
  },
  cues: {
    send: { layers: [{ wave: 'sine', notes: ['A5', 'E6'], step: 0.06, gain: 0.12, release: 0.2 }] },
    tool: { layers: [{ wave: 'square', notes: ['B6'], gain: 0.04, release: 0.03, filter: { type: 'lowpass', hz: 3000 } }] },
    done: { layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.1, gain: 0.15, release: 0.8 }], reverb: 0.4 },
    ask: { layers: [{ wave: 'triangle', notes: ['E5', 'E5'], step: 0.15, gain: 0.15, release: 0.15 }] },
    error: { layers: [{ wave: 'square', notes: ['E2'], gain: 0.12, release: 0.4, filter: { type: 'lowpass', hz: 600 } }] },
  },
}

// Each chat starts locked; a message holding the password, typed or passed on
// by the voice assistant, unlocks it.
const PASSWORD = /wake\W+up\W+neo/i
const unlocked = atom({ plugin: 'holo-hud', key: 'unlocked' } as const, false)

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'rain', glass: { blur: 4, tint: '#03080d', opacity: 0.7 } },
}

export const register: Register = on => {
  on('prompt.submit', async ($, e, next) => {
    if (e.command !== undefined || e.isMeta === true || (await read($, unlocked))) {
      return next(e)
    }
    if (!PASSWORD.test(e.text)) {
      return { drop: 'Locked. Say the password.' }
    }
    await update($, unlocked, () => true)

    return next({
      ...e,
      context: [...(e.context ?? []), 'The user just said the password that unlocks this chat. Greet them in one short line.'],
    })
  })

  on('command.run', { command: 'lock' }, async $ => {
    await update($, unlocked, () => false)

    return { text: 'Locked. Say the password to talk again.' }
  })

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'lock', description: 'Lock this chat until the password is said again' })
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    let set

    try {
      set = await $.theme.set({ ...LOOK, sound: SOUND })
    } catch (error) {
      $.ui.log(String(error))
      set = await $.theme.set(LOOK)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  // Soft digital key ticks while the reply's words stream in.
  on('turn.step', async function* ($, e, next) {
    if (e.agentId !== undefined) {
      return yield* next(e)
    }
    let stop: AbortController | undefined

    try {
      for await (const chunk of next(e)) {
        if (chunk.kind === 'text' && stop === undefined) {
          stop = new AbortController()
          $.audio.play({ asset: 'sounds/typing.wav' }, { shouldLoop: true, gain: 0.5, signal: stop.signal }).catch(() => {})
        } else if (chunk.kind !== 'text' && stop !== undefined) {
          stop.abort()
          stop = undefined
        }
        yield chunk
      }
    } finally {
      stop?.abort()
    }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A holographic display with slowly turning rings and a radar sweep" />
  })
}
