import { expect, test } from '@playwright/test'

// All network activity except the disposable local app is blocked, including map tiles/analytics.
test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    if (new URL(route.request().url()).origin === 'http://127.0.0.1:3000') await route.continue()
    else await route.abort()
  })
})

test('home turística, navegação e Observatório independente', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Descubra. Viva. Construa')
  await expect(page.getByRole('link', { name: 'Explorar o mapa' })).toBeVisible()
  const widths = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth }))
  expect(widths.page).toBeLessThanOrEqual(widths.viewport + 1)
  if (info.project.name === 'mobile') {
    const button = page.getByRole('button', { name: 'Abrir menu' })
    await expect(button).toBeVisible()
    await button.click()
  }
  await page.getByRole('navigation', { name: 'Navegação principal' }).filter({ visible: true }).getByRole('link', { name: 'Observatório' }).click()
  await expect(page).toHaveURL('/observatorio')
  await expect(page.getByRole('heading', { name: 'Site externo indisponível' })).toBeVisible()
  await expect(page.locator('a[href*="observatoriomambucaba.com.br"]')).toHaveCount(0)
  await page.goto('/caminhos')
  await expect(page).toHaveURL('/')
})

test('cadastro indisponível mantém dados e não simula protocolo', async ({ page }) => {
  await page.goto('/participar')
  await page.getByLabel('Como você deseja participar?').selectOption('sugestao')
  await page.getByLabel('Nome completo').fill('Pessoa fictícia')
  await page.getByLabel('WhatsApp ou telefone').fill('00000000000')
  await page.getByLabel('E-mail').fill('fixture@example.invalid')
  await page.getByLabel('Localidade').selectOption('Parque Mambucaba')
  await page.getByLabel('Qual é seu vínculo com Mambucaba?').selectOption('Morador(a)')
  await page.getByLabel('Assunto').fill('Teste isolado')
  await page.getByLabel('Sua sugestão').fill('Esta é uma sugestão fictícia para testes.')
  await page.locator('input[name="consentimento"]').check()
  await page.getByRole('button', { name: 'Enviar contribuição' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'temporariamente indisponível' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Contribuição recebida' })).toHaveCount(0)
  await expect(page.getByLabel('Nome completo')).toHaveValue('Pessoa fictícia')
})

test('demanda fica local e falha sem protocolo', async ({ page }) => {
  await page.goto('/demandas')
  await page.getByLabel('Nome', { exact: true }).fill('Pessoa fictícia')
  await page.getByLabel('E-mail').fill('fixture@example.invalid')
  await page.getByLabel('Localidade').selectOption('Parque Mambucaba')
  await page.getByLabel('Manifestação').selectOption('Sugestão')
  await page.getByLabel('Tema').selectOption('Saúde')
  await page.getByLabel('Relato').fill('Relato de exemplo fictício para teste em ambiente isolado.')
  await page.getByRole('button', { name: 'Organizar meu relato' }).click()
  await expect(page.getByText('Minuta pronta para revisão')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('observatorio-demanda-rascunho'))).toBeNull()
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Enviar ao Observatório' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'temporariamente indisponível' })).toBeVisible()
  await expect(page.getByText(/Demanda recebida\. Protocolo/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Baixar JSON' })).toBeVisible()
})
