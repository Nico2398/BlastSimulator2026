// Desktop shell for BlastSimulator2026: serves the Vite build over app:// so
// absolute asset paths, fetch, media elements and saves behave as on a web host.
const { app, BrowserWindow, Menu, protocol, shell } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');

const SCHEME = 'app';
const ORIGIN = `${SCHEME}://blastsim`;
const ROOT = path.join(__dirname, 'dist');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2',
};

// Hybrid-GPU laptops give Chromium the integrated chip by default, far too slow
// for this scene. No effect on single-GPU machines.
app.commandLine.appendSwitch('force_high_performance_gpu');

protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);

async function serve(request) {
  const { pathname } = new URL(request.url);
  const file = path.join(ROOT, decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(ROOT + path.sep)) return new Response(null, { status: 403 });
  let body;
  try { body = await fs.readFile(file); } catch { return new Response(null, { status: 404 }); }
  const headers = {
    'Content-Type': MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
    'Accept-Ranges': 'bytes',
  };
  // Media elements seek and loop through Range requests.
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '');
  if (!range) return new Response(body, { headers });
  const start = Number(range[1]);
  const end = Math.min(range[2] ? Number(range[2]) : body.length - 1, body.length - 1);
  if (start > end) return new Response(null, { status: 416 });
  headers['Content-Range'] = `bytes ${start}-${end}/${body.length}`;
  return new Response(body.subarray(start, end + 1), { status: 206, headers });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 1024, minHeight: 640,
    backgroundColor: '#050a0f', title: 'BlastSimulator2026',
  });
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
  });
  // In-game pages (audio credits) open in a game window, web links in the browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(`${ORIGIN}/`)) return { action: 'allow' };
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('did-create-window', child => {
    child.webContents.setWindowOpenHandler(({ url }) => {
      if (url.startsWith('https://')) shell.openExternal(url);
      return { action: 'deny' };
    });
    child.webContents.on('will-navigate', (event, url) => {
      if (url.startsWith(`${ORIGIN}/`)) return;
      event.preventDefault();
      if (url.startsWith('https://')) shell.openExternal(url);
    });
  });
  win.loadURL(`${ORIGIN}/index.html`);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows();
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle(SCHEME, serve);
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
}
