import { expect, test, type Page } from "@playwright/test";

// The first screen of the home page: a room at night, a cord that raises the blinds, and three models to look at.
type State = { ready: boolean; lift: number; target: number; look: number; picked: number; busy: boolean };
const none: State = { ready: false, lift: -1, target: -1, look: 0, picked: -1, busy: false };
const state = (page: Page) =>
  page.evaluate((none) => (window as unknown as { __room?: { state(): State } }).__room?.state() ?? none, none);
const open = async (page: Page) => {
  await page.goto("/");
  await expect.poll(async () => (await state(page)).ready, { timeout: 15000 }).toBe(true);
  await page.evaluate(() => document.fonts.ready);
};
const lift = (page: Page) => expect.poll(async () => Math.round((await state(page)).lift * 100), { timeout: 8000 });
const small = (page: Page) => page.viewportSize()!.width < 700;
const tag = (page: Page) => page.getByRole("button", { name: "Blinds up" });
const noWebGL = () => {
  const get = HTMLCanvasElement.prototype.getContext;
  // @ts-expect-error a stand-in for a browser without WebGL
  HTMLCanvasElement.prototype.getContext = function (kind: string, ...rest: unknown[]) {
    return /webgl/.test(kind) ? null : get.call(this, kind, ...rest);
  };
};

test("room: the words clear the models at every size, and nothing scrolls sideways", async ({ page }) => {
  test.setTimeout(90000);
  const sizes = small(page) ? [[390, 844], [360, 800], [360, 640], [430, 932]] : [[1440, 900], [1920, 1080], [1280, 720], [1024, 768], [2560, 1440], [844, 390], [820, 1180]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await open(page);
    await page.waitForTimeout(300);
    const box = await page.evaluate(() => {
      const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const words = [...document.querySelectorAll(".night-room .intro > *")].filter((e) => (e as HTMLElement).offsetParent);
      const text = words.map((e) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return range.getBoundingClientRect();
      });
      return {
        right: Math.max(...text.map((b) => b.right)),
        top: Math.min(...text.map((b) => b.top)),
        bottom: Math.max(...text.map((b) => b.bottom)),
        yacht: r('[data-case="yacht"]').left,
        view: r(".room-view").bottom,
        header: r(".site-header").bottom,
        wide: document.documentElement.scrollWidth,
      };
    });
    const at = `${width}x${height} ${JSON.stringify(box)}`;
    if (width <= 900) expect(box.top, at).toBeGreaterThanOrEqual(box.view - 24);
    else expect(box.right, at).toBeLessThanOrEqual(box.yacht + 1);
    expect(box.top, at).toBeGreaterThanOrEqual(box.header - 1);
    if (height > 500) expect(box.bottom, at).toBeLessThanOrEqual(height);
    expect(box.wide, at).toBeLessThanOrEqual(width);
  }
});

test("room: a press raises the blinds, another lowers them", async ({ page }) => {
  await open(page);
  await expect(tag(page)).toHaveAttribute("aria-pressed", "false");
  await tag(page).click();
  await expect(tag(page)).toHaveAttribute("aria-pressed", "true");
  await lift(page).toBe(100);
  await tag(page).focus();
  await page.keyboard.press("Enter");
  await expect(tag(page)).toHaveAttribute("aria-pressed", "false");
  await lift(page).toBe(0);
});

test("room: pulling the cord moves the blinds with your hand; a short tug drops them back", async ({ page }) => {
  await open(page);
  const grab = async (far: number) => {
    const b = (await tag(page).boundingBox())!;
    const x = b.x + b.width / 2;
    const y = b.y + 18;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + far, { steps: 10 });
    const now = (await state(page)).lift;
    await page.mouse.up();
    return now;
  };
  const short = await grab(30);
  expect(short).toBeGreaterThan(0.15);
  expect(short).toBeLessThan(0.4);
  await lift(page).toBe(0);
  await page.waitForTimeout(900);
  const long = await grab(80);
  expect(long).toBeGreaterThan(0.6);
  await lift(page).toBe(100);
  await expect(tag(page)).toHaveAttribute("aria-pressed", "true");
});

test("room: left alone, the blinds rise as you scroll into the page", async ({ page }) => {
  await open(page);
  await page.evaluate(() => scrollTo({ top: innerHeight * 0.65, behavior: "instant" }));
  await lift(page).toBeGreaterThan(90);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await lift(page).toBe(0);
});

test("room: a picked model comes forward and turns, and Escape puts it back", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await open(page);
  await expect(page.locator(".close img")).toHaveCount(0);
  await page.getByRole("button", { name: "Look closer at the yachttransport.ai model" }).click();
  const panel = page.locator(".room-panel");
  await expect(panel.getByRole("heading")).toHaveText("yachttransport.ai");
  await expect(panel.getByRole("link", { name: "View handoff" })).toHaveAttribute("href", "/projects/yachttransport-ai");
  await expect(panel).toBeFocused();
  await expect.poll(async () => (await state(page)).look, { timeout: 8000 }).toBeGreaterThan(0.95);
  const clip = page.locator(".close video");
  await expect(clip).toHaveAttribute("data-ready", "true", { timeout: 15000 });
  const start = await clip.evaluate((v: HTMLVideoElement) => v.currentTime);
  await expect.poll(() => clip.evaluate((v: HTMLVideoElement) => v.currentTime)).not.toBe(start);
  await panel.getByRole("button", { name: "Hold it still" }).click();
  await expect.poll(() => clip.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await panel.getByRole("button", { name: "Turn the model" }).click();
  await expect.poll(() => clip.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
  const fits = await page.evaluate(() => {
    const c = document.querySelector(".close")!.getBoundingClientRect();
    const v = document.querySelector(".room-view")!.getBoundingClientRect();
    return c.left >= v.left - 1 && c.right <= v.right + 1 && c.top >= v.top - 1 && c.bottom <= v.bottom + 1;
  });
  expect(fits, "the model is whole").toBe(true);
  await panel.getByRole("button", { name: "Next model" }).click();
  await expect(panel.getByRole("heading")).toHaveText("Token Holder");
  await expect(panel.getByRole("link")).toHaveAttribute("href", "/projects/token-holder");
  await panel.getByRole("button", { name: "Next model" }).click();
  await expect(panel.getByRole("heading")).toHaveText("City Muncher");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(page.getByRole("button", { name: "Look closer at the City Muncher model" })).toBeFocused();
  await expect(page.locator(".night-room .intro").getByRole("link", { name: "Resume", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("room: reduced motion keeps still, loads no clips, and still works", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await page.mouse.move(5, 5);
  const shot = async () => (await page.locator(".room-view").screenshot()).toString("base64");
  const before = await shot();
  await page.waitForTimeout(700);
  expect(await shot()).toBe(before);
  await tag(page).click();
  await page.waitForTimeout(120);
  expect((await state(page)).lift).toBe(1);
  await page.getByRole("button", { name: "Look closer at the Token Holder model" }).click();
  await expect(page.locator(".room-panel")).toBeVisible();
  await expect(page.locator(".close video")).toHaveCount(0);
});

test("room: without WebGL the plain pictures still go from night to morning", async ({ page }) => {
  await page.addInitScript(noWebGL);
  await page.goto("/");
  await expect(page.locator(".night-room")).toHaveAttribute("data-gl", "false", { timeout: 15000 });
  await tag(page).click();
  const morning = page.locator(".room-morning");
  await expect.poll(async () => Number(await morning.evaluate((e) => getComputedStyle(e).opacity))).toBeGreaterThan(0.98);
  expect(await morning.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
  await page.getByRole("button", { name: "Look closer at the yachttransport.ai model" }).click();
  await expect(page.locator(".room-panel")).toBeVisible();
});

test("room: a lost graphics card leaves the plain picture, and it comes back", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const w = window as unknown as { __room: { canvas: HTMLCanvasElement }; __back: () => void };
    const lost = w.__room.canvas.getContext("webgl")!.getExtension("WEBGL_lose_context")!;
    w.__back = () => lost.restoreContext();
    lost.loseContext();
  });
  await expect(page.locator(".night-room")).toHaveAttribute("data-gl", "false");
  await page.evaluate(() => (window as unknown as { __back: () => void }).__back());
  await expect(page.locator(".night-room")).toHaveAttribute("data-gl", "true");
});

test("room: leaving and coming back leaves one picture layer, not two", async ({ page }) => {
  await open(page);
  for (let i = 0; i < 2; i++) {
    await page.locator(".night-room .intro").getByRole("link", { name: "Resume", exact: true }).click();
    await expect(page).toHaveURL(/resume$/);
    expect(await page.evaluate(() => "__room" in window)).toBe(false);
    await page.goBack();
    await expect.poll(async () => page.evaluate(() => "__room" in window)).toBe(true);
    await expect.poll(async () => (await state(page)).ready, { timeout: 15000 }).toBe(true);
  }
  await expect(page.locator(".room-3d")).toHaveCount(1);
  await expect(page.locator(".room-air")).toHaveCount(1);
});

test("room: the words read against the wall behind them, at night and in the morning", async ({ page }) => {
  test.setTimeout(90000);
  const sizes = small(page) ? [[390, 844]] : [[1440, 900], [1920, 1080], [1024, 768]];
  let measured = 0;
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await open(page);
    for (const morning of [false, true]) {
      if (morning) {
        await tag(page).click();
        await lift(page).toBe(100);
      }
      const words = await page.evaluate(() =>
        ["#name", ".intro-copy", ".client-proof", ".night-room .actions .text-link", ".handoff-link"].map((s) => {
          const e = document.querySelector(s) as HTMLElement;
          const range = document.createRange();
          range.selectNodeContents(e);
          const b = range.getBoundingClientRect();
          return { s, x: b.x, y: b.y, width: b.width, height: b.height, colour: getComputedStyle(e).color.match(/[\d.]+/g)!.map(Number) };
        }),
      );
      await page.addStyleTag({ content: ".night-room .intro{visibility:hidden}" }).then((t) => t.evaluate((e) => ((e as HTMLElement).id = "hide")));
      for (const w of words) {
        const shot = await page.screenshot({ clip: { x: w.x, y: w.y, width: w.width, height: Math.min(w.height, height - w.y) } });
        const worst = await page.evaluate(
          async ([src, colour]) => {
            const img = new Image();
            img.src = `data:image/png;base64,${src}`;
            await img.decode();
            const c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(img.width / 12));
            c.height = Math.max(1, Math.round(img.height / 12));
            const g = c.getContext("2d")!;
            g.imageSmoothingQuality = "high";
            g.drawImage(img, 0, 0, c.width, c.height);
            const lin = (v: number) => ((v /= 255), v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
            const lum = (p: ArrayLike<number>) => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2]);
            const d = g.getImageData(0, 0, c.width, c.height).data;
            const text = lum(colour as number[]);
            let low = 99;
            for (let i = 0; i < d.length; i += 4) {
              const back = lum([d[i], d[i + 1], d[i + 2]]);
              low = Math.min(low, (Math.max(text, back) + 0.05) / (Math.min(text, back) + 0.05));
            }
            return low;
          },
          [shot.toString("base64"), w.colour] as const,
        );
        measured++;
        expect(worst, `${width} ${morning ? "morning" : "night"} ${w.s}`).toBeGreaterThanOrEqual(w.s === "#name" ? 3 : 4.5);
      }
      await page.evaluate(() => document.getElementById("hide")!.remove());
    }
  }
  expect(measured).toBe(sizes.length * 10);
});

test("gate: the machine shows what the log says", async ({ page }) => {
  await page.goto("/");
  const scene = page.locator(".gate-scene");
  await page.getByRole("button", { name: "Ask for payroll" }).click();
  await expect(scene).toHaveAttribute("data-open", "false");
  await page.getByRole("button", { name: "Ask for calendar" }).click();
  await expect(scene).toHaveAttribute("data-open", "true");
  await expect.poll(() => page.locator(".gate-art .open img").evaluate((e) => Number(getComputedStyle(e).opacity))).toBe(1);
  await expect
    .poll(() => page.locator(".gate-art img").evaluateAll((all) => all.every((e) => (e as HTMLImageElement).naturalWidth > 0)))
    .toBe(true);
});

test("the three projects fit their screens: words never overlap, controls are all on one screen", async ({ page }) => {
  const sizes = small(page) ? [[390, 844], [360, 740]] : [[1440, 900], [1280, 720], [1024, 768], [1920, 1080]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const found = await page.evaluate(() => {
      const out: string[] = [];
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      for (const [a, b] of [
        [".lift-world .bench-copy", ".lever-side"],
        [".lever-side", ".lever-model"],
        [".gate-world .bench-copy", ".gate"],
        [".city-world .bench-copy", ".city-controls"],
      ])
        if (hit(box(a), box(b))) out.push(`${a} over ${b}`);
      if (innerWidth > 1000) {
        const room = innerHeight - box(".site-header").height;
        for (const w of [".lift-world", ".gate-world", ".city-world"]) {
          const top = box(w).top;
          const low = Math.max(...[...document.querySelectorAll(`${w} button, ${w} input, ${w} a`)].map((e) => e.getBoundingClientRect().bottom)) - top;
          if (low > room) out.push(`${w} controls end at ${Math.round(low)} of ${Math.round(room)}`);
        }
      }
      if (document.documentElement.scrollWidth > innerWidth) out.push("scrolls sideways");
      return out;
    });
    expect(found, `${width}x${height}`).toEqual([]);
  }
});

// The home page's styles stay loaded when you move on, so they must not touch the next page.
test("home styles never reach the other pages", async ({ page }) => {
  for (const path of ["/projects/yachttransport-ai", "/projects", "/about", "/resume"]) {
    const height = async () => {
      await page.goto(path, { waitUntil: "networkidle" });
      if (await page.locator(".lift").count()) await expect(page.locator(".lift")).toHaveAttribute("data-ready", "true");
      return () => page.evaluate(() => document.querySelector("main")!.getBoundingClientRect().height);
    };
    const own = await (await height())();
    await page.goto("/");
    const css = await page.evaluate(async () => {
      const sheets = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((l) => l.href);
      return (await Promise.all(sheets.map((u) => fetch(u).then((r) => r.text())))).join("\n");
    });
    const measure = await height();
    await page.addStyleTag({ content: css });
    const after = await measure();
    expect(Math.abs(after - own), `${path}: ${own} then ${after}`).toBeLessThan(2);
  }
});
