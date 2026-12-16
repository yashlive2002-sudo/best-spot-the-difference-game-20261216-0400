// Screenshot taker: serves game/ with serve.ts, drives a headless Chromium (Edge or Chrome) over
// the DevTools protocol at 1280x800, opens each scene in shots.json, waits for body data-ready,
// and saves a JPEG. With --live it also plays a few seconds for real (Enter, two clicks, a hint)
// and saves live.jpg, to check the running game. Page errors are printed.
// usage: node tools/shoot.mjs <browser.exe> <out-dir> [--live] [--quality 82]
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const [browser, outDir] = args;
const live = args.includes('--live');
const qi = args.indexOf('--quality');
const quality = qi >= 0 ? Number(args[qi + 1]) : 82;
const root = fileURLToPath(new URL('..', import.meta.url));
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
mkdirSync(outDir, { recursive: true });
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const HTTP = 8187;
const DEVTOOLS = 9447;

const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(HTTP)], { stdio: 'ignore' });
const chrome = spawn(browser, ['--headless=new', `--remote-debugging-port=${DEVTOOLS}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'sundown-'))}`, '--window-size=1280,800', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

async function pageSocket() {
  for (let k = 0; k < 80; k += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${DEVTOOLS}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // the browser is still starting
    }
    await wait(150);
  }
  throw new Error('browser did not start');
}

const ws = new WebSocket(await pageSocket());
await new Promise((done) => ws.addEventListener('open', done, { once: true }));
let nextId = 0;
const waiting = new Map();
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && waiting.has(msg.id)) {
    waiting.get(msg.id)(msg.result ?? {});
    waiting.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    console.log('PAGE ERROR', msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
  } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    console.log('CONSOLE ERROR', msg.params.args.map((a) => a.value ?? a.description).join(' '));
  }
});
const call = (method, params = {}) => new Promise((done) => {
  nextId += 1;
  waiting.set(nextId, done);
  ws.send(JSON.stringify({ id: nextId, method, params }));
});

await call('Runtime.enable');
await call('Page.enable');
await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

async function save(name, q) {
  const shot = await call('Page.captureScreenshot', { format: 'jpeg', quality: q });
  const file = join(outDir, name);
  writeFileSync(file, Buffer.from(shot.data, 'base64'));
  console.log(`${name} ${statSync(file).size} bytes`);
}

for (const shot of shots) {
  await call('Page.navigate', { url: `http://127.0.0.1:${HTTP}/index.html${shot.query}` });
  for (let k = 0; k < 120; k += 1) {
    const r = await call('Runtime.evaluate', { expression: 'document.body?.dataset.ready === "1"', returnByValue: true });
    if (r.result?.value === true) break;
    await wait(100);
  }
  await save(shot.name, quality);
}

if (live) {
  await call('Page.navigate', { url: `http://127.0.0.1:${HTTP}/index.html?set=3` });
  await wait(900);
  const key = async (key, code) => {
    await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
  };
  const click = async (x, y) => {
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };
  await key('Enter', 'Enter');
  await wait(1200);
  await click(330, 300);
  await click(1000, 250);
  await key('1', 'Digit1');
  await wait(2000);
  await save('live.jpg', 70);
  const r = await call('Runtime.evaluate', { expression: 'document.getElementById("status").textContent', returnByValue: true });
  console.log('status line:', r.result?.value);
}

ws.close();
chrome.kill();
server.kill();
process.exit(0);
