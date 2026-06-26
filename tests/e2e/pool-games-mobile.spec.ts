import { expect, test, type Page } from "@playwright/test";

async function getHorizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const scrollWidth = Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth,
    );
    const offenders = Array.from(document.querySelectorAll("body *"))
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          text: element.textContent?.trim().replace(/\s+/g, " ").slice(0, 80),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          className:
            typeof element.className === "string"
              ? element.className.slice(0, 160)
              : "",
        };
      })
      .filter((item) => item.right > viewportWidth + 1 || item.left < -1)
      .slice(0, 8);

    return {
      viewportWidth,
      scrollWidth,
      offenders,
    };
  });
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await getHorizontalOverflow(page);

  expect(
    overflow.scrollWidth,
    JSON.stringify(overflow.offenders, null, 2),
  ).toBeLessThanOrEqual(overflow.viewportWidth + 1);
}

test.describe("tela de jogos no mobile", () => {
  test("nao cria overflow horizontal ao entrar no bolao", async ({ page }) => {
    await page.goto("/app/boloes/demo-pool/jogos");

    await expect(
      page.getByRole("heading", { name: "Jogos da rodada" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Jogos/ })).toBeVisible();

    await expectNoHorizontalOverflow(page);
  });

  test("mantem o layout dentro da viewport ao editar um palpite", async ({ page }) => {
    await page.goto("/app/boloes/demo-pool/jogos");

    await page.getByRole("button", { name: /Editar|Palpitar/ }).first().click();
    await expect(page.getByRole("button", { name: "Confirmar" })).toBeVisible();

    await expectNoHorizontalOverflow(page);
  });

  test("nao quebra quando copiar convite em navegador sem clipboard", async ({
    page,
  }) => {
    const pageErrors: string[] = [];

    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("dialog", async (dialog) => {
      await dialog.accept();
    });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: undefined,
      });
    });

    await page.goto("/app/boloes/demo-pool/jogos");
    await page.getByRole("button", { name: "Convidar" }).click();
    await page.getByRole("button", { name: "Link" }).click();

    expect(pageErrors).toEqual([]);
  });
});
