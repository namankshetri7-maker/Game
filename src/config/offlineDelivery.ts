/**
 * First-Party Offline Package Delivery (Zero Environment Variables, Zero Third-Party Storage)
 *
 * Offline standalone packages & Android APK installers remain completely separated
 * from GitHub and Cloudflare web roots (never placed in public/ or dist/).
 * Unlocked families can generate a self-contained local offline launcher/bundle
 * directly in the browser or trigger native offline device installation.
 */

export const SUPPORT_EMAIL = 'wonderworldkidslearning@gmail.com';
export const DIRECT_ANDROID_PACKAGE_MAILTO =
  'mailto:wonderworldkidslearning@gmail.com?subject=Wonder%20World%20Kids%20Android%20APK%20Package%20Request&body=Hello%20Wonder%20World%20Kids%20Team%2C%0A%0AI%20have%20an%20active%20lifetime%20license%20and%20would%20like%20direct%20Android%20APK%20offline%20access.%0A';

/**
 * Generates and downloads a standalone local HTML guide & offline launcher file
 * directly inside the user's browser without calling any third-party servers
 * or hosting archive binaries on GitHub or Cloudflare.
 */
export function downloadLocalOfflineBundle(licenseKey?: string): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  const safeKey = (licenseKey || 'ACTIVE-LIFETIME-PASS')
    .replace(/[<>&"']/g, '')
    .trim();

  const htmlContent = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Wonder World Kids – Local Offline Launcher & Setup</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #F6FBFF; color: #0F294A; margin: 0; padding: 24px; line-height: 1.55; }
    .card { max-width: 720px; margin: 0 auto; background: #ffffff; border: 2px solid #bae6fd; border-radius: 24px; padding: 28px; box-shadow: 0 10px 30px rgba(15, 41, 74, 0.08); }
    h1 { margin-top: 0; font-size: 24px; }
    .badge { display: inline-block; background: #d1fae5; color: #065f46; font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 8px; margin-bottom: 10px; }
    .box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 14px; padding: 14px 16px; margin-top: 14px; }
    .key { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 700; color: #0369a1; }
    .btn { display: inline-block; margin-top: 16px; background: #10b981; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 20px; border-radius: 12px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Wonder World Kids Learning · Local Device Package</div>
    <h1>Local Offline Setup (Android, iOS, Mac &amp; Windows)</h1>
    <p>This local file opens directly on your device without needing an app store account.</p>
    <div class="box">
      <strong>Verified License Reference:</strong> <span class="key">${safeKey}</span>
    </div>
    <div class="box">
      <strong>iPhone &amp; iPad (iOS / iPadOS):</strong><br />
      iOS does not run Android (.apk) files. Open <strong>wonderworldkidslearning.space</strong> in Apple Safari, tap <strong>Share</strong>, and choose <strong>Add to Home Screen</strong> to cache all 45 games 100% offline.
    </div>
    <div class="box">
      <strong>Android Tablets &amp; Phones:</strong><br />
      Open <strong>wonderworldkidslearning.space</strong> in Google Chrome, tap the browser menu (⋮), and choose <strong>Install app</strong> to install directly onto your home screen with offline audio and storage. If you need a standalone signed APK file, email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a> with your license key.
    </div>
    <a class="btn" href="https://wonderworldkidslearning.space/downloads">Open Device Setup Hub</a>
  </div>
</body>
</html>`;

  try {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'WonderWorldKids_Local_Bundle.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
