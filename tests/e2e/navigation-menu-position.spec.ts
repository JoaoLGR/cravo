import { expect, test } from "@playwright/test";

test.describe("menu de navegação", () => {
  test("mantem a barra mobile na mesma posicao ao alternar para perfil", async ({
    page,
  }) => {
    const routes = ["/app", "/app/boloes", "/app/ranking", "/app/perfil"];
    const positions: number[] = [];

    for (const route of routes) {
      await page.goto(route);
      const box = await page.getByTestId("mobile-nav").boundingBox();

      expect(box).not.toBeNull();
      positions.push(Math.round(box?.y ?? 0));
    }

    const firstPosition = positions[0];

    for (const position of positions) {
      expect(position).toBe(firstPosition);
    }
  });
});
