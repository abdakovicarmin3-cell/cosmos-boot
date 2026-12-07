# matrix-rain

Green digital rain on a pure black background, behind the chat in the Claude desktop and mobile apps. Columns of mirrored characters fall at different speeds, each with a bright leading character. The app's colours turn black and green to match. In the desktop app, press the speaker in the session's title bar to hear a low hum with soft digital blips, plus short sounds when you send a message and when Claude finishes. Soft digital key ticks play while Claude's reply is being written (`sounds/typing.wav`, made by `scripts/build-typing.py`).

Each chat starts locked: messages are held back until you type `Wake up, Neo`, or say it on a voice call so the voice assistant passes it on. `/lock` locks the chat again. This is a fun gate, not security: anyone who can type in the chat can say the password.

The terminal and editors draw no backdrop. Run `python3 scripts/build-scene.py` to regenerate the scene, then paste `scene.json` into `hooks/scene.ts`.

## Install

At the prompt of a terminal session:

```
/plugin install matrix-rain --marketplace abdakovicarmin3-cell/cosmos-boot
```

From a shell:

```
claude plugin install matrix-rain --marketplace abdakovicarmin3-cell/cosmos-boot
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `abdakovicarmin3-cell/cosmos-boot`, then Add plugin and pick matrix-rain.
