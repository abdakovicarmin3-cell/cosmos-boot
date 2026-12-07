import type { EngineInterface, Register, ThemeSetArgs, Timer } from 'claude-code'

import { INTRO, INTRO_MS, SKY } from './scene'

// The two scenes this mod draws behind the conversation.
const INTRO_SCENE = 'cosmos-intro'
const SKY_SCENE = 'cosmos-sky'

// Untested guess: dark frosted panels at about half opacity keep the chat
// readable while the sky stays visible.
const look = (scene: string): ThemeSetArgs => ({
  backdrop: { scene, glass: { blur: 14, tint: '#070a1c', opacity: 0.5 } },
  overrideColorScheme: 'dark',
})

let toSky: Timer | undefined

// Plays the intro, then swaps in the calm sky half a second after it faded,
// so a later redraw of the backdrop never replays the intro.
async function playIntro($: EngineInterface): Promise<string> {
  toSky?.cancel()
  const set = await $.theme.set(look(INTRO_SCENE))
  const report = set.isDrawn ? 'getekend door de app' : `niet getekend: ${set.reason}`
  if (!set.isDrawn && set.requestId === undefined) {
    // The terminal and editors draw no backdrop: nothing to play there.
    // With a requestId the theme stands and draws once an app attaches.
    return report
  }
  toSky = $.clock.after(INTRO_MS + 500, () => {
    void $.theme.set(look(SKY_SCENE))
  })
  return report
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    const report = await playIntro($)
    $.ui.toast(`cosmos-boot geladen: ${report}`)
    await $.command
      .register({
        name: 'kosmos',
        description: 'Play the cosmos-boot start-up animation again and say what the app answered',
      })
      .catch(() => undefined)
    return result
  })

  on('command.run', { command: 'kosmos' }, async $ => {
    const report = await playIntro($)
    const surfaces = await $.session.surfaces()
    return {
      text: `cosmos-boot: achtergrond ${report}. Schermen die deze sessie tekenen: ${surfaces.length === 0 ? 'geen' : surfaces.join(', ')}.`,
    }
  })

  // Opening the app on a running session counts as opening Claude too.
  on('session.attach', async ($, e, next) => {
    const result = await next(e)
    if (e.surface === 'desktop' || e.surface === 'mobile') {
      await playIntro($)
    }
    return result
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    if (e.props.plugin !== 'cosmos-boot') return next(e)
    const { Svg } = $.ui.resolve(e)
    if (e.props.scene === INTRO_SCENE) {
      return <Svg source={INTRO} alt="Start-up: a starry sky with orbiting planets, the Claude spark and code typing itself" isInteractive />
    }
    if (e.props.scene === SKY_SCENE) {
      return <Svg source={SKY} alt="A calm starry sky with slowly orbiting planets" isInteractive />
    }
    return next(e)
  })
}
