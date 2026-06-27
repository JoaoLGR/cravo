import { expect, test } from "@playwright/test";

test.describe("fluxo de palpites", () => {
  test("edita um palpite existente e atualiza a tag do card", async ({ page }) => {
    await page.goto("/app/boloes/demo-pool/jogos");

    await expect(page.getByText("Palpite 2 x 1")).toBeVisible();

    await page.getByRole("button", { name: "Editar" }).first().click();
    await page.locator('input[type="number"]').nth(0).fill("3");
    await page.locator('input[type="number"]').nth(1).fill("1");
    await page.getByRole("button", { name: "Confirmar" }).click();

    await expect(page.getByText("Palpite 3 x 1")).toBeVisible();
  });

  test("cria um palpite pendente e atualiza a tag do card", async ({ page }) => {
    await page.goto("/app/boloes/demo-pool/jogos");

    await page.getByRole("button", { name: "Palpitar" }).first().click();
    await page.locator('input[type="number"]').nth(0).fill("1");
    await page.locator('input[type="number"]').nth(1).fill("1");
    await page.getByRole("button", { name: "Confirmar" }).click();

    await expect(page.getByText("Palpite 1 x 1")).toBeVisible();
  });
});
