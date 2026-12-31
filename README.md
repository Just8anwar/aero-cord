# Aero Cord

A Vencord theme with the glossy look of 2006 to 2010: sky, water, grass and glass. The side panels are clear at the rim and bend the photo behind them. It has a day and a night version, and chat stays plain so you can read it.

| Before | After |
| --- | --- |
| ![Discord in light mode without the theme](docs/before-day.jpg) | ![The day version](docs/chat-day.jpg) |
| ![Discord in dark mode without the theme](docs/before.jpg) | ![The night version](docs/chat-night.jpg) |

These pictures come from a mock Discord page in this repo (`test/mock.html`), not from the real app.

## Install

1. In Discord, open User Settings, then Themes in the Vencord section.
2. Open the Online Themes tab and paste this link:

```
https://raw.githubusercontent.com/Just8anwar/aero-cord/main/aero-cord.theme.css
```

Discord's light theme gives you day and its dark themes give you night. Switch in User Settings, Appearance.

To keep your own copy instead, download `aero-cord.theme.css` into your Vencord themes folder.

## Settings

They are at the top of the file. With the online link, put your changes in QuickCSS:

```css
:root:root {
    --aero-glass: light;
    --aero-round: 10px;
    --aero-day-wallpaper: url("https://raw.githubusercontent.com/Just8anwar/aero-cord/main/wallpapers/day-lake.jpg");
}
```

| Setting | What it does |
| --- | --- |
| `--aero-glass` | `full` bends and blurs, `light` only blurs, `off` uses solid panels |
| `--aero-glass-unfocused` | Quality while another window has focus. Starts at `light` |
| `--aero-day-wallpaper`, `--aero-night-wallpaper` | Background photos |
| `--aero-day-tint`, `--aero-night-tint`, `--aero-night-glow` | Color wash over the photo. `none` keeps the original colors |
| `--aero-day-accent`, `--aero-night-accent` and the other colors | Buttons, links, glass, chat and text |
| `--aero-blur` | Blur strength. Above `5px` the bent edges get hard to see |
| `--aero-round`, `--aero-gap` | Corner roundness and space between panels |
| `--aero-glass-strength`, `--aero-chat-strength` | How solid the side panels and the chat background are |

Vencord only loads pictures from sites on its list, such as GitHub and Imgur. A photo from another site may stay blank.

## More screens

| Day | Night |
| --- | --- |
| ![Friends, day](docs/friends-day.jpg) | ![Friends, night](docs/friends-night.jpg) |
| ![Menus and popouts, day](docs/popouts-day.jpg) | ![Menus and popouts, night](docs/popouts-night.jpg) |
| ![Settings, day](docs/settings-day.jpg) | ![Settings, night](docs/settings-night.jpg) |
| ![Voice call, day](docs/call-day.jpg) | ![Voice call, night](docs/call-night.jpg) |

| Glass light | Glass off |
| --- | --- |
| ![Light quality](docs/glass-light.jpg) | ![Glass off](docs/glass-off.jpg) |

## Is the bending real?

Yes. The panels run an SVG displacement filter on whatever is behind them, so the photo is moved at the edges and not painted on. It was tested in Electron 42.11 (Chromium 148); Discord moved its desktop app to Electron 42 in September 2026. If the filter ever fails to load, the panels should fall back to plain blur.

The "off" mode has no filter at all. The highlight that follows the rim when you hover is drawn with shadows, because CSS cannot track the mouse.

## Gaming

- Nothing in the theme animates by itself. On the mock page, an idle window drew 0 frames in 3 seconds.
- Chat has no glass filter behind it. In Full, scrolling still redraws the panels next to it.
- When a game has focus, the theme drops to `light`. Set `--aero-glass-unfocused: off` to save more.

This was measured on a machine without a graphics card, so there is no FPS number from a real game yet.

## Known limits

- It has not been checked in the real Discord app yet. Class names were taken from another theme that was updated on 21 December 2026, and a few small parts (friend row buttons, Active Now cards, the new settings window) are educated guesses.
- Discord renames its classes from time to time. When that happens, parts of the theme stop applying until the file is updated.
- Discord Phoenix, the new Rust app in early access for Nitro members, is not built on Electron. Don't expect Vencord themes to work there.

## Working on it

```
npm install playwright
node test/shots.mjs     # remakes docs/
node test/checks.mjs    # text contrast and drawing cost
node tools/lens.mjs     # rebuilds the glass lens inside the theme
```

If Playwright has no browser of its own, set `CHROME` to your Chrome path.

Photo credits and licences are in [CREDITS.md](CREDITS.md).
