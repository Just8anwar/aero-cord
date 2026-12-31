// Makes the three downloads from aero-cord.theme.css.   node tools/build.mjs
// Each download has one fixed look, whatever Discord's own light or dark setting is.
import { readFileSync, writeFileSync } from "node:fs";
const root = new URL("../", import.meta.url).pathname;
const source = readFileSync(root + "aero-cord.theme.css", "utf8");
const photo = n => `url("https://raw.githubusercontent.com/Just8anwar/aero-cord/main/wallpapers/${n}.jpg")`;
const ALL = `:root, :root.theme-dark, :root.theme-light, :root.theme-dark body, :root.theme-light body,
:root .theme-dark:not(.custom-user-profile-theme), :root .theme-light:not(.custom-user-profile-theme) {`;
const NIGHT = ":root, :root.theme-dark, :root.theme-dark body, :root .theme-dark:not(.custom-user-profile-theme) {";
const DAY = ":root.theme-light, :root.theme-light body, :root .theme-light:not(.custom-user-profile-theme) {";

const looks = {
    light: { name: "Aero Light", about: "Blue sky, green grass and clear glass.", from: "day", photos: "day-lake.jpg, day-hills.jpg" },
    dark: { name: "Aero Dark", about: "Starry night and deep blue glass.", from: "night", photos: "night-aurora.jpg" },
    watery: {
        name: "Aero Watery", about: "Mountain lake and turquoise glass.", from: "day", photos: "day-alps.jpg, day-hills.jpg", blend: "color, normal",
        set: {
            wallpaper: photo("day-lake"), accent: "#007583", glass: "#c9f6f8", paper: "#f0fcfc", text: "#072f38",
            tint: "linear-gradient(rgb(0 170 215 / .6), rgb(0 200 205 / .55) 50%, rgb(0 185 175 / .75))",
        },
    },
};

const must = (text, find) => { if (!text.includes(find)) throw new Error("not found in source: " + find); return find; };
for (const [id, look] of Object.entries(looks)) {
    const other = look.from === "day" ? "night" : "day";
    let css = source;
    // drop the palette and settings of the other time of day
    const start = css.indexOf(must(css, other === "day" ? DAY : NIGHT)), end = css.indexOf("\n}\n", start) + 3;
    css = css.slice(0, start) + css.slice(end);
    css = css.replace(must(css, look.from === "day" ? DAY : NIGHT), `${ALL}\n    color-scheme: ${look.from === "day" ? "light" : "dark"};`);
    css = css.replace(new RegExp(`^    --aero-${other}-.*\\n`, "gm"), "");
    for (const [key, value] of Object.entries(look.set ?? {}))
        css = css.replace(new RegExp(`(--aero-${look.from}-${key}:)[^;]*(;)`), (_, a, b) => { return `${a} ${value}${b}`; });
    if (look.blend) css = css.replace(must(css, "--_blend: soft-light, normal;"), `--_blend: ${look.blend};`);
    // one look per file, so settings lose the day/night part
    css = css.replaceAll(/--aero-(?:day|night)-glass\b/g, "--aero-glass-color").replaceAll(/--aero-(?:day|night)-/g, "--aero-")
        .replace(must(css, "@name Aero Cord"), `@name ${look.name}`)
        .replace(/@description .*/, `@description ${look.about} Frutiger Aero with real bending glass.`)
        .replace(/   Day shows with[^=]*?   (=+)/, "   $1")
        .replace(/Other photos in the repo: .*? \*\//, `Other photos in the repo: ${look.photos} */`)
        .replace("each photo;", "the photo;").replace("2. Day and night palettes", "2. Palette");
    if (/--aero-(day|night)-/.test(css)) throw new Error("leftover day/night setting in " + id);
    writeFileSync(`${root}aero-${id}.theme.css`, css);
    console.log(`aero-${id}.theme.css`);
}
