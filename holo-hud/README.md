# holo-hud

A holographic HUD behind the chat in the Claude desktop and mobile apps: slowly turning cyan rings, a radar sweep, scrolling data bars and a faint grid on dark navy, with the app's colours in matching cyan and navy. In the desktop app, press the speaker in the session's title bar for a soft hum with occasional blips, plus short sounds when you send a message and when Claude finishes. Soft key ticks play while Claude's reply is being written.

Each chat starts locked: messages are held back until you type `Wake up, Neo`, or say it on a voice call so the voice assistant passes it on. `/lock` locks the chat again. This is a fun gate, not security: anyone who can type in the chat can say the password.

## Install

At the prompt of a terminal session:

```
/plugin install holo-hud --marketplace abdakovicarmin3-cell/cosmos-boot
```

From a shell:

```
claude plugin install holo-hud --marketplace abdakovicarmin3-cell/cosmos-boot
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `abdakovicarmin3-cell/cosmos-boot`, then Add plugin and pick holo-hud.
