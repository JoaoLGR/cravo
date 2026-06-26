import { expect, test } from "@playwright/test";

async function expectOverlayCoversViewport(page: import("@playwright/test").Page) {
  const viewport = page.viewportSize();
  const overlay = page.getByRole("dialog").locator("xpath=..");
  const box = await overlay.boundingBox();

  expect(viewport).not.toBeNull();
  expect(box).not.toBeNull();
  expect(Math.round(box?.x ?? -1)).toBe(0);
  expect(Math.round(box?.y ?? -1)).toBe(0);
  expect(Math.round(box?.width ?? 0)).toBe(viewport?.width);
  expect(Math.round(box?.height ?? 0)).toBe(viewport?.height);
}

test.describe("modais de confirmação", () => {
  test("exibe confirmação antes de deslogar com ação destrutiva", async ({
    page,
  }) => {
    await page.goto("/app");

    await page.getByRole("button", { name: "Sair" }).click();

    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Sair da conta?")).toBeVisible();
    await expect(page.getByText(/Você será desconectado/)).toBeVisible();
    await expectOverlayCoversViewport(page);

    const confirmButton = page.getByRole("button", { name: "Sair" }).last();

    await expect(confirmButton).toHaveClass(/bg-red-500/);

    await page.getByRole("button", { name: "Cancelar" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("exibe confirmação em tela inteira antes de finalizar bolão", async ({
    page,
  }) => {
    await page.goto("/app/boloes/demo-pool/admin");

    await page.getByRole("button", { name: "Finalizar bolão" }).click();

    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Finalizar este bolão?")).toBeVisible();
    await expect(page.getByText(/Novos palpites e novas entradas/)).toBeVisible();
    await expectOverlayCoversViewport(page);
  });

  test("exibe confirmação antes de remover participante", async ({ page }) => {
    await page.goto("/app/boloes/demo-pool/admin");

    await page.locator('button:has-text("Remover"):not([disabled])').first().click();

    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Remover participante?")).toBeVisible();
    await expect(page.getByText(/não poderá mais palpitar/)).toBeVisible();
    await expectOverlayCoversViewport(page);
  });
});
