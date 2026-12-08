# cosmos-boot

A start-up animation for Claude in the desktop and mobile apps. When a session starts, or the app opens on one, a dark starry sky with slowly orbiting planets plays behind the chat for 7 seconds: the Claude spark grows in the middle inside rotating HUD rings, code types itself line by line on the left, telemetry fills in on the right, and then the intro fades out. A calm starry sky with the planets stays as the backdrop.

The terminal and editors draw no backdrop, so the mod does nothing there. Edit `scripts/build-scene.mjs` and run `node scripts/build-scene.mjs` to change the scene.

## Install

At the prompt of a terminal session:

```
/plugin install cosmos-boot --marketplace abdakovicarmin3-cell/cosmos-boot
```

From a shell:

```
claude plugin install cosmos-boot --marketplace abdakovicarmin3-cell/cosmos-boot
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `abdakovicarmin3-cell/cosmos-boot`, then Add plugin.

## Also in this repository

`matrix-rain`: green digital rain on black. See `matrix-rain/README.md`.

```
/plugin install matrix-rain --marketplace abdakovicarmin3-cell/cosmos-boot
```

`holo-hud`: a holographic HUD look with the same password lock. See `holo-hud/README.md`.

```
/plugin install holo-hud --marketplace abdakovicarmin3-cell/cosmos-boot
```
