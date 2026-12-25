import { expect, test } from '@playwright/test'

for (const width of [320, 1440]) {
  test(`shows ammunition details using the keyboard at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.route('**/api/ammunition/all**', (route) =>
      route.fulfill({
        json: {
          data: [
            {
              id: 1,
              name: 'Model',
              initialSpeed: 320.5,
              weight: 40,
              ballisticCoefficient: 0.123,
              description: 'Description',
              factory: { id: 1, name: 'Factory' },
              caliber: { id: 2, name: 'Caliber', reference: 'C' },
            },
          ],
          total: 1,
          limit: 10,
          offset: 0,
        },
      }),
    )
    await page.goto('/ammunitions')
    const expand = page.getByRole('button', { name: /Afficher les détails.*Model/ })
    await expect(expand).toBeVisible()
    await expect(page.getByRole('button', { name: 'Ajouter', exact: true })).toHaveCount(0)
    await expand.focus()
    await page.keyboard.press('Enter')
    await expect(
      page.getByRole('row', {
        name: /Poids.*40.*Coefficient.*0\.123.*Vitesse.*320\.5.*Description/,
      }),
    ).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true)
  })
}
