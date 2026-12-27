import { test, expect } from '@playwright/test'
import process from 'node:process'

// See here how to get started:
// https://playwright.dev/docs/intro
test('displays the French home page without horizontal overflow on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(
    'Ma table balistique',
  )
  await expect(page.getByRole('button', { name: 'Menu principal' })).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true)
})

test('exposes an accessible unit conversion switch on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/convert')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("Convertisseur d'unité")
  const breadcrumb = page.getByRole('navigation', { name: 'Fil d’Ariane' })
  await expect(breadcrumb.getByRole('link', { name: /Accueil/ })).toHaveAttribute('href', '/')
  await expect(breadcrumb.locator('[aria-current="page"]')).toContainText("Convertisseur d'unité")
  await page.getByRole('button', { name: 'Inverser les unités' }).click()
  await expect(page.getByLabel('MRAD', { exact: true })).toBeEditable()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true)
})

test('sizes form dialogs on desktop and mobile', async ({ page }) => {
  const username = process.env.E2E_USERNAME
  const password = process.env.E2E_PASSWORD
  // eslint-disable-next-line playwright/no-skipped-test -- Identifiants facultatifs selon le poste.
  test.skip(!username || !password, 'Set E2E_USERNAME and E2E_PASSWORD to test authenticated forms')

  await page.goto('/stocks')
  await page.locator('#username').fill(username!)
  await page.locator('#password').fill(password!)
  await page.locator('#kc-login').click()
  await expect(page.getByRole('button', { name: 'Ajouter', exact: true })).toBeVisible()

  await page.route('**/api/user-setup/by/id/*', (route) =>
    route.fulfill({
      json: {
        id: 1,
        userSubId: 'test',
        weapon: {
          id: 1,
          name: 'Test',
          caliber: { id: 1, name: 'Test' },
          factory: { name: 'Test' },
        },
        shootingHPractice: [],
      },
    }),
  )

  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 })
    for (const { path, desktopMinFieldWidth } of [
      { path: '/stocks', desktopMinFieldWidth: 500 },
      { path: '/setups', desktopMinFieldWidth: 500 },
      { path: '/ammunitions', desktopMinFieldWidth: 500 },
      { path: '/setup/1', desktopMinFieldWidth: 150 },
    ]) {
      await page.goto(path)
      await page.getByRole('button', { name: 'Ajouter', exact: true }).click()
      const dialog = page.getByRole('dialog')
      await expect(dialog.locator('.q-dialog__inner')).not.toHaveClass(
        /q-transition--.*-enter-active/,
      )
      const title = await dialog.getByRole('heading', { level: 2 }).boundingBox()
      const field = await dialog.locator('.q-field').first().boundingBox()
      const card = await dialog.locator('.q-card').first().boundingBox()
      expect(title).not.toBeNull()
      expect(field).not.toBeNull()
      expect(card).not.toBeNull()
      expect(title!.y + title!.height).toBeLessThanOrEqual(field!.y + 1)
      expect(card!.width).toBeCloseTo(Math.min(700, width - 48), 0)
      expect(field!.width).toBeGreaterThan(Math.min(desktopMinFieldWidth, width - 160))
      expect(title!.x).toBeGreaterThanOrEqual(card!.x)
      expect(title!.x + title!.width).toBeLessThanOrEqual(card!.x + card!.width)
      expect(field!.x).toBeGreaterThanOrEqual(card!.x)
      expect(field!.x + field!.width).toBeLessThanOrEqual(card!.x + card!.width)
      await dialog.getByRole('button', { name: 'Fermer' }).click()
    }
  }
})
