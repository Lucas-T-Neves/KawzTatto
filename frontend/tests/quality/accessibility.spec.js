import AxeBuilder from "@axe-core/playwright"
import { writeFile } from "node:fs/promises"
import { test, expect } from "../e2e/fixture.js"
import { screens } from "./screens.js"

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test("WCAG 2.2 A e AA em " + width + "px", async ({ page }, info) => {
    await page.setViewportSize({ width, height })
    await screens(page, async (name) =>
      test.step(name, async () => {
        const result = await new AxeBuilder({ page })
          .withTags([
            "wcag2a",
            "wcag2aa",
            "wcag21a",
            "wcag21aa",
            "wcag22a",
            "wcag22aa",
          ])
          .analyze()
        const { violations, incomplete } = result
        const summary = violations.map(
          (v) => v.id + " (" + v.nodes.length + ")",
        )
        console.log(
          width,
          name,
          summary.join(", ") || "sem violações automáticas",
        )
        const path = info.outputPath(name + "-" + width + ".json")
        await writeFile(
          path,
          JSON.stringify({ name, width, violations, incomplete }, null, 2),
        )
        await info.attach(name + "-" + width + ".json", {
          path,
          contentType: "application/json",
        })
        expect.soft(summary, name + " em " + width + "px").toEqual([])
      }),
    )
  })
}
