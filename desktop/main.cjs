const { app, BrowserWindow, Menu, shell } = require('electron');
const crypto = require('node:crypto');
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
const SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function parseSimpleDotEnv(filePath) {
  const out = {};
  try {
    if (!fs.existsSync(filePath)) return out;
    const raw = fs.readFileSync(filePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      out[key] = val;
    }
  } catch {
    // ignore malformed .env
  }
  return out;
}

function loadDesktopEnvCredentials() {
  const candidateFiles = [
    path.join(app.getPath('userData'), '.env'),
    path.join(path.dirname(app.getPath('exe')), '.env'),
  ];
  if (process.env.PORTABLE_EXECUTABLE_DIR) {
    candidateFiles.push(path.join(process.env.PORTABLE_EXECUTABLE_DIR, '.env'));
  }

  const merged = {};
  for (const file of candidateFiles) {
    Object.assign(merged, parseSimpleDotEnv(file));
  }

  const username = (
    process.env.ADMIN_USERNAME ||
    merged.ADMIN_USERNAME ||
    ''
  ).trim();
  const passcode = (
    process.env.ADMIN_PASSCODE ||
    merged.ADMIN_PASSCODE ||
    ''
  ).trim();

  return {
    username: username || 'admin',
    hasCustomUsername: Boolean(username),
    passcode,
    hasEnvPasscode: passcode.length > 0,
  };
}

function getAuthStorePath() {
  return path.join(app.getPath('userData'), 'desktop-admin-auth.json');
}

function loadSavedDesktopAuth() {
  try {
    const file = getAuthStorePath();
    if (!fs.existsSync(file)) return null;
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (
      parsed &&
      typeof parsed.username === 'string' &&
      typeof parsed.credentialHash === 'string'
    ) {
      return parsed;
    }
  } catch {
    // ignore corrupted file
  }
  return null;
}

function saveDesktopAuth(username, credentialHash) {
  const file = getAuthStorePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    JSON.stringify({ username, credentialHash, updatedAt: new Date().toISOString() }, null, 2),
    'utf8',
  );
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash).split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derivedBuf.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, keyBuf);
}

function timingSafeTextMatch(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signDesktopToken(username) {
  const payload = {
    role: 'admin',
    username,
    exp: Date.now() + 1000 * 60 * 60 * 12,
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyDesktopToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    return parsed.role === 'admin' && parsed.exp > Date.now() ? parsed : null;
  } catch {
    return null;
  }
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total <= 64 * 1024) chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function handleDesktopAuthApi(req, res, relPath) {
  const envCreds = loadDesktopEnvCredentials();
  const saved = loadSavedDesktopAuth();

  if (relPath === 'api/desktop-auth/status' && req.method === 'GET') {
    const session = verifyDesktopToken(req.headers.authorization);
    sendJson(res, 200, {
      desktopRuntime: true,
      envManaged: envCreds.hasEnvPasscode,
      hasSavedAuth: Boolean(saved),
      authenticated: session !== null,
      username: session?.username ?? null,
    });
    return;
  }

  if (relPath === 'api/desktop-auth/bootstrap' && req.method === 'POST') {
    if (envCreds.hasEnvPasscode) {
      sendJson(res, 403, { error: '桌面端已通过 .env / 系统环境变量配置账号密码，无法重复初始化。' });
      return;
    }
    if (saved) {
      sendJson(res, 409, { error: '桌面端已完成账号初始化，请直接登录。' });
      return;
    }
    const body = await readJsonBody(req);
    const username = String(body.username || '').trim() || (envCreds.hasCustomUsername ? envCreds.username : '');
    const password = String(body.password || '').trim();
    if (username.length < 2) {
      sendJson(res, 400, { error: '管理员账号长度至少需要 2 个字符。' });
      return;
    }
    if (password.length < 6) {
      sendJson(res, 400, { error: '管理员密码长度至少需要 6 位字符。' });
      return;
    }
    saveDesktopAuth(username, hashPassword(password));
    sendJson(res, 201, { token: signDesktopToken(username), username });
    return;
  }

  if (relPath === 'api/desktop-auth/login' && req.method === 'POST') {
    const body = await readJsonBody(req);
    const username = String(body.username || '').trim();
    const password = String(body.password || '').trim();
    if (!username || !password) {
      sendJson(res, 400, { error: '请输入管理员账号与密码。' });
      return;
    }
    if (envCreds.hasEnvPasscode) {
      const ok =
        timingSafeTextMatch(username.toLowerCase(), envCreds.username.toLowerCase()) &&
        timingSafeTextMatch(password, envCreds.passcode);
      if (!ok) {
        sendJson(res, 401, { error: '管理员账号或密码不正确。' });
        return;
      }
      sendJson(res, 200, { token: signDesktopToken(envCreds.username), username: envCreds.username });
      return;
    }
    if (saved) {
      const ok =
        timingSafeTextMatch(username.toLowerCase(), saved.username.toLowerCase()) &&
        verifyPassword(password, saved.credentialHash);
      if (!ok) {
        sendJson(res, 401, { error: '管理员账号或密码不正确。' });
        return;
      }
      sendJson(res, 200, { token: signDesktopToken(saved.username), username: saved.username });
      return;
    }
    sendJson(res, 409, { error: '桌面端尚未初始化本地管理员账号密码。' });
    return;
  }

  sendJson(res, 404, { error: 'Not Found' });
}

function startStaticServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        let relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
        if (!relPath) relPath = 'index.html';

        if (relPath.startsWith('api/desktop-auth/')) {
          await handleDesktopAuthApi(req, res, relPath);
          return;
        }

        // Handle general backend API calls gracefully so static offline dataset fallback runs cleanly
        if (relPath.startsWith('api/')) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Offline Desktop Static Mode');
          return;
        }

        const resolved = path.resolve(distDir, relPath);
        if (!resolved.startsWith(distDir)) {
          res.writeHead(403);
          res.end('Forbidden');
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
    ...(process.platform === 'darwin'
      ? [
          {
            label: '药研智库',
            submenu: [
              { label: `关于 药研智库 v${app.getVersion()}`, role: 'about' },
              { type: 'separator' },
              { label: '隐藏应用', role: 'hide' },
              { label: '隐藏其他', role: 'hideOthers' },
              { type: 'separator' },
              { label: '退出软件', role: 'quit' },
            ],
          },
        ]
      : []),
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
          label: '打开本地数据与配置目录',
          click: () => shell.openPath(app.getPath('userData')),
        },
        {
          label: '开发者诊断工具',
          accelerator: 'F12',
          click: () => win.webContents.toggleDevTools(),
        },
        { type: 'separator' },
        {
          label: `当前版本：v${app.getVersion()}`,
          enabled: false,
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
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: `药研智库 v${app.getVersion()} — 全球药典与制药工程数字知识平台`,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: '#f8fafc',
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
