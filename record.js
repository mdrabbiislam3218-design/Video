const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const TARGET_URL = 'https://pay.netzenubscription.shop/'; // আপনার ওয়েবসাইটের লিংক দিন
const OUTPUT_DIR = path.join(__dirname, 'merchant_promo_shots');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function smoothScroll(page, distance = 600, steps = 25, delayMs = 60) {
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, distance / steps);
    await page.waitForTimeout(delayMs);
  }
}

async function recordAngle(browser, angleName, viewport, actionFn) {
  const angleDir = path.join(OUTPUT_DIR, angleName);
  fs.mkdirSync(angleDir, { recursive: true });

  const context = await browser.newContext({
    viewport,
    recordVideo: {
      dir: angleDir,
      size: viewport,
    },
  });

  const page = await context.newPage();
  await page.goto(TARGET_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  await actionFn(page);

  await page.waitForTimeout(800);
  await context.close();

  const files = fs.readdirSync(angleDir).filter((f) => f.endsWith('.webm'));
  if (files.length > 0) {
    const oldPath = path.join(angleDir, files[0]);
    const newPath = path.join(OUTPUT_DIR, `${angleName}.webm`);
    fs.renameSync(oldPath, newPath);
  }
  fs.rmSync(angleDir, { recursive: true, force: true });
  console.log(`Saved angle: ${angleName}.webm`);
}

(async () => {
  const browser = await chromium.launch({ headless: true });

  // Angle 1: Desktop Hero & Overview (ভয়েসওভারের শুরুর অংশের জন্য)
  await recordAngle(browser, '01_desktop_hero_overview', { width: 1366, height: 768 }, async (page) => {
    await smoothScroll(page, 450, 25, 60);
  });

  // Angle 2: Mobile Merchant View (মার্চেন্টদের মোবাইল থেকে ব্যবহারের দৃশ্য)
  await recordAngle(browser, '02_mobile_merchant_view', { width: 390, height: 844 }, async (page) => {
    await smoothScroll(page, 500, 25, 65);
  });

  // Angle 3: Features, Order & Payment Sections (অর্ডার, পেমেন্ট ও ড্যাশবোর্ড অংশ)
  await recordAngle(browser, '03_features_and_flow', { width: 1280, height: 720 }, async (page) => {
    await smoothScroll(page, 900, 35, 60);
    await smoothScroll(page, -400, 20, 50);
  });

  // Angle 4: Zoomed-in Detail Angle (কার্ড/বাটন/ইন্টারফেসের ক্লোজ-আপ ফ্রেম)
  await recordAngle(browser, '04_closeup_detail_angle', { width: 1024, height: 576 }, async (page) => {
    await page.evaluate(() => {
      document.body.style.zoom = '1.15';
    });
    await smoothScroll(page, 550, 25, 65);
  });

  // Angle 5: Outro / Final Wide Frame (শেষের কল-টু-অ্যাকশনের জন্য)
  await recordAngle(browser, '05_final_wide_frame', { width: 1440, height: 900 }, async (page) => {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await page.waitForTimeout(2000);
  });

  await browser.close();
  console.log('All merchant promo angles recorded in:', OUTPUT_DIR);
})();
    
