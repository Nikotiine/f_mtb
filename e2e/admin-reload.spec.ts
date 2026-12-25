import { expect, test } from '@playwright/test'

const username = process.env.E2E_KEYCLOAK_ADMIN_USERNAME
const password = process.env.E2E_KEYCLOAK_ADMIN_PASSWORD

test('silent SSO callback sends its URL to the same origin', async ({ page }) => {
  await page.addInitScript(() => {
    window.addEventListener('message', (event) => {
      document.documentElement.dataset.ssoMessage = JSON.stringify({
        origin: event.origin,
        data: event.data,
      })
    })
  })
  await page.goto('/silent-check-sso.html#state=test')
  const url = new URL(page.url())
  await expect(page.locator('html')).toHaveAttribute(
    'data-sso-message',
    JSON.stringify({ origin: url.origin, data: url.href }),
  )
})

test('restores admin actions after reloading public catalogs', async ({ page }) => {
  // eslint-disable-next-line playwright/no-skipped-test -- Necessite un compte admin Keycloak local.
  test.skip(!username || !password, 'Keycloak admin test credentials are not configured')

  await page.route('**/api/weapon/all', (route) =>
    route.fulfill({
      json: [
        {
          id: 1,
          name: 'Model',
          barrelLength: 20,
          strips: '1/10',
          factory: { id: 1, name: 'Factory' },
          caliber: { id: 2, name: 'Caliber', reference: 'C' },
        },
      ],
    }),
  )
  await page.route('**/api/ammunition/all**', (route) =>
    route.fulfill({
      json: {
        data: [
          {
            id: 1,
            name: 'Model',
            initialSpeed: 320,
            weight: 40,
            ballisticCoefficient: 0.123,
            description: '',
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
  await page.goto('/weapons')
  await page.getByRole('button', { name: 'Connexion' }).click()
  await page.locator('#username').fill(username!)
  await page.locator('#password').fill(password!)
  await page.locator('#kc-login').click()
  await expect(page.getByRole('button', { name: 'Deconnexion' })).toBeVisible({ timeout: 15000 })
  await expect(page.getByRole('button', { name: 'Ajouter', exact: true })).toBeVisible()

  for (const path of ['/weapons', '/ammunitions']) {
    await page.goto(path)
    await expect(page.getByRole('button', { name: 'Deconnexion' })).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('button', { name: 'Ajouter', exact: true })).toBeVisible()
    await expect(page.getByRole('checkbox', { name: /Model/ })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('button', { name: 'Deconnexion' })).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('button', { name: 'Ajouter', exact: true })).toBeVisible()
    await expect(page.getByRole('checkbox', { name: /Model/ })).toBeVisible()
  }
})
