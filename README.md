# god-mode — Ascend From Nine Mountains

Mod bất tử trong chiến đấu (God mode in combat) for *Ascend From Nine Mountains* (game 44.5.1, afnm-types 0.7.22).

## How it works
Uses the official `window.modAPI.hooks`:
- `onCalculateDamage` — returns 0 for any damage dealt to the `Player` entity.
- `onCombatRoundStart` / `onCombatRoundEnd` / `onCombatBeforeStep` / `onCombatAfterStep` — safety net: if in-combat HP < max HP, set it back to max HP.

No items are added and the save file is not modified.

## Install
1. Copy `god-mode-1.0.0.zip` into the game's `mods/` folder.
2. Restart the game (mods are scanned at startup).

## Uninstall
Delete the zip from `mods/` (and `mods/loaded/god-mode-*` if present), then restart.

## Notes
- While loaded, combat logs no longer reflect the real strength of a build.
- Plain hand-written JS (UMD), no build step. Tested with a mock of `modAPI` and in-game.
