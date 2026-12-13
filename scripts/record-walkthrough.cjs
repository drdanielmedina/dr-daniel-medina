const { chromium } = require('playwright');
const fs = require('fs');

const outputDir = '/workspace/exports/dr-daniel-medina-recorrido';
fs.mkdirSync(outputDir, { recursive: true });

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars']
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: outputDir, size: { width: 1440, height: 900 } },
    colorScheme: 'light',
    reducedMotion: 'no-preference'
  });
  const page = await context.newPage();
  const video = page.video();

  const scrollTo = async (selector, duration = 1300) => {
    await page.evaluate(({ selector, duration }) => new Promise(resolve => {
      const target = document.querySelector(selector);
      if (!target) return resolve();
      const from = window.scrollY;
      const to = target.getBoundingClientRect().top + from - 82;
      const distance = to - from;
      const started = performance.now();
      const step = now => {
        const p = Math.min(1, (now - started) / duration);
        const eased = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        window.scrollTo(0, from + distance * eased);
        if (p < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    }), { selector, duration });
  };

  await page.goto('http://127.0.0.1:4174/', { waitUntil: 'networkidle' });
  // New hero portrait, color treatment, white fade and header logo.
  await pause(5200);

  // Medical training summary immediately below the hero.
  await scrollTo('.trust', 1250);
  await pause(2800);

  await scrollTo('#procedimientos', 1800);
  await pause(2800);
  await page.locator('.procedure-card').first().hover();
  await pause(1300);
  await page.locator('.procedure-card').first().click();
  await pause(3800);
  await page.keyboard.press('Escape');
  await pause(1100);

  // Doctor profile and the four institutional logos.
  await scrollTo('#doctor', 1800);
  await pause(3300);
  const logos = page.locator('.credentials button');
  for (let i = 0; i < await logos.count(); i++) {
    await logos.nth(i).hover();
    await pause(900);
  }
  await pause(1000);

  // Corrected training photos and the new continuous carousel.
  await page.locator('.credential-cta').click();
  await pause(2600);
  for (let i = 0; i < 4; i++) {
    await page.locator('.diploma-next').click();
    await pause(2200);
  }
  await page.keyboard.press('Escape');
  await pause(1200);

  await scrollTo('#metodo', 1700);
  await pause(3000);
  await scrollTo('.reviews', 1500);
  await pause(6200);

  await scrollTo('#preguntas', 1600);
  await pause(2200);
  const questions = page.locator('#preguntas details');
  await questions.nth(0).locator('summary').click();
  await pause(1800);
  await questions.nth(1).locator('summary').click();
  await pause(2600);

  await scrollTo('#contacto', 1600);
  await pause(3800);
  await scrollTo('#inicio', 1900);
  await pause(3200);

  await context.close();
  const videoPath = await video.path();
  await browser.close();
  process.stdout.write(videoPath + '\n');
})().catch(error => {
  console.error(error);
  process.exit(1);
});
