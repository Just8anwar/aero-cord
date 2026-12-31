// Makes the glass lens used by aero-cord.theme.css and writes it into the file.
//   node tools/lens.mjs [path to css]
// The lens is an SVG displacement filter stored as a data: URL, so the theme stays one file.
// The map has no fixed size: it stretches to any panel, and the bent rim keeps the same width in pixels.
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2] ?? new URL("../aero-cord.theme.css", import.meta.url).pathname;
const enc = s => encodeURIComponent(s.replace(/\s*\n\s*/g, "")).replace(/%20/g, " ").replace(/%3D/g, "=").replace(/%3A/g, ":").replace(/%2F/g, "/");

function lens({ rim, bend, power }) {
    const steps = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1];
    const curve = steps.map(t => (1 - t) ** power);
    // red moves pixels sideways, green moves them up and down, 128 means "stay put"
    const grad = (id, axis, color) => `<linearGradient id='${id}' ${axis}>${steps.map((t, i) => `<stop offset='${t}' stop-color='${color(curve[i])}'/>`).join("")}</linearGradient>`;
    const up = k => Math.round(128 + 127 * k), down = k => Math.round(128 - 128 * k);
    const map = `<svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'><defs>
        ${grad("l", "", k => `rgb(${up(k)},0,0)`)}
        ${grad("r", "x1='1' x2='0'", k => `rgb(${down(k)},255,255)`)}
        ${grad("t", "x2='0' y2='1'", k => `rgb(0,${up(k)},0)`)}
        ${grad("b", "x2='0' y1='1'", k => `rgb(255,${down(k)},255)`)}</defs>
        <rect width='100%' height='100%' fill='rgb(128,128,128)'/>
        <rect width='${rim}' height='100%' fill='url(#l)' style='mix-blend-mode:lighten'/>
        <rect width='100%' height='${rim}' fill='url(#t)' style='mix-blend-mode:lighten'/>
        <g style='mix-blend-mode:darken' transform='translate(-${rim})'><rect x='100%' width='${rim}' height='100%' fill='url(#r)'/></g>
        <g style='mix-blend-mode:darken' transform='translate(0,-${rim})'><rect y='100%' width='100%' height='${rim}' fill='url(#b)'/></g></svg>`;
    const filter = `<svg xmlns='http://www.w3.org/2000/svg'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>
        <feImage href='data:image/svg+xml,${enc(map).replace(/'/g, "%27")}' preserveAspectRatio='none' result='m'/>
        <feDisplacementMap in='SourceGraphic' in2='m' scale='${bend * 2}' xChannelSelector='R' yChannelSelector='G'/></filter></svg>`;
    return `url("data:image/svg+xml,${enc(filter)}#g")`;
}

const lenses = {
    "--_lens-large": lens({ rim: 24, bend: 70, power: 1.7 }), // panels
    "--_lens-small": lens({ rim: 12, bend: 26, power: 1.7 }), // menus, bars and pills
};

if (process.argv.includes("--print")) console.log(JSON.stringify(lenses));
else {
    let css = readFileSync(file, "utf8");
    for (const [name, value] of Object.entries(lenses)) {
        const at = new RegExp(`(${name}:)[^\\n]*`);
        if (!at.test(css)) throw new Error(`${name} not found in ${file}`);
        css = css.replace(at, (_, key) => `${key} ${value};`);
    }
    writeFileSync(file, css);
    console.log("lens written to", file);
}
