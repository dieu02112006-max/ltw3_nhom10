const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '../public/audio');
const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'soundboard-check-'));
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const name = path.basename(req.url);
  if (!/^soundboard-[a-z-]+\.mp3$/.test(name)) return res.end('<html></html>');
  res.setHeader('Content-Type', 'audio/mpeg');
  fs.createReadStream(path.join(root, name)).pipe(res);
});
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function main() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const browser = spawn(chrome, ['--headless', '--disable-gpu', '--no-first-run',
    '--remote-debugging-port=0', '--user-data-dir=' + profile, 'http://127.0.0.1:' + port],
    { windowsHide: true, stdio: ['ignore', 'ignore', 'ignore'] });
  try {
    let debugPort;
    for (let attempt = 0; attempt < 100; attempt++) {
      const file = path.join(profile, 'DevToolsActivePort');
      if (fs.existsSync(file)) {
        debugPort = Number(fs.readFileSync(file, 'utf8').split('\n')[0]);
        break;
      }
      await sleep(200);
    }
    if (!debugPort) throw new Error('Chrome debugging port unavailable');
    let page;
    for (let attempt = 0; attempt < 100; attempt++) {
      const pages = await (await fetch('http://127.0.0.1:' + debugPort + '/json/list')).json();
      page = pages.find((item) => item.url.startsWith('http://127.0.0.1:' + port));
      if (page) break;
      await sleep(200);
    }
    if (!page) throw new Error('Chrome test page unavailable');
    await sleep(1500);
    const socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
    const names = fs.readdirSync(root).filter((name) => /^soundboard-[a-z-]+\.mp3$/.test(name));
    const expression = `(async () => {
      const ctx = new OfflineAudioContext(1, 1, 44100);
      const results = [];
      for (const name of ${JSON.stringify(names)}) {
        try {
          const buffer = await ctx.decodeAudioData(await (await fetch('http://127.0.0.1:${port}/' + name)).arrayBuffer());
          const samples = buffer.getChannelData(0);
          let sum = 0, peak = 0, count = 0;
          for (let i = 0; i < samples.length; i += 8) {
            sum += samples[i] ** 2; peak = Math.max(peak, Math.abs(samples[i])); count++;
          }
          results.push({ name, seconds: Math.round(buffer.duration), rms: Math.sqrt(sum / count).toFixed(4), peak: peak.toFixed(4) });
        } catch (error) { results.push({ name, error: String(error) }); }
      }
      return results;
    })()`;
    const result = await new Promise((resolve) => {
      socket.onmessage = (event) => { const message = JSON.parse(event.data); if (message.id === 1) resolve(message); };
      socket.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    console.table(result.result.result.value);
    socket.close();
  } finally {
    browser.kill();
    server.close();
    await sleep(1000);
    const resolved = path.resolve(profile);
    if (path.dirname(resolved) === path.resolve(os.tmpdir()) && path.basename(resolved).startsWith('soundboard-check-')) {
      fs.rmSync(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
