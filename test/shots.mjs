// Takes the screenshots in docs/ from the mock page.   node test/shots.mjs [name filter]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const here = fileURLToPath(new URL(".", import.meta.url)), out = here + "../docs/";
mkdirSync(out, { recursive: true });
const shots = [
    ["before", "chat", "dark", "theme=0"], ["before-day", "chat", "light", "theme=0"],
    ...["light", "dark", "watery"].flatMap(look => ["chat", "friends", "popouts", "window", "call"].map(s => [`${look}-${s === "window" ? "settings" : s}`, s, look === "dark" ? "dark" : "light", "look=" + look])),
    ...["light", "off"].map(g => [`glass-${g}`, "chat", "light", `look=light&css=${encodeURIComponent(`:root{--aero-glass:${g}}`)}`]),
];
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ["--allow-file-access-from-files", "--ignore-gpu-blocklist"] });
const page = await b.newPage({ viewport: { width: 1600, height: 900 } });
page.on("console", m => m.type() === "error" && console.log("console:", m.text().slice(0, 200)));
// the theme's photo links point at GitHub; serve the same files from this folder
await page.route("https://raw.githubusercontent.com/Just8anwar/aero-cord/main/**", r => r.fulfill({ path: here + "../" + r.request().url().split("/main/")[1] }));
for (const [name, screen, mode, extra = ""] of shots) {
    if (process.argv[2] && !name.match(process.argv[2])) continue;
    await page.goto(`file://${here}mock.html?screen=${screen}&mode=${mode}&${extra}`);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}${name}.jpg`, type: "jpeg", quality: 88 });
    console.log(name);
}
await b.close();
