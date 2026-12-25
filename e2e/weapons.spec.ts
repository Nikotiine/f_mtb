import { expect, test } from '@playwright/test'

for (const width of [320, 1440]) {
  test(`shows public weapon details with keyboard access at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.route('**/api/weapon/all', (route) =>
      route.fulfill({
        json: [
          {
            id: 1,
            name: 'Model',
            barrelLength: 20.25,
            strips: '1/10',
            factory: { id: 1, name: 'Factory' },
            caliber: { id: 2, name: 'Caliber', reference: 'C' },
          },
        ],
      }),
    )
    await page.goto('/weapons')
    const expand = page.getByRole('button', { name: /Afficher les détails.*Model/ })
    await expect(expand).toBeVisible()
    await expect(page.getByRole('button', { name: 'Ajouter', exact: true })).toHaveCount(0)
    await expand.focus()
    await page.keyboard.press('Enter')
    const details = page.getByRole('row', {
      name: /Longueur du canon.*20\.25.*Pas de rayure.*1\/10/,
    })
    await expect(details).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true)
  })
}
