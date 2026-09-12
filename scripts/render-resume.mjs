import { chromium } from '@playwright/test';
import { resolve } from 'node:path';

const baseURL=process.argv[2] || 'http://127.0.0.1:3217';
const browser=await chromium.launch();
try {
  const page=await browser.newPage();
  await page.goto(`${baseURL}/resume`,{waitUntil:'networkidle'});
  await page.pdf({path:resolve('public/Mali-Franzese-Resume.pdf'),format:'Letter',printBackground:true,preferCSSPageSize:true});
} finally {
  await browser.close();
}
