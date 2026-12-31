// Measures text contrast and drawing cost on the mock page.   node test/checks.mjs
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const here = fileURLToPath(new URL(".", import.meta.url));
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ["--allow-file-access-from-files", "--ignore-gpu-blocklist"] });
const page = await b.newPage({ viewport: { width: 1600, height: 900 } });
await page.route("https://raw.githubusercontent.com/Just8anwar/aero-cord/main/**", r => r.fulfill({ path: here + "../" + r.request().url().split("/main/")[1] }));
const open = async (screen, mode, extra = "") => { await page.goto(`file://${here}mock.html?screen=${screen}&mode=${mode}&${extra}`); await page.waitForTimeout(700); };
const css = t => "css=" + encodeURIComponent(t);

console.log("CONTRAST: worst real pixel behind each text, target 4.5");
const texts = {
    chat: [".messageContent_x", ".header_x", ".header_x time", ".messageContent_x a", ".mention_x", ".slateTextArea_q99V_-", ".typing_U9Tvvz", ".topic_x", ".link_TNyK-N .name_TNyK-N", ".voiceUser_x", ".containerDefault_TNyK-N h3", ".nameTag_x small", ".membersGroup_86es0b", ".container_J1Adu_:not(.offline_x) > div:last-child", ".container_J1Adu_ small", ".title_3zSH5d", ".search_x", ".numberBadge_lMvXrQ"],
    friends: [".interactive_zln_tS", ".addFriend_zrUwGA", ".friend_x small", ".itemCard_GNEh_C", ".nowPlayingColumn_zrUwGA h2"],
    settings: [".item_xyJHva", ".side_6zZYhF h4", ".row_x small", ".lookFilled_9OQtot.colorBrand_9OQtot", ".lookFilled_9OQtot.colorGreen_9OQtot", ".lookFilled_9OQtot.colorRed_9OQtot", ".lookFilled_9OQtot.colorPrimary_9OQtot"],
    popouts: [".menu_M3qk4j [role=menuitem]", ".colorDanger_M3qk4j", ".tooltip_ZDdyhE", ".profileBody_x p"],
};
for (const mode of ["light", "dark", "watery"]) for (const [screen, list] of Object.entries(texts)) {
    await open(screen, mode === "dark" ? "dark" : "light", "look=" + mode);
    const boxes = await page.evaluate(list => list.flatMap(sel => [...document.querySelectorAll(sel)].map(el => {
        const r = document.createRange(); r.selectNodeContents(el);
        const t = [...el.childNodes].find(n => n.nodeType === 3 && n.data.trim()); if (t) r.selectNode(t);
        const q = r.getBoundingClientRect(), cv = document.createElement("canvas").getContext("2d");
        cv.fillStyle = getComputedStyle(el).color; cv.fillRect(0, 0, 1, 1);
        const hit = y => { const e = document.elementFromPoint(q.x + 1, y); return el.contains(e); };
        return { sel, x: q.x, y: q.y, w: q.width, h: q.height, color: [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3), seen: hit(q.y + 1) && hit(q.y + q.height - 1) };
    })).filter(o => o.seen && o.w > 2 && o.y > 0 && o.y + o.h < 900), list);
    await page.addStyleTag({ content: "*{-webkit-text-fill-color:transparent!important;text-shadow:none!important}svg{opacity:0}" });
    await page.waitForTimeout(250);
    const png = (await page.screenshot()).toString("base64");
    const rows = await page.evaluate(async ([png, boxes]) => {
        const img = new Image(); img.src = "data:image/png;base64," + png; await img.decode();
        const c = document.createElement("canvas"); c.width = 1600; c.height = 900; const g = c.getContext("2d"); g.drawImage(img, 0, 0);
        const lum = ([r, g, b]) => [r, g, b].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
        const worst = {};
        for (const o of boxes) {
            const d = g.getImageData(o.x, o.y + o.h * .2, Math.max(1, o.w), Math.max(1, o.h * .6)).data, t = lum(o.color), all = [];
            for (let i = 0; i < d.length; i += 4) { const l = lum([d[i], d[i + 1], d[i + 2]]); all.push((Math.max(l, t) + .05) / (Math.min(l, t) + .05)); }
            all.sort((a, b) => a - b); const v = all[Math.floor(all.length * .02)];
            if (!(worst[o.sel] <= v)) worst[o.sel] = v;
        }
        return Object.entries(worst);
    }, [png, boxes]);
    console.log(` ${mode} ${screen}:`, rows.map(([s, v]) => `${v < 4.5 ? "LOW " : ""}${s} ${v.toFixed(1)}`).join(" | "));
}

console.log("\nDRAWING COST: software rendering here, so compare the rows, not the absolute numbers");
const cdp = await page.context().newCDPSession(page);
const trace = async work => {
    const ev = []; const on = e => ev.push(...e.value); cdp.on("Tracing.dataCollected", on);
    await cdp.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline,viz,cc", transferMode: "ReportEvents" });
    const res = await work();
    const done = new Promise(r => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done; cdp.off("Tracing.dataCollected", on);
    return [ev, res];
};
for (const [name, extra] of [["Discord, no theme", "theme=0"], ["glass full", ""], ["glass light", css(":root{--aero-glass:light}")], ["glass off", css(":root{--aero-glass:off}")]]) {
    await open("chat", "dark", "long=1&" + extra); await page.waitForTimeout(800);
    const [idle] = await trace(() => page.waitForTimeout(3000));
    const scroll = () => page.evaluate(() => new Promise(done => { const s = document.querySelector(".scroller_8AE1Qq"), t = []; let i = 0, p = performance.now(); (function f(n) { t.push(n - p); p = n; s.scrollTop -= 40; ++i < 90 ? requestAnimationFrame(f) : done(t.slice(5).sort((a, b) => a - b)); })(p); }));
    let t = []; for (let k = 0; k < 5; k++) { t.push(...await scroll()); await page.waitForTimeout(200); }
    t.sort((a, b) => a - b);
    const style = await page.evaluate(() => { let n = 0; const t0 = performance.now(); for (let i = 0; i < 40; i++) { document.documentElement.classList.toggle("x-test"); document.body.style.setProperty("--x-test", i); getComputedStyle(document.querySelector(".messageContent_x")).color; } return (performance.now() - t0) / 40; });
    console.log(` ${name.padEnd(18)} idle paints in 3 s: ${idle.filter(e => e.name === "Paint").length}, frames drawn: ${idle.filter(e => e.name === "DrawFrame").length} | scroll frame median ${t[t.length >> 1].toFixed(1)} ms, worst 5% ${t[Math.floor(t.length * .95)].toFixed(1)} ms | full style pass ${style.toFixed(2)} ms`);
}
console.log("\nSETTINGS WINDOW: average frame while scrolling");
for (const [name, extra] of [["no theme", "theme=0"], ["light", "look=light"], ["dark", "look=dark"], ["watery", "look=watery"]]) {
    await open("window", name === "dark" ? "dark" : "light", extra);
    const t = await page.evaluate(() => new Promise(done => { const s = document.querySelector(".scroll_x"), t = []; let i = 0, p = performance.now(); (function f(n) { t.push(n - p); p = n; s.scrollTop += 25; ++i < 80 ? requestAnimationFrame(f) : done(t.slice(5)); })(p); }));
    console.log(` ${name}: ${(t.reduce((a, b) => a + b) / t.length).toFixed(1)} ms`);
}
console.log("\nQUALITY SWITCH: what the side panels use");
for (const [name, extra] of [["focused", ""], ["unfocused (gaming)", "focus=0"], ["set to off", css(":root{--aero-glass:off}")]]) {
    await open("chat", "dark", extra);
    const fx = await page.evaluate(() => getComputedStyle(document.querySelector(".sidebarList_pog62O")).backdropFilter);
    console.log(` ${name}: ${fx === "none" ? "no filter" : fx.replace(/url\(.*\)/, "bending lens")}`);
}
await b.close();
