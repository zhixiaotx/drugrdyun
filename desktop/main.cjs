const { app, BrowserWindow, Menu, shell } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

let localServer = null;
let mainWindow = null;

function startStaticServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        let relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
        if (!relPath) relPath = 'index.html';

        const resolved = path.resolve(distDir, relPath);
        if (!resolved.startsWith(distDir)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }

        // Handle API calls gracefully with HTTP 404 JSON so static fallback kicks in without error HTML
        if (relPath.startsWith('api/')) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Offline Desktop Static Mode');
          return;
        }

        let targetFile = resolved;
        if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
          targetFile = path.join(distDir, 'index.html');
        }

        const ext = path.extname(targetFile).toLowerCase();
        const mime = MIME_MAP[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': mime });
        fs.createReadStream(targetFile).pipe(res);
      } catch {
        res.writeHead(500);
        res.end('Internal Error');
      }
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function buildChineseMenu(win, baseUrl) {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '返回首页',
          click: () => win.loadURL(baseUrl),
        },
        {
          label: '打印当前报告',
          accelerator: 'CmdOrCtrl+P',
          click: () => win.webContents.print(),
        },
        { type: 'separator' },
        { label: '退出软件', role: 'quit' },
      ],
    },
    {
      label: '视图',
      submenu: [
        { label: '刷新界面', role: 'reload' },
        { label: '强制刷新', role: 'forceReload' },
        { type: 'separator' },
        { label: '放大字体', role: 'zoomIn' },
        { label: '缩小字体', role: 'zoomOut' },
        { label: '重置缩放', role: 'resetZoom' },
        { type: 'separator' },
        { label: '全屏模式', role: 'togglefullscreen' },
      ],
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '打开本地数据目录',
          click: () => shell.openPath(app.getPath('userData')),
        },
        {
          label: '开发者诊断工具',
          accelerator: 'F12',
          click: () => win.webContents.toggleDevTools(),
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function createWindow() {
  const distDir = path.join(__dirname, 'app-dist');
  const { server, port } = await startStaticServer(distDir);
  localServer = server;
  const baseUrl = `http://127.0.0.1:${port}/index.html`;

  mainWindow = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 960,
    minHeight: 640,
    title: '药研智库 — 全球药典与制药工程数字知识平台',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: '#0f172a',
    autoHideMenuBar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webgl: true,
    },
  });

  buildChineseMenu(mainWindow, baseUrl);

  // Open external links (such as Google Drive full download) in system default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(`http://127.0.0.1:${port}`)) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  await mainWindow.loadURL(baseUrl);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (localServer) {
    localServer.close();
    localServer = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
