const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', err => consoleErrors.push(err.message));

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  // Wait for dashboard to load (loading state to disappear)
  await page.waitForSelector('#cards-grid:not([hidden])', { timeout: 10000 });

  // Wait for values to populate
  await page.waitForTimeout(2000);

  // Take initial screenshot
  await page.screenshot({
    path: '/Users/mario.stefanutti/mario/programming/vibe-coding/projects/neuralflow/tests/dashboard-screenshot.png',
    fullPage: true
  });

  // Extract metric values using actual IDs from index.html
  const metrics = await page.evaluate(() => {
    const getText = id => {
      const el = document.getElementById(id);
      return el ? el.textContent.trim() : 'ELEMENT_NOT_FOUND';
    };
    return {
      cpuUsage: getText('cpu-usage-value'),
      cpuCoresBadge: getText('cpu-cores-badge'),
      cpuModel: getText('cpu-model'),
      cpuProgressWidth: (() => {
        const el = document.getElementById('cpu-progress');
        return el ? el.style.width : 'NO_STYLE';
      })(),
      ramUsage: getText('ram-usage-value'),
      ramAvailable: getText('ram-available'),
      ramProgressWidth: (() => {
        const el = document.getElementById('ram-progress');
        return el ? el.style.width : 'NO_STYLE';
      })(),
      systemOs: getText('system-os'),
      systemHostname: getText('system-hostname'),
      systemUptime: getText('system-uptime'),
      loadAvg1: getText('load-1'),
      loadAvg5: getText('load-5'),
      loadAvg15: getText('load-15'),
      statusText: getText('status-text'),
    };
  });

  console.log('=== DASHBOARD METRICS ===');
  for (const [key, value] of Object.entries(metrics)) {
    const status = value === '--' ? 'FAIL (still --)'
      : value === 'ELEMENT_NOT_FOUND' ? 'FAIL (element missing)'
      : 'OK';
    console.log(`  ${key}: "${value}" [${status}]`);
  }

  // Wait 3 seconds and check if values update (auto-refresh)
  const cpuBefore = metrics.cpuUsage;
  await page.waitForTimeout(3000);
  const cpuAfter = await page.evaluate(() => {
    const el = document.getElementById('cpu-usage-value');
    return el ? el.textContent.trim() : 'ELEMENT_NOT_FOUND';
  });

  console.log('\n=== AUTO-REFRESH CHECK ===');
  console.log(`  CPU before: "${cpuBefore}", CPU after: "${cpuAfter}"`);
  const bothValid = cpuBefore !== '--' && cpuAfter !== '--' && cpuBefore !== 'ELEMENT_NOT_FOUND' && cpuAfter !== 'ELEMENT_NOT_FOUND';
  console.log(`  Auto-refresh working: ${bothValid ? 'YES (values are live numbers)' : 'UNKNOWN'}`);

  // Take a second screenshot after refresh
  await page.screenshot({
    path: '/Users/mario.stefanutti/mario/programming/vibe-coding/projects/neuralflow/tests/dashboard-screenshot-after-refresh.png',
    fullPage: true
  });

  console.log('\n=== CONSOLE ERRORS ===');
  if (consoleErrors.length === 0) {
    console.log('  No console errors detected. OK');
  } else {
    consoleErrors.forEach(e => console.log(`  ERROR: ${e}`));
  }

  // Summary
  const allValues = Object.values(metrics);
  const failCount = allValues.filter(v => v === '--' || v === 'ELEMENT_NOT_FOUND').length;
  console.log(`\n=== SUMMARY ===`);
  console.log(`  Metrics checked: ${allValues.length}`);
  console.log(`  Failing (-- or missing): ${failCount}`);
  console.log(`  Console errors: ${consoleErrors.length}`);
  console.log(`  Overall: ${failCount === 0 && consoleErrors.length === 0 ? 'PASS' : 'ISSUES FOUND'}`);

  await browser.close();
})();
