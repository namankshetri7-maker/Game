import React, { useState } from 'react';
import {
  Download,
  X,
  Share2,
  PlusSquare,
  Smartphone,
  CheckCircle,
  WifiOff,
  Laptop,
  ShoppingBag,
  KeyRound,
  ShieldCheck,
  Package,
} from 'lucide-react';
import { soundEngine } from '../services/soundEngine';
import {
  DIRECT_ANDROID_PACKAGE_MAILTO,
  downloadLocalOfflineBundle,
} from '../config/offlineDelivery';
import { licenseService } from '../services/licenseService';

const GUMROAD_CHECKOUT_URL = 'https://namank3.gumroad.com/l/wvpisb';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNativeInstall?: () => void;
  canInstallNative: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isStandalone: boolean;
  isUnlocked?: boolean;
  onOpenLicenseModal?: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
  onNativeInstall,
  canInstallNative,
  isIOS,
  isAndroid,
  isStandalone,
  isUnlocked = false,
  onOpenLicenseModal,
}) => {
  const [bundleDownloaded, setBundleDownloaded] = useState(false);

  if (!isOpen) return null;

  const handleDownloadLocalBundle = () => {
    soundEngine.playPop();
    const stored = licenseService.getStoredLicense();
    const ok = downloadLocalOfflineBundle(stored.licenseKey);
    if (ok) {
      setBundleDownloaded(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border-4 border-amber-300 relative overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-amber-200 to-pink-200 rounded-bl-full -z-0 opacity-50" />

        <button
          onClick={() => {
            soundEngine.playPop();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-600 transition z-10 cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-amber-400 to-pink-500 flex items-center justify-center text-3xl shadow-md border-2 border-white">
              📱
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-fun text-slate-800">
                Play 100% Offline!
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-500">
                Android APK, Local Offline Bundle &amp; Home-Screen App
              </p>
            </div>
          </div>

          {/* Instant Play Banner - 100% Offline */}
          <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex items-center justify-between gap-3 text-emerald-900 shadow-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-xs font-black font-fun text-emerald-900 leading-tight">
                  100% Offline Ready!
                </p>
                <p className="text-[11px] font-bold text-emerald-700">
                  Zero internet required once installed or saved locally.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                soundEngine.playPop();
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-fun font-black shadow-md active:scale-95 transition cursor-pointer shrink-0"
            >
              Play Now
            </button>
          </div>

          {isStandalone ? (
            <div className="mb-4 p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex items-center gap-3 text-emerald-800">
              <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold text-sm font-fun">App is Installed &amp; Ready!</p>
                <p className="text-xs text-emerald-700">
                  You are playing in standalone offline mode. All 45 mini-games, sounds, and badges are cached locally.
                </p>
              </div>
            </div>
          ) : null}

          {/* Unlock Options when not yet unlocked */}
          {!isUnlocked && (
            <div className="mb-4 p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-slate-800 shadow-sm">
              <p className="text-xs font-black font-fun text-amber-950 mb-1">
                Unlock All 45 Games &amp; Offline Packages
              </p>
              <p className="text-[11px] text-slate-600 mb-3">
                Enter your activation key or purchase ($9) to unlock lifetime offline play plus Android APK &amp; local bundle options.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {onOpenLicenseModal && (
                  <button
                    onClick={() => {
                      soundEngine.playPop();
                      onClose();
                      onOpenLicenseModal();
                    }}
                    className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-fun font-black text-xs shadow flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Enter Activation Key</span>
                  </button>
                )}
                <a
                  href={GUMROAD_CHECKOUT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => soundEngine.playPop()}
                  className={`py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-fun font-black text-xs shadow flex items-center justify-center gap-1.5 transition border border-amber-500 ${
                    !onOpenLicenseModal ? 'sm:col-span-2' : ''
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Buy Full Access ($9)</span>
                </a>
              </div>
            </div>
          )}

          {/* Separated Offline Game Options (Zero GitHub/Cloudflare binaries, zero third-party cloud) */}
          <div className="mb-4 p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 text-slate-800">
            <div className="flex items-start gap-2 mb-2.5">
              <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs sm:text-sm font-black font-fun text-slate-900">
                  Android APK &amp; iOS Local Bundle Options
                </h3>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Standalone APK and local files stay completely separated from GitHub and the wonderworldkidslearning.space domain.
                </p>
              </div>
            </div>

            {isUnlocked ? (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadLocalBundle}
                    className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-fun font-black text-xs shadow-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>Save Local Bundle (iOS/PC)</span>
                  </button>

                  {canInstallNative && !isStandalone ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playVictory();
                        onNativeInstall?.();
                      }}
                      className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-fun font-black text-xs shadow-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Package className="w-3.5 h-3.5 shrink-0" />
                      <span>Install Android App</span>
                    </button>
                  ) : (
                    <a
                      href={DIRECT_ANDROID_PACKAGE_MAILTO}
                      onClick={() => soundEngine.playPop()}
                      className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-fun font-black text-xs shadow-sm flex items-center justify-center gap-1.5 transition"
                    >
                      <Package className="w-3.5 h-3.5 shrink-0" />
                      <span>Request Android APK</span>
                    </a>
                  )}
                </div>

                {bundleDownloaded && (
                  <p className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                    Saved WonderWorldKids_Local_Bundle.html to your device Downloads folder.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-[11px] font-bold text-sky-900 bg-white/80 rounded-xl px-3 py-2 border border-sky-200">
                Activate your license key above to save your local offline bundle or request Android APK access.
              </p>
            )}
          </div>

          {/* Offline benefit badges */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900">
              <WifiOff className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="text-xs font-bold font-fun">Zero WiFi Needed</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-pink-50 border border-pink-200 text-pink-900">
              <Smartphone className="w-4 h-4 text-pink-600 shrink-0" />
              <span className="text-xs font-bold font-fun">Opens Locally</span>
            </div>
          </div>

          {/* Platform specific guides */}
          <div className="space-y-3.5">
            {/* iOS Guide (iPhone & iPad) */}
            <div className={`p-4 rounded-2xl border-2 transition ${isIOS ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="px-2 py-0.5 rounded-lg bg-slate-800 text-white text-[11px] font-black font-fun">
                  iOS / iPadOS
                </div>
                <h3 className="font-bold text-sm text-slate-800 font-fun">
                  iPhone &amp; iPad Local Offline Setup
                </h3>
              </div>
              <ol className="text-xs text-slate-600 space-y-1.5 font-medium">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-400 text-amber-950 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <span>
                    <strong>Home Screen App:</strong> In Apple Safari, tap <strong>Share</strong> <Share2 className="w-3.5 h-3.5 inline text-sky-600 mx-0.5" /> then <strong>&quot;Add to Home Screen&quot;</strong> <PlusSquare className="w-3.5 h-3.5 inline text-slate-800 mx-0.5" />.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-400 text-amber-950 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <span>
                    <strong>Local File Option:</strong> iOS does not install Android APKs; tap <strong>Save Local Bundle</strong> above to store the HTML file inside your <strong>Apple Files</strong> app.
                  </span>
                </li>
              </ol>
            </div>

            {/* Android Guide */}
            <div className={`p-4 rounded-2xl border-2 transition ${isAndroid && !canInstallNative ? 'bg-indigo-50/70 border-indigo-300' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-black font-fun">
                  Android
                </div>
                <h3 className="font-bold text-sm text-slate-800 font-fun">
                  Android APK, Local Bundle &amp; Chrome Install
                </h3>
              </div>
              <ol className="text-xs text-slate-600 space-y-1.5 font-medium">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <span>
                    <strong>1-Tap Chrome Install:</strong> Tap Chrome menu (<strong>⋮</strong>) and choose <strong>&quot;Install app&quot;</strong> to install natively onto your Android home screen with offline audio and saves.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <span>
                    <strong>Standalone APK / Local Bundle:</strong> Use <strong>Save Local Bundle</strong> or request direct Android APK access via support email once unlocked.
                  </span>
                </li>
              </ol>
            </div>

            {/* Mac / Windows / Chromebook */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 mb-1.5">
                <Laptop className="w-4 h-4 text-slate-500" />
                <h3 className="font-bold text-xs text-slate-700 font-fun">
                  Mac, Windows PC &amp; Chromebook
                </h3>
              </div>
              <p className="text-[11px] text-slate-500">
                Install directly from your browser address bar for a standalone offline desktop window, or save the local HTML setup file on Windows or Mac.
              </p>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => {
                soundEngine.playPop();
                onClose();
              }}
              className="px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-fun font-bold text-sm transition cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
