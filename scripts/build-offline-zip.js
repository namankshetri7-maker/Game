import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';

/**
 * Generates a self-contained single-file HTML bundle from dist/ that opens locally
 * without hitting GitHub or Cloudflare. Returns HTML string if inlineable, else null.
 */
function buildStandaloneLocalHtml(distDir) {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) return null;

  let html = fs.readFileSync(indexPath, 'utf8');

  // Inline local CSS stylesheets referenced from dist/
  html = html.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi, (match, href) => {
    if (/^https?:\/\//i.test(href)) return match;
    const relPath = href.replace(/^\//, '');
    const assetPath = path.join(distDir, relPath);
    if (!fs.existsSync(assetPath)) return match;
    const css = fs.readFileSync(assetPath, 'utf8').replace(/<\/style>/gi, '<\\/style>');
    return `<style data-inlined="${relPath}">${css}</style>`;
  });

  // Inline local JS entry/module scripts cleanly so single-file bundle works locally
  html = html.replace(
    /<script\b([^>]*)src=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
    (match, preAttrs, src, postAttrs) => {
      if (/^https?:\/\//i.test(src)) return match;
      const relPath = src.replace(/^\//, '');
      // Skip service worker registration scripts inside single-file offline bundle
      if (relPath.includes('registerSW') || relPath === 'sw.js') {
        return '';
      }
      const assetPath = path.join(distDir, relPath);
      if (!fs.existsSync(assetPath)) return match;
      const js = fs.readFileSync(assetPath, 'utf8').replace(/<\/script>/gi, '<\\/script>');
      const attrs = `${preAttrs} ${postAttrs}`
        .replace(/\bcrossorigin\b(=["'][^"']*["'])?/gi, '')
        .trim();
      const isModule = /\btype=["']module["']/i.test(attrs);
      return `<script${isModule ? ' type="module"' : ''} data-inlined="${relPath}">${js}</script>`;
    }
  );

  // Strip VitePWA registerSW link/manifest references when opened directly from local storage
  html = html.replace(/<link\b[^>]*rel=["']manifest["'][^>]*>\s*/gi, '');

  return html;
}

async function buildOfflineZip() {
  const distDir = path.resolve('dist');
  const publicDir = path.resolve('public');
  if (!fs.existsSync(distDir)) {
    console.error('dist directory does not exist! Run npm run build first.');
    process.exit(1);
  }

  // Ensure offline archives NEVER remain inside public/ (GitHub / Cloudflare web root) or dist/
  for (const dir of [publicDir, distDir]) {
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (file.endsWith('.zip') || file.endsWith('.apk') || file.endsWith('.ipa')) {
        fs.unlinkSync(path.join(dir, file));
        console.log(`Removed off-domain artifact from web root: ${path.join(dir, file)}`);
      }
    }
  }

  const zip = new JSZip();

  function addFolderToZip(folderPath, zipFolder) {
    const items = fs.readdirSync(folderPath);
    for (const item of items) {
      const fullPath = path.join(folderPath, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        const subZip = zipFolder.folder(item);
        addFolderToZip(fullPath, subZip);
      } else {
        if (item.endsWith('.zip') || item.endsWith('.apk') || item.endsWith('.ipa')) continue;
        const fileData = fs.readFileSync(fullPath);
        zipFolder.file(item, fileData);
      }
    }
  }

  addFolderToZip(distDir, zip);

  // 1. Standalone Zero-Dependency Node.js Server (launcher.cjs)
  const nodeLauncher = `/**
 * Wonder World Kids - Standalone Local Server Launcher
 * Uses built-in Node.js modules only. Zero external dependencies.
 * Serves files with correct MIME types for ES Modules and Web Workers.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg'
};

const server = http.createServer((req, res) => {
  let reqPath = decodeURI(req.url.split('?')[0]);
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';

  let filePath = path.join(ROOT, reqPath);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('403 Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(ROOT, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        return res.end('500 Internal Server Error');
      }

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(content);
    });
  });
});

server.listen(PORT, '127.0.0.1', () => {
  const url = \`http://localhost:\${PORT}/\`;
  console.log('========================================================');
  console.log('  Wonder World Kids - Super Quest');
  console.log('  100% Offline Educational Suite');
  console.log('========================================================');
  console.log(\`  Local Server is RUNNING at: \${url}\`);
  console.log('  Keep this window open while playing.');
  console.log('  Press Ctrl+C to close the game when finished.');
  console.log('========================================================');

  const openCmd = process.platform === 'win32'
    ? \`start "" "\${url}"\`
    : process.platform === 'darwin'
    ? \`open "\${url}"\`
    : \`xdg-open "\${url}"\`;

  exec(openCmd, (error) => {
    if (error) {
      console.log(\`  Please open your browser manually and visit: \${url}\`);
    }
  });
});
`;
  zip.file('launcher.cjs', nodeLauncher);

  // 2. Windows PowerShell Server (start-server.ps1)
  const powershellServer = `# Wonder World Kids - Built-in Windows PowerShell Web Server
# Uses .NET HttpListener. Requires no Node.js or Python installation!
$ErrorActionPreference = 'SilentlyContinue'
$Port = 8080
$Root = $PSScriptRoot

for ($i = 0; $i -lt 10; $i++) {
    $TestPort = $Port + $i
    try {
        $Listener = New-Object System.Net.HttpListener
        $Listener.Prefixes.Add("http://localhost:$TestPort/")
        $Listener.Start()
        $Port = $TestPort
        break
    } catch {
        $Listener = $null
    }
}

if (-not $Listener -or -not $Listener.IsListening) {
    Write-Host "Error: Unable to bind to local HTTP port." -ForegroundColor Red
    Write-Host "Please close other applications and try again."
    pause
    exit 1
}

$Url = "http://localhost:$Port/"
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  Wonder World Kids - Super Quest (Offline Suite)" -ForegroundColor Yellow
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  Starting local server at $Url" -ForegroundColor Green
Write-Host "  Keep this window open while playing!" -ForegroundColor White
Write-Host "  Close this window when finished." -ForegroundColor Gray
Write-Host "========================================================" -ForegroundColor Cyan

Start-Process $Url

$Mimes = @{
    ".html" = "text/html; charset=utf-8";
    ".js"   = "application/javascript; charset=utf-8";
    ".mjs"  = "application/javascript; charset=utf-8";
    ".css"  = "text/css; charset=utf-8";
    ".json" = "application/json; charset=utf-8";
    ".png"  = "image/png";
    ".svg"  = "image/svg+xml";
    ".ico"  = "image/x-icon";
    ".woff2"= "font/woff2";
    ".woff" = "font/woff";
    ".ttf"  = "font/ttf"
}

try {
    while ($Listener.IsListening) {
        $Context = $Listener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response

        $ReqPath = $Request.Url.LocalPath.TrimStart('/')
        if ([string]::IsNullOrEmpty($ReqPath) -or $ReqPath -eq '/') {
            $ReqPath = 'index.html'
        }

        $FilePath = Join-Path $Root $ReqPath
        if (-not (Test-Path $FilePath -PathType Leaf)) {
            $FilePath = Join-Path $Root 'index.html'
        }

        $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
        $ContentType = "application/octet-stream"
        if ($Mimes.ContainsKey($Ext)) {
            $ContentType = $Mimes[$Ext]
        }

        try {
            $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
            $Response.ContentType = $ContentType
            $Response.ContentLength64 = $Bytes.Length
            $Response.AddHeader("Cache-Control", "no-cache")
            $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
        } catch {
            $Response.StatusCode = 500
        } finally {
            $Response.Close()
        }
    }
} finally {
    if ($Listener) { $Listener.Stop(); $Listener.Close() }
}
`;
  zip.file('start-server.ps1', powershellServer);

  // 3. 1-Click Windows Launcher (.bat)
  const windowsBat = `@echo off
setlocal
cd /d "%~dp0"
title Wonder World Kids - Super Quest Launcher

echo ========================================================
echo   Wonder World Kids - Super Quest (Offline Mode)
echo ========================================================
echo   Checking local runtime components...

where node >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo   Found Node.js runtime. Launching server...
    node launcher.cjs
    goto :end
)

where powershell.exe >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo   Using Windows native PowerShell launcher...
    powershell.exe -ExecutionPolicy Bypass -NoProfile -File "%~dp0start-server.ps1"
    goto :end
)

echo.
echo ========================================================
echo   ERROR: Neither Node.js nor PowerShell was detected!
echo   To play Wonder World Kids on Windows:
echo   1. Make sure Windows PowerShell is enabled, OR
echo   2. Install Node.js from https://nodejs.org
echo ========================================================
pause

:end
`;
  zip.file('Play on Windows.bat', windowsBat);

  // 4. Python Server Fallback (launcher.py)
  const pythonLauncher = `#!/usr/bin/env python3
"""
Wonder World Kids - Local Python Server Launcher
Compatible with Python 3.x
"""
import os
import webbrowser
from http.server import HTTPServer, SimpleHTTPRequestHandler

PORT = 8080
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class KidsHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

    def guess_type(self, path):
        if path.endswith('.js') or path.endswith('.mjs'):
            return 'application/javascript; charset=utf-8'
        if path.endswith('.woff2'):
            return 'font/woff2'
        return super().guess_type(path)

    def do_GET(self):
        path = self.translate_path(self.path)
        if not os.path.exists(path) or os.path.isdir(path):
            self.path = '/index.html'
        return super().do_GET()

for test_port in range(PORT, PORT + 20):
    try:
        httpd = HTTPServer(('127.0.0.1', test_port), KidsHandler)
        PORT = test_port
        break
    except OSError:
        continue

url = f"http://localhost:{PORT}/"
print("========================================================")
print("  Wonder World Kids - Super Quest (Offline Mode)")
print("========================================================")
print(f"  Local Server RUNNING at: {url}")
print("  Keep this terminal window open while playing.")
print("  Press Ctrl+C to close the game when finished.")
print("========================================================")

webbrowser.open(url)
try:
    httpd.serve_forever()
except KeyboardInterrupt:
    print("\\nShutting down server. Goodbye!")
    httpd.server_close()
`;
  zip.file('launcher.py', pythonLauncher);

  // 5. 1-Click Mac Launcher (.command)
  const macCommand = `#!/bin/bash
cd "$(dirname "$0")"
echo "========================================================"
echo "  Wonder World Kids - Super Quest (Offline Mode)"
echo "========================================================"
echo "  Checking Mac runtime components..."

if command -v node >/dev/null 2>&1; then
    echo "  Starting via Node.js runtime..."
    node launcher.cjs
    exit 0
fi

if command -v python3 >/dev/null 2>&1; then
    echo "  Starting via macOS Python 3..."
    python3 launcher.py
    exit 0
fi

if command -v python >/dev/null 2>&1; then
    echo "  Starting via macOS Python..."
    python launcher.py
    exit 0
fi

echo ""
echo "========================================================"
echo "  Neither Node.js nor Python3 was found on your Mac."
echo "  To play Wonder World Kids:"
echo "  1. Install Node.js (https://nodejs.org) OR"
echo "  2. Open Terminal and run 'xcode-select --install' for Python."
echo "========================================================"
read -p "Press Enter to exit..."
`;
  zip.file('Play on Mac.command', macCommand);

  // Build self-contained local bundle HTML into offline-releases/ AND include inside ZIP
  const outDir = path.resolve('offline-releases');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const standaloneHtml = buildStandaloneLocalHtml(distDir);
  if (standaloneHtml) {
    const standalonePath = path.join(outDir, 'WonderWorldKids_Local_Bundle.html');
    fs.writeFileSync(standalonePath, standaloneHtml, 'utf8');
    zip.file('WonderWorldKids_Local_Bundle.html', standaloneHtml);
    console.log(`Generated standalone local bundle: ${standalonePath}`);
  }

  // 6. Comprehensive Installation & User Guide
  const installGuide = `================================================================================
  WONDER WORLD KIDS: SUPER QUEST — 100% OFFLINE LOCAL & MOBILE EDITION
================================================================================
Commercial Model: One-Time Purchase ($9 USD)
Privacy: Zero Ads • Zero Tracking • Zero Cloud Accounts Required
Offline: 100% Offline Procedural Sound • Local Device Storage
Age Group: 3–10 Years (Adaptive Curriculum Across 5 Worlds)
Hosting Separation: This offline package runs completely locally and is never
hosted inside GitHub source repositories or Cloudflare web assets.

================================================================================
1. WINDOWS PC SETUP (Windows 10, 11, 8, 7)
================================================================================
Step 1: Extract this ZIP file completely into a folder on your computer
        (e.g., C:\\Games\\WonderWorldKids).
Step 2: Double-click "Play on Windows.bat".
Step 3: Your default browser will open automatically at http://localhost:8080.

================================================================================
2. MAC SETUP (macOS)
================================================================================
Step 1: Extract this ZIP file into your Applications or Documents folder.
Step 2: Double-click "Play on Mac.command" (first run: Right-click -> Open).
Step 3: Safari or Chrome opens locally at http://localhost:8080.

================================================================================
3. ANDROID TABLET & PHONE SETUP (APK + Local Bundle + PWA)
================================================================================
Option A — Standalone Android APK (From your private Gumroad Library):
1. Download the signed WonderWorldKids.apk file on your Android device.
2. Tap the downloaded APK in Android Files / Downloads and confirm
   "Install unknown apps" for your browser or Files app if prompted.
3. Launch Wonder World Kids directly from your Android app drawer (no Wi-Fi).

Option B — Local Offline Bundle (No APK install required):
Save "WonderWorldKids_Local_Bundle.html" to your Android Downloads folder and
open it in Chrome or Firefox for local playback.

Option C — Android Chrome PWA:
Open wonderworldkidslearning.space in Chrome -> menu (⋮) -> "Install app".

================================================================================
4. IPAD & IPHONE SETUP (iOS / iPadOS)
================================================================================
Apple iOS devices cannot install Android (.apk) files. Use either local method:

Option A — Apple Safari Standalone Home Screen App (Recommended):
1. Open wonderworldkidslearning.space in Safari on iPhone or iPad.
2. Tap Share -> "Add to Home Screen" -> "Add".
3. Launch from your Home Screen icon. All 45 games and procedural Web Audio
   work offline in full-screen standalone mode without internet.

Option B — Local HTML Bundle in Apple Files App:
Save "WonderWorldKids_Local_Bundle.html" to iCloud Drive / On My iPad and open
it in a local HTML viewer or Safari for offline reference and local play.

Thank you for supporting independent, ad-free educational software for kids!
`;
  zip.file('INSTALLATION & PLAY GUIDE.txt', installGuide);
  zip.file('README.txt', installGuide);

  const zipPath = path.join(outDir, 'WonderWorldKids_Offline_Package.zip');
  console.log('Generating separated off-domain WonderWorldKids_Offline_Package.zip...');
  const content = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });

  fs.writeFileSync(zipPath, content);
  console.log(`Success! Off-domain package created at ${zipPath} (${(content.length / 1024 / 1024).toFixed(2)} MB)`);
}

buildOfflineZip().catch(err => {
  console.error('Error creating offline zip:', err);
  process.exit(1);
});
