# niri -> MangoWM config conversion

This directory mirrors the niri config with MangoWM's `key=value` config
language. No TOML is used.

## Test / validate

```sh
mango -c ~/.config/niri/mango/config.conf -p
mango -c ~/.config/niri/mango/config.conf
```

To use it as the normal MangoWM config, copy or symlink this directory to
`~/.config/mango` (or pass `-c`).

## File mapping

| niri | MangoWM |
| --- | --- |
| `config.kdl` | `config.conf` |
| input block in `config.kdl` | `inputs.conf` |
| layout block in `config.kdl` | `layouts.conf` |
| `overview.kdl` | `overview.conf` |
| `monitor.kdl` | `displays.conf` |
| `workspaces.kdl` | `workspaces.conf` |
| `layer-rules.kdl` | `layer_rules.conf` |
| `env.kdl` | `env.conf` |
| `spawns.kdl` | `spawns.conf` |
| `binds/launchers.kdl` | `binds/launchers.conf` |
| `binds/media.kdl` | `binds/media.conf` |
| `binds/noctalia.kdl` | `binds/noctalia.conf` |
| `binds/windows.kdl` | `binds/windows.conf` |
| `recents.kdl` | `binds/recents.conf` |
| `theme/noctalia.kdl` | `theme/noctalia.conf` |

## Workspace mapping

niri named workspaces became MangoWM tags:

- `TV` -> tag 1
- `Main` -> tag 2
- `Chat` -> tag 3
- `Org` -> tag 4
- `Games` -> tag 5

## Known differences

- niri's scrollable columns map to MangoWM's `scroller` layout.
- niri `focus-column-*` / `move-column-*` map to `focusdir` / `move_client`.
- niri `next-window` / `previous-window` map to `switcher,next/prev`.
  The `filter="app-id"` option has no MangoWM equivalent.
- niri has no direct MangoWM equivalent for first/last column, incremental
  width/height adjustment, per-window height presets, workspace reordering,
  or `show-hotkey-overlay`. Those are left commented in
  `binds/windows.conf`.
- niri's `nirius focus --app-id` bindings are mapped to tag switches, or to
  `olay switch_window` where no tag is known.
- niri's `block-out-from "screen-capture"` maps to MangoWM
  `shield_when_capture`.
- niri's `place-within-backdrop` and layer corner-radius/opacity have no
  MangoWM layer-rule equivalent.
- niri's screenshot actions map to Noctalia:
  `noctalia msg screenshot-region --annotate`,
  `noctalia msg screenshot-fullscreen --annotate`,
  and `noctalia msg screenshot-window --annotate`.
- `niriusd` is not started because it is niri-specific; MangoWM uses `mmsg`.
