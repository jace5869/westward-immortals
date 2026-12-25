// the browser every picture tool uses: Playwright from this project, or a shared copy; Chrome if it is installed, else Playwright's own
const fs = require('fs'); let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { console.error('Run: npm install && npx playwright install chromium'); process.exit(1); } }
module.exports = { chromium: pw.chromium, chrome: process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(f => fs.existsSync(f)) };
