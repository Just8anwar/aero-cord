# Aero Cord

Three Vencord themes with the glossy look of 2006 to 2010: sky, water, grass and glass. The side panels are clear at the rim and bend the photo behind them. Chat stays plain so you can read it.

## Pick one

| Light | Dark | Watery |
| --- | --- | --- |
| ![Aero Light](docs/light-chat.jpg) | ![Aero Dark](docs/dark-chat.jpg) | ![Aero Watery](docs/watery-chat.jpg) |
| Blue sky and green grass | Starry night | Mountain lake, turquoise glass |
| **[Download Light](https://github.com/Just8anwar/aero-cord/blob/main/aero-light.theme.css)** | **[Download Dark](https://github.com/Just8anwar/aero-cord/blob/main/aero-dark.theme.css)** | **[Download Watery](https://github.com/Just8anwar/aero-cord/blob/main/aero-watery.theme.css)** |

## Install

1. Click one of the downloads above, then the **Download raw file** button (arrow pointing down) at the top right of the file.
2. In Discord, open User Settings, then Themes in the Vencord section, and click **Open Themes Folder**.
3. Put the file in that folder, go back to Discord and switch the theme on.

To change looks, switch one off and another on. Use only one at a time.

It also helps to set Discord's own Appearance to match: Light for Light and Watery, Dark for Dark. The themes work either way, but a few small parts keep Discord's own colors.

**Want automatic updates?** Skip the download and paste one of these links into the Online Themes tab:

```
https://raw.githubusercontent.com/Just8anwar/aero-cord/main/aero-light.theme.css
https://raw.githubusercontent.com/Just8anwar/aero-cord/main/aero-dark.theme.css
https://raw.githubusercontent.com/Just8anwar/aero-cord/main/aero-watery.theme.css
```

## Before and after

| Before | After |
| --- | --- |
| ![Discord in light mode without the theme](docs/before-day.jpg) | ![Aero Light](docs/light-chat.jpg) |
| ![Discord in dark mode without the theme](docs/before.jpg) | ![Aero Dark](docs/dark-chat.jpg) |

These pictures come from a mock Discord page in this repo (`test/mock.html`), not from the real app.

## Settings (optional)

They are at the top of each file. If you use a link, put your changes in QuickCSS:

```css
:root:root {
    --aero-glass: light;
    --aero-round: 10px;
    --aero-wallpaper: url("https://raw.githubusercontent.com/Just8anwar/aero-cord/main/wallpapers/day-hills.jpg");
}
```

| Setting | What it does |
| --- | --- |
| `--aero-glass` | `full` bends and blurs, `light` only blurs, `off` uses solid panels |
| `--aero-glass-unfocused` | Quality while another window has focus. Starts at `light` |
| `--aero-wallpaper` | Background photo |
| `--aero-tint` | Color wash over the photo. `none` keeps the original colors |
| `--aero-accent`, `--aero-glass-color`, `--aero-paper`, `--aero-text` | Buttons and links, side panels, chat background, text |
| `--aero-blur` | Blur strength. Above `5px` the bent edges get hard to see |
| `--aero-round`, `--aero-gap` | Corner roundness and space between panels |
| `--aero-glass-strength`, `--aero-chat-strength` | How solid the side panels and the chat background are |

Vencord only loads pictures from sites on its list, such as GitHub and Imgur. A photo from another site may stay blank.

## More screens

| Light | Dark | Watery |
| --- | --- | --- |
| ![Friends, Light](docs/light-friends.jpg) | ![Friends, Dark](docs/dark-friends.jpg) | ![Friends, Watery](docs/watery-friends.jpg) |
| ![Menus and popouts, Light](docs/light-popouts.jpg) | ![Menus and popouts, Dark](docs/dark-popouts.jpg) | ![Menus and popouts, Watery](docs/watery-popouts.jpg) |
| ![Settings, Light](docs/light-settings.jpg) | ![Settings, Dark](docs/dark-settings.jpg) | ![Settings, Watery](docs/watery-settings.jpg) |
| ![Voice call, Light](docs/light-call.jpg) | ![Voice call, Dark](docs/dark-call.jpg) | ![Voice call, Watery](docs/watery-call.jpg) |

| Glass light | Glass off |
| --- | --- |
| ![Light quality](docs/glass-light.jpg) | ![Glass off](docs/glass-off.jpg) |

## Is the bending real?

Yes. The panels run an SVG displacement filter on whatever is behind them, so the photo is moved at the edges and not painted on. It was tested in Electron 42.11 (Chromium 148); Discord moved its desktop app to Electron 42 in September 2026. If the filter ever fails to load, the panels should fall back to plain blur.

The "off" mode has no filter at all. The highlight that follows the rim when you hover is drawn with shadows, because CSS cannot track the mouse.

## Gaming

- Nothing in the theme animates by itself. On the mock page, an idle window drew 0 frames in 3 seconds.
- Chat has no glass filter behind it. In Full, scrolling still redraws the panels next to it.
- Only the side panels use the glass filter. Menus, popups, the top bar and the settings window are glossy but solid, because a filter there is redrawn on every hover.
- While settings, a full profile or a dialog is open, the glass behind it switches off.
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
node tools/lens.mjs     # rebuilds the glass lens inside aero-cord.theme.css
node tools/build.mjs    # makes the three downloads from aero-cord.theme.css
```

`aero-cord.theme.css` is the source of all three. It follows Discord's light or dark setting. Edit it, not the three downloads.

If Playwright has no browser of its own, set `CHROME` to your Chrome path.

Photo credits and licences are in [CREDITS.md](CREDITS.md).

## Licence

The theme and tools are under the [MIT licence](LICENSE). It does not cover the photos in `wallpapers/` or the screenshots in `docs/` that show them. Those keep the licences in [CREDITS.md](CREDITS.md).
