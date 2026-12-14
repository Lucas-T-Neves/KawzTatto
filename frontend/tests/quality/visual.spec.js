import { test, expect } from "../e2e/fixture.js"
import { screens } from "./screens.js"

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1440, 900],
]) {
  test("layout " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height })
    await screens(page, async (name) =>
      test.step(name, async () => {
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        )
        expect
          .soft(overflow, name + " com rolagem horizontal")
          .toBeLessThanOrEqual(1)
        if (name === "cadastro") {
          const bounds = await page.getByRole("dialog").boundingBox()
          expect.soft(bounds.x).toBeGreaterThanOrEqual(0)
          expect.soft(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1)
        }
        await expect
          .soft(page)
          .toHaveScreenshot(width + "-" + name + ".png", { fullPage: true })
      }),
    )
  })
}
