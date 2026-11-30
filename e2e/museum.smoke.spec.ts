import { expect, test } from '@playwright/test'

/** Museum smoke test (spec §5: one Playwright smoke test per mode). Also proves no third-party requests. */
test('museum: navigate, switch reading level and theme, open detail pages, no third-party requests', async ({ page, baseURL }) => {
  const foreign: string[] = []
  page.on('request', (r) => { const u = new URL(r.url()); if (!['localhost', '127.0.0.1'].includes(u.hostname) && !u.protocol.startsWith('data')) foreign.push(r.url()) })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Prophet Muhammad')
  await page.goto('./#/timeline')
  await expect(page.getByRole('heading', { name: 'Timeline & events' })).toBeVisible()
  await page.goto('./#/timeline/hijrah')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hijrah')
  await page.getByRole('button', { name: /Deep-dive/ }).click()
  await expect(page.getByRole('heading', { name: 'Why it matters' })).toBeVisible()
  await page.getByRole('button', { name: /Kids/ }).first().click()
  await page.goto('./#/people')
  await page.getByRole('button', { name: /Flip card: more about Khadijah/ }).click()
  await page.goto('./#/places/masjid-quba')
  await expect(page.getByText(/Photo: .*Wikimedia Commons/).first()).toBeVisible()
  await page.goto('./#/calendar')
  await expect(page.getByText('622 CE ≈ 1 BH – 1 AH')).toBeVisible()
  await page.getByRole('button', { name: /Switch to (dark|light) theme/ }).click()
  await page.goto('./#/quiz')
  await page.getByRole('button', { name: /^Start/ }).click()
  await page.locator('.quiz-option').first().click()
  await expect(page.locator('#quiz-feedback')).toBeVisible()

  expect(errors, errors.join('\n')).toEqual([])
  expect(foreign, `third-party requests: ${foreign.join(', ')}`).toEqual([])
  expect(baseURL).toContain('/sealed-nectar/')
})

test('map: loads the self-hosted PMTiles and plays the Hijrah route', async ({ page }) => {
  const pm: number[] = []
  page.on('response', (r) => { if (r.url().endsWith('hijaz.pmtiles')) pm.push(r.status()) })
  await page.goto('./#/map?route=hijrah')
  await expect(page.locator('.maplibregl-canvas')).toBeVisible({ timeout: 20_000 })
  await expect(page.getByRole('heading', { name: /The Hijrah: Makkah/ })).toBeVisible()
  await page.getByRole('button', { name: 'Next stop' }).click()
  await expect(page.getByRole('heading', { name: 'Cave Thawr', exact: true })).toBeVisible()
  expect(pm.length).toBeGreaterThan(0)
  expect(pm.every((s) => s === 206 || s === 200)).toBe(true)
  await expect(page.getByText('OpenStreetMap contributors').first()).toBeVisible()
})

test('offline: app shell works offline after first visit; map works after Download', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.reload()
  await page.goto('./#/map')
  await page.getByRole('button', { name: 'Download map for offline' }).click()
  await expect(page.getByText(/Saved on this device/)).toBeVisible({ timeout: 60_000 })
  await context.setOffline(true)
  await page.goto('./#/timeline/first-revelation')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('revelation')
  await page.goto('./#/map?place=masjid-quba')
  await expect(page.locator('.maplibregl-canvas')).toBeVisible({ timeout: 20_000 })
  // Tiles must come from the cache: wait for the map to finish loading offline.
  await page.waitForFunction(() => document.querySelectorAll('.map-marker').length > 10, null, { timeout: 20_000 })
  await context.setOffline(false)
})

test('people: cards never clip; family tree shows wives with their children', async ({ page }) => {
  await page.goto('./#/people')
  await expect(page.locator('.flip-card').first()).toBeVisible()
  const clipped = await page.evaluate(() => [...document.querySelectorAll('.flip-face')].filter((f) => f.scrollHeight > f.clientHeight + 1).length)
  expect(clipped).toBe(0)
  await page.getByRole('button', { name: 'Family tree' }).click()
  const tree = page.locator('figure[aria-labelledby="tree-title"]')
  await expect(tree.getByText('Khadijah bint Khuwaylid (RA)')).toBeVisible()
  await expect(tree.getByText('Mariyah al-Qibtiyyah (RA)')).toBeVisible()
  await expect(tree.getByText('Ibrahim ibn Muhammad').first()).toBeVisible()
})

test('story: Story mode, comic reader and A4 print', async ({ page, browserName }, info) => {
  await page.goto('./#/timeline/year-of-the-elephant')
  await page.getByRole('button', { name: /^Story/ }).click()
  await page.getByRole('link', { name: /Read the comic/ }).click()
  await expect(page.getByRole('heading', { name: 'The Year of the Elephant', level: 1 })).toBeVisible()
  // Shaped panels (slants, arch, zigzag) must never cut off caption or quote text.
  const overflowing = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.comic-panel')].filter((e) => e.offsetParent && e.scrollHeight > e.clientHeight + 1).length)
  expect(overflowing).toBe(0)
  await expect(page.locator('.comic-frame').first()).toBeVisible()
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Next panel' }).click()
    await expect(page.getByText('2/16')).toBeVisible()
  } else if (browserName === 'chromium') {
    await page.emulateMedia({ media: 'print' })
    const pdf = await page.pdf({ format: 'A4', printBackground: true })
    expect(pdf.byteLength).toBeGreaterThan(50_000)
  }
})
