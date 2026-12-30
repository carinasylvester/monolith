import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({ viewport: { width: 1100, height: 780 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
const go = async (path) => {
  await p.goto((process.env.URL || "http://localhost:4173/") + "#" + path);
};
const click = async (name) => {
  console.log(name);
  return p.getByRole("button", { name, exact: true }).click();
};
const see = async (text) =>
  p
    .getByText(text, { exact: false })
    .filter({ visible: true })
    .first()
    .waitFor();
try {
  await go("Home");
  await p.mouse.wheel(0, 270);
  await p.waitForTimeout(500);
  assert(await p.evaluate(() => scrollY > 0));
  await p.evaluate(() => scrollTo(0, 0));
  await click("Enter exhibition");
  await see("Virtual gallery");
  await p.locator("canvas").waitFor();
  await p.waitForTimeout(2000);
  await click("Next work");
  await see("Boston City Hall");
  await p.waitForTimeout(1300);
  await p.keyboard.press("ArrowRight");
  await see("Habitat 67");
  await click("Go to Boston City Hall");
  await click("Previous work");
  await see("Barbican Estate");
  await p.locator("h3 a").click();
  await see("A second ground");
  await p.getByText("Study model", { exact: false }).click();
  await p.locator("canvas").waitFor();
  await click("View photo");
  await p.locator("dialog[open]").waitFor();
  await p.keyboard.press("Escape");
  const assembly = p.getByRole("switch", { name: "Exploded view" });
  await click("Wireframe");
  await assembly.click();
  assert.equal(await assembly.getAttribute("aria-checked"), "true");
  await click("Material");
  assert.equal(await assembly.getAttribute("aria-checked"), "true");
  await assembly.click();
  assert.equal(await assembly.getAttribute("aria-checked"), "false");
  for (const x of ["Zoom in", "Zoom out", "Reset view"]) await click(x);
  for (let i = 0; i < 8; i++) await click("Next work");
  await p.locator(".stage").focus();
  await p.keyboard.press("ArrowLeft");
  await p.locator(".tools a").first().click();
  await p.getByRole("slider").fill("16");
  await see("16:00");
  await p.locator(".tools a").nth(1).click();
  for (const x of [
    "Exposed aggregate",
    "Weathering",
    "Tie holes & pores",
    "Board-formed",
  ])
    await click(x);
  await click("Menu");
  await p.locator("aside a").nth(1).click();
  await p.locator(".map").waitFor();
  for (let k = 0; k < 3; k++) {
    await p.getByRole("combobox").nth(k).click();
    await p.keyboard.press("ArrowDown");
    await p.keyboard.press("Enter");
    assert((await p.locator(".row").count()) < 8);
    await click("Reset");
  }
  await click("Hide map −");
  await click("Show map +");
  await p.locator(".map a span").nth(2).click();
  await see("The roof next door");
  for (let i = 0; i < 8; i++) {
    await go("Work/" + i);
    await p.locator(".detail img").evaluate((im) => im.decode());
    await p.locator(".line").click();
  }
  await p.locator("nav a").last().click();
  await see("On concrete");
  await p.setViewportSize({ width: 375, height: 812 });
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const route of [
    "Home",
    "Archive",
    "Work/3",
    "Work/6",
    "Essays",
    "Gallery",
    "Models",
    "Light",
    "Material",
  ]) {
    await go(route);
    await p.waitForTimeout(450);
    if (
      await p.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      )
    )
      errors.push(route + " overflow");
  }
  await click("Menu");
  await p.keyboard.press("Escape");
  assert.deepEqual(errors, []);
  console.log(
    "Navigation, images, controls, reduced motion and mobile overflow checks passed",
  );
} finally {
  await browser.close();
}
