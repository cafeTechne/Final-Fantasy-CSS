#!/usr/bin/env node
/**
 * Captures fresh desktop & mobile screenshots for all 8 Final Fantasy CSS themes
 * using headless Chromium against a local static HTTP server.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'screenshots');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

const CHROMIUM_CANDIDATES = [
  '/snap/bin/chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser'
];

function findChromium() {
  for (const bin of CHROMIUM_CANDIDATES) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error('Could not find Chromium/Chrome binary.');
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = path.resolve(rootDir, rel);
  if (!full.startsWith(rootDir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(full);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

const SHOTS = [
  { file: 'ff1.png', query: '?theme=ff1', size: '1280,920' },
  { file: 'ff4.png', query: '?theme=ff4', size: '1280,920' },
  { file: 'ff6.png', query: '?theme=ff6', size: '1280,920' },
  { file: 'ff7.png', query: '?theme=ff7', size: '1280,920' },
  { file: 'ff8.png', query: '?theme=ff8', size: '1280,920' },
  { file: 'ff9.png', query: '?theme=ff9', size: '1280,920' },
  { file: 'ff13.png', query: '?theme=ff13', size: '1280,920' },
  { file: 'ff15.png', query: '?theme=ff15', size: '1280,920' },
  { file: 'ff7_rpg.png', query: '?theme=ff7&section=sec-rpg', size: '1280,580' },
  { file: 'ff7_components.png', query: '?theme=ff7&section=sec-components', size: '1280,820' },
  { file: 'mobile_ff7.png', query: '?theme=ff7', size: '390,844' }
];

fs.mkdirSync(outDir, { recursive: true });
const chromium = findChromium();

server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/`;
  console.log(`Serving showcase at ${baseUrl} using ${chromium}\n`);

  try {
    for (const shot of SHOTS) {
      const dest = path.join(outDir, shot.file);
      const url = `${baseUrl}${shot.query}`;
      await execFileAsync(
        chromium,
        [
          '--headless=new',
          '--disable-gpu',
          '--hide-scrollbars',
          '--force-device-scale-factor=1',
          `--window-size=${shot.size}`,
          '--virtual-time-budget=3500',
          `--screenshot=${dest}`,
          url
        ],
        { timeout: 30000 }
      );
      const kb = (fs.statSync(dest).size / 1024).toFixed(1);
      console.log(`  ✓ screenshots/${shot.file.padEnd(20)} ${kb.padStart(6)} KB`);
    }
  } finally {
    server.close();
  }
  console.log('\nAll screenshots captured.');
});
