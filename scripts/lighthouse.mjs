import { chromium } from 'playwright';
import lighthouse from 'lighthouse';

const url = process.env.PARTY_URL || 'http://127.0.0.1:4173/?v=158';
const browser = await chromium.launchServer({ headless: true, executablePath: 'C:/Users/不会调酒的X/AppData/Local/ms-playwright/chromium-1260/chrome-win64/chrome.exe' });
const ws = browser.wsEndpoint();
const port = Number(new URL(ws).port);
const result = await lighthouse(url, { port, output: 'html', logLevel: 'error' });
console.log(JSON.stringify({ performance: result.lhr.categories.performance.score, accessibility: result.lhr.categories.accessibility.score, url }, null, 2));
await browser.close();


