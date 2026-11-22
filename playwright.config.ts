import { defineConfig, devices } from '@playwright/test';

const PORTA = 8788;
const ENDERECO = `http://127.0.0.1:${PORTA}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  timeout: 30_000,
  use: { baseURL: ENDERECO, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' },
  projects: [
    { name: 'celular', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 760 } } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `node scripts/servidor-e2e.mjs ${PORTA}`,
    url: ENDERECO,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
