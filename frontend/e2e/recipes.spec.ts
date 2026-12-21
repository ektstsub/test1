import { test, expect, type Page } from '@playwright/test';
import axe from 'axe-core';
import bcrypt from 'bcryptjs';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

let backend: ChildProcess | undefined;
let frontend: ChildProcess | undefined;
let directory: string;
let backendUrl: string;
let frontendUrl: string;
let backendPort: number;
let frontendPort: number;
let passwordHash: string;
const username = 'e2e-admin';
const password = 'e2e-only-password';

async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Port allocation failed');
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return address.port;
}

async function ready(url: string, process: ChildProcess): Promise<void> {
  for (let attempt = 0; attempt < 120; attempt++) {
    if (process.exitCode !== null || process.signalCode !== null) throw new Error(`Server exited before readiness: ${url}`);
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* wait for startup */ }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  throw new Error(`Server did not become ready: ${url}`);
}

async function stop(process: ChildProcess | undefined): Promise<void> {
  if (!process || process.exitCode !== null || process.signalCode !== null) return;
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      process.kill('SIGKILL');
      reject(new Error('Server did not stop gracefully'));
    }, 10000);
    process.once('exit', () => { clearTimeout(timer); resolve(); });
    process.kill('SIGTERM');
  });
}

async function startBackend(): Promise<void> {
  backend = spawn('java', ['-jar', '../backend/target/backend-0.0.1-SNAPSHOT.jar', `--server.port=${backendPort}`, '--server.address=127.0.0.1'], {
    env: {
      ...process.env,
      RECIPES_ADMIN_USERNAME: username,
      RECIPES_ADMIN_PASSWORD_HASH: passwordHash,
      RECIPES_DATABASE_URL: `jdbc:h2:file:${path.join(directory, 'recipes')};DB_CLOSE_ON_EXIT=FALSE`,
    },
    stdio: 'inherit',
  });
  await ready(`${backendUrl}/api/recipes`, backend);
}

async function accessibility(page: Page): Promise<void> {
  await page.addScriptTag({ content: axe.source });
  const results = await page.evaluate(async () => {
    const axeApi = (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { html: string; failureSummary?: string }[] }[] }> } }).axe;
    return (await axeApi.run()).violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ html, failureSummary }) => ({ html, failureSummary })) }));
  });
  expect(results).toEqual([]);
}

test.beforeAll(async () => {
  directory = await mkdtemp(path.join(tmpdir(), 'recipes-e2e-'));
  backendPort = await freePort();
  frontendPort = await freePort();
  backendUrl = `http://127.0.0.1:${backendPort}`;
  frontendUrl = `http://127.0.0.1:${frontendPort}`;
  passwordHash = `{bcrypt}${await bcrypt.hash(password, 10)}`;
  await startBackend();
  const proxy = path.join(directory, 'proxy.json');
  await writeFile(proxy, JSON.stringify({ '/api': { target: backendUrl, secure: false } }));
  frontend = spawn('node', ['node_modules/@angular/cli/bin/ng.js', 'serve', '--host', '127.0.0.1', '--port', String(frontendPort), '--proxy-config', proxy], { stdio: 'inherit' });
  await ready(frontendUrl, frontend);
});

test.afterAll(async () => {
  try { await stop(frontend); } finally {
    try { await stop(backend); } finally { if (directory) await rm(directory, { recursive: true, force: true }); }
  }
});

test('navigazione, amministrazione, accessibilità e persistenza', async ({ page, request }) => {
  await page.goto(frontendUrl);
  await expect(page.getByText('La raccolta è ancora vuota.')).toBeVisible();
  await accessibility(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /Il ricettario/ })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Tutte le ricette' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Accedi' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Nome utente')).toBeVisible();
  for (let attempt = 0; attempt < 8; attempt++) {
    await page.keyboard.press('Tab');
    if (await page.getByLabel('Nome utente').evaluate(element => element === document.activeElement).catch(() => false)) break;
  }
  await expect(page.getByLabel('Nome utente')).toBeFocused();
  await page.getByLabel('Nome utente').fill(username);
  await page.getByLabel('Password').fill('incorrect');
  await page.locator('form').getByRole('button', { name: 'Accedi' }).click();
  await expect(page.getByRole('alert')).toContainText('Credenziali non valide');
  await page.getByLabel('Password').fill(password);
  await page.locator('form').getByRole('button', { name: 'Accedi' }).click();
  await expect(page.getByRole('button', { name: 'Nuova ricetta' })).toBeVisible();
  await page.getByRole('button', { name: 'Nuova ricetta' }).click();
  await page.getByRole('button', { name: 'Salva ricetta' }).click();
  await expect(page.getByRole('alert')).toHaveCount(4);
  for (const id of ['name', 'category', 'ingredients', 'instructions']) {
    await expect(page.locator(`#${id}`)).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator(`#${id}-error`)).toHaveAttribute('role', 'alert');
  }
  await accessibility(page);
  await page.getByLabel('Nome', { exact: true }).fill('Zuppa di prova');
  await page.getByLabel('Categoria').fill('Primi');
  await page.getByLabel('Ingredienti').fill('Fagioli\nAcqua');
  await page.getByLabel('Procedimento').fill('Cuocere\nServire');
  await page.getByRole('button', { name: 'Salva ricetta' }).click();
  await expect(page.getByText('Ricetta salvata.', { exact: true })).toBeVisible();
  const recipe = page.getByRole('link', { name: /Zuppa di prova/ });
  await expect(recipe).toBeVisible();
  const href = await recipe.getAttribute('href');
  expect(href).toMatch(/^\/ricette\/\d+$/);
  await recipe.click();
  await expect(page.getByRole('heading', { name: 'Zuppa di prova' })).toBeVisible();
  await expect(page.locator('.detail-category')).toContainText('Primi');
  await expect(page.locator('.detail-body')).toContainText('Fagioli');
  await expect(page.locator('.detail-body')).toContainText('Servire');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Zuppa di prova' })).toBeVisible();
  await page.getByRole('link', { name: 'Torna a tutte le ricette' }).click();
  await page.getByRole('button', { name: 'Modifica Zuppa di prova' }).click();
  await expect(page.getByLabel('Ingredienti')).toHaveValue('Fagioli\nAcqua');
  await page.getByLabel('Nome', { exact: true }).fill('Zuppa aggiornata');
  await page.getByRole('button', { name: 'Salva ricetta' }).click();
  await expect(page.getByRole('link', { name: /Zuppa aggiornata/ })).toBeVisible();
  await page.getByRole('button', { name: 'Esci' }).click();
  await expect(page.getByText('Disconnessione effettuata.')).toBeVisible();
  const anonymousCsrf = await request.get(`${backendUrl}/api/auth/csrf`);
  const token = await anonymousCsrf.json();
  const denied = await request.post(`${backendUrl}/api/recipes`, {
    headers: { [token.headerName]: token.token },
    data: { name: 'Anonima', category: 'Primi', ingredients: 'Acqua', instructions: 'Cuocere' },
  });
  expect(denied.status()).toBe(401);
  await stop(backend);
  backend = undefined;
  await page.goto(`${frontendUrl}${href}`);
  await expect(page.getByRole('alert')).toContainText('Non è stato possibile caricare la ricetta');
  await startBackend();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Zuppa aggiornata' })).toBeVisible();
  await expect(page.getByText('Fagioli')).toBeVisible();
  const missingResponse = await request.get(`${backendUrl}/api/recipes/999999`);
  expect(missingResponse.status()).toBe(404);
  await page.goto(`${frontendUrl}/ricette/999999`);
  await expect(page.getByRole('alert')).toContainText('Questa ricetta non esiste');
});
