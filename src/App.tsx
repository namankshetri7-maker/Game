/**
 * Wonder World Kids Learning & Gaming Website Suite
 * 100% Offline Educational Game Suite (Ages 3–10) + Complete Multi-Page Website
 */

import React, { Suspense, lazy, useState, useEffect } from 'react';
import { DeviceFrameWrapper } from './components/DeviceFrameWrapper';
import { MINI_GAMES_MATRIX } from './data/gameMatrix';
import { ParentGateModal } from './components/ParentGateModal';

// Core Above-The-Fold Shell (Eager for instant first paint)
import { Navbar } from './components/website/Navbar';
import { Footer } from './components/website/Footer';
import { HomePage } from './components/website/HomePage';

// Lazy-Loaded Interactive Games & App Views (Loaded on demand)
const WorldMap = lazy(() => import('./components/WorldMap').then((m) => ({ default: m.WorldMap })));
const WorldDetailView = lazy(() => import('./components/WorldDetailView').then((m) => ({ default: m.WorldDetailView })));
const DinoAdditionGame = lazy(() => import('./games/DinoAdditionGame').then((m) => ({ default: m.DinoAdditionGame })));
const WordBuilderBee = lazy(() => import('./games/WordBuilderBee').then((m) => ({ default: m.WordBuilderBee })));
const ContinentJigsaw = lazy(() => import('./games/ContinentJigsaw').then((m) => ({ default: m.ContinentJigsaw })));
const AnimalSoundMemory = lazy(() => import('./games/AnimalSoundMemory').then((m) => ({ default: m.AnimalSoundMemory })));
const ColorShadowMatch = lazy(() => import('./games/ColorShadowMatch').then((m) => ({ default: m.ColorShadowMatch })));
const ShapeSorterGame = lazy(() => import('./games/ShapeSorterGame').then((m) => ({ default: m.ShapeSorterGame })));
const UniversalMiniGameRunner = lazy(() => import('./games/UniversalMiniGameRunner').then((m) => ({ default: m.UniversalMiniGameRunner })));
const ParentDashboard = lazy(() => import('./components/ParentDashboard').then((m) => ({ default: m.ParentDashboard })));
const GameDirectoryModal = lazy(() => import('./components/GameDirectoryModal').then((m) => ({ default: m.GameDirectoryModal })));
const StickerBookModal = lazy(() => import('./components/StickerBookModal').then((m) => ({ default: m.StickerBookModal })));
const PWAInstallModal = lazy(() => import('./components/PWAInstallModal').then((m) => ({ default: m.PWAInstallModal })));

// Lazy-Loaded Secondary Website Pages
const FAQPage = lazy(() => import('./components/website/FAQPage').then((m) => ({ default: m.FAQPage })));
const ExploreWorldsPage = lazy(() => import('./components/website/ExploreWorldsPage').then((m) => ({ default: m.ExploreWorldsPage })));
const WorldDetailPage = lazy(() => import('./components/website/WorldDetailPage').then((m) => ({ default: m.WorldDetailPage })));
const FreeDemoPage = lazy(() => import('./components/website/FreeDemoPage').then((m) => ({ default: m.FreeDemoPage })));
const PricingPage = lazy(() => import('./components/website/PricingPage').then((m) => ({ default: m.PricingPage })));
const PurchaseSuccessPage = lazy(() => import('./components/website/PurchaseSuccessPage').then((m) => ({ default: m.PurchaseSuccessPage })));
const MyPurchasedGamesPage = lazy(() => import('./components/website/MyPurchasedGamesPage').then((m) => ({ default: m.MyPurchasedGamesPage })));
const DownloadInstructionsPage = lazy(() => import('./components/website/DownloadInstructionsPage').then((m) => ({ default: m.DownloadInstructionsPage })));
const ParentInfoPage = lazy(() => import('./components/website/ParentInfoPage').then((m) => ({ default: m.ParentInfoPage })));
const PrivacyPolicyPage = lazy(() => import('./components/website/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage })));
const ContactSupportPage = lazy(() => import('./components/website/ContactSupportPage').then((m) => ({ default: m.ContactSupportPage })));
const StorePage = lazy(() => import('./components/website/StorePage').then((m) => ({ default: m.StorePage })));
const BlogIndexPage = lazy(() => import('./components/website/BlogIndexPage').then((m) => ({ default: m.BlogIndexPage })));
const BlogPostPage = lazy(() => import('./components/website/BlogPostPage').then((m) => ({ default: m.BlogPostPage })));
const AboutPage = lazy(() => import('./components/website/AboutPage').then((m) => ({ default: m.AboutPage })));
const ProductDetailPage = lazy(() => import('./components/website/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const StoreCartDrawer = lazy(() => import('./components/website/StoreCartDrawer').then((m) => ({ default: m.StoreCartDrawer })));
const StoreProductManagerModal = lazy(() => import('./components/website/StoreProductManagerModal').then((m) => ({ default: m.StoreProductManagerModal })));
import { findBlogPostBySlug, getAllBlogPosts, BlogPostRecord } from './data/blogData';
import {
  StoreProduct,
  getStoreProducts,
  upsertStoreProduct,
  toggleStoreProductStatus,
  deleteCustomStoreProduct,
  resetStoreCatalog,
  getSavedBagIds,
  saveBagIds,
} from './data/storeCatalog';

import { usePWA } from './hooks/usePWA';
import { storageService } from './services/storageService';
import { soundEngine } from './services/soundEngine';
import { ChildProfile } from './types/game';
import { WorldThemeProvider, useWorldTheme, WorldThemeId } from './services/WorldThemeContext';
import {
  ROOM_COLOUR_CHANGE_EVENT,
  RoomColourId,
  getRoomColourTheme,
  getSavedRoomColourId,
} from './data/roomThemes';

const ThemeSyncEffect: React.FC<{ worldId: string }> = ({ worldId }) => {
  const { setTheme } = useWorldTheme();
  useEffect(() => {
    if (worldId) {
      setTheme(worldId as WorldThemeId);
    }
  }, [worldId, setTheme]);
  return null;
};

import { ALLOWED_DEMO_GAMES, isGameAllowedInDemo, isLevelAllowedInDemo } from './data/demoConfig';
import { DemoLimitModal } from './components/DemoLimitModal';
import { DemoHeaderBar } from './components/DemoHeaderBar';
import { LicenseVerificationModal } from './components/LicenseVerificationModal';
import { licenseService } from './services/licenseService';
import { applyRouteSEO, getRoutePath } from './services/seoManager';

export type AppRoute =
  | 'home'
  | 'worlds'
  | 'world_detail'
  | 'store'
  | 'store_product'
  | 'blog'
  | 'blog_post'
  | 'demo'
  | 'pricing'
  | 'success'
  | 'my_games'
  | 'downloads'
  | 'parents'
  | 'about'
  | 'privacy'
  | 'contact'
  | 'faq'
  | 'world_map'
  | 'world_detail_game'
  | 'game';

function parseInitialLocation(): {
  route: AppRoute;
  worldId: string;
  productSlug: string;
  selectedBlogPostSlug: string;
  openUnlockModal: boolean;
} {
  if (typeof window === 'undefined') {
    return {
      route: 'home',
      worldId: 'world_math',
      productSlug: 'wonder-world-kids-learning-app',
      selectedBlogPostSlug: '25-fun-educational-activities-for-preschool-kids-at-home',
      openUnlockModal: false,
    };
  }
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash.toLowerCase();
  const pageParam = (params.get('page') || params.get('mode') || '').toLowerCase();
  const worldId = params.get('world') || 'world_math';
  const productSlug = params.get('product') || 'wonder-world-kids-learning-app';

  // Clean multi-page URL path resolution (for Google indexing & direct links)
  if (pathname.startsWith('/worlds/')) {
    const slug = pathname.split('/')[2] || 'world_math';
    return { route: 'world_detail', worldId: slug, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  }
  if (pathname.startsWith('/store/')) {
    const slug = pathname.slice('/store/'.length).replace(/\/+$/, '');
    return {
      route: 'store_product',
      worldId,
      productSlug: slug || 'wonder-world-kids-learning-app',
      selectedBlogPostSlug: '',
      openUnlockModal: false,
    };
  }
  if (pathname.startsWith('/blog/')) {
    const slug = pathname.slice('/blog/'.length).replace(/\/+$/, '');
    return {
      route: 'blog_post',
      worldId,
      productSlug,
      selectedBlogPostSlug: slug || '25-fun-educational-activities-for-preschool-kids-at-home',
      openUnlockModal: false,
    };
  }
  if (pathname === '/blog') return { route: 'blog', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/store') return { route: 'store', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/worlds') return { route: 'worlds', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/demo') return { route: 'demo', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/pricing') return { route: 'pricing', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/downloads') return { route: 'downloads', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/parents') return { route: 'parents', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/about') return { route: 'about', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/faq') return { route: 'faq', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/privacy') return { route: 'privacy', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/contact') return { route: 'contact', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/my-games') return { route: 'my_games', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/success') return { route: 'success', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pathname === '/activate') return { route: 'pricing', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: !params.get('license') };

  // Legacy query-param / hash fallbacks
  if (pageParam === 'activate' || params.get('unlock') === 'true') {
    return { route: 'pricing', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: !params.get('license') };
  }
  if (pageParam === 'store') return { route: 'store', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'store_product') return { route: 'store_product', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'worlds' || hash.includes('worlds')) return { route: 'worlds', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'world_detail' || hash.includes('world_detail')) return { route: 'world_detail', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'demo' || hash.includes('demo')) return { route: 'demo', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'pricing' || hash.includes('pricing') || hash.includes('buy')) return { route: 'pricing', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'downloads' || hash.includes('downloads') || hash.includes('install')) return { route: 'downloads', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'parents' || hash.includes('parents')) return { route: 'parents', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'about' || hash.includes('about')) return { route: 'about', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'faq' || hash.includes('faq')) return { route: 'faq', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'privacy' || hash.includes('privacy')) return { route: 'privacy', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'contact' || hash.includes('contact')) return { route: 'contact', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'my_games' || hash.includes('my_games')) return { route: 'my_games', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  if (pageParam === 'success' || hash.includes('success')) return { route: 'success', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };

  const isDirectGame = params.get('mode') === 'game' || params.get('play') === 'true' || hash.includes('game') || hash.includes('play');
  const isStandalonePWA =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)')?.matches ||
      (window.navigator as Navigator & { standalone?: boolean })?.standalone === true);

  if (isDirectGame || isStandalonePWA) {
    return { route: 'world_map', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
  }

  return { route: 'home', worldId, productSlug, selectedBlogPostSlug: '', openUnlockModal: false };
}

export default function App() {
  const initialLocation = parseInitialLocation();
  const [route, setRoute] = useState<AppRoute>(initialLocation.route);
  const [selectedWorldId, setSelectedWorldId] = useState<string>(initialLocation.worldId);
  const [selectedProductSlug, setSelectedProductSlug] = useState<string>(initialLocation.productSlug);
  const [selectedBlogPostSlug, setSelectedBlogPostSlug] = useState<string>(initialLocation.selectedBlogPostSlug || '25-fun-educational-activities-for-preschool-kids-at-home');
  const [selectedGameLevel, setSelectedGameLevel] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [activeGameId, setActiveGameId] = useState<string>('game_dino_addition');

  // Store catalog & multi-marketplace saved bag state
  const [storeProducts, setStoreProducts] = useState<StoreProduct[]>(() => getStoreProducts(true));
  const [bagIds, setBagIds] = useState<string[]>(() => getSavedBagIds());
  const [isBagOpen, setIsBagOpen] = useState<boolean>(false);
  const [isStoreManagerOpen, setIsStoreManagerOpen] = useState<boolean>(false);
  
  // Purchase state: Unlocked ONLY with verified activation key or Gumroad license
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => !licenseService.isUnlocked());
  const [isDemoLimitOpen, setIsDemoLimitOpen] = useState<boolean>(false);

  // Active child profile state
  const [activeProfile, setActiveProfile] = useState<ChildProfile>(() => storageService.getActiveProfile());

  // Modal states
  const [isParentGateOpen, setIsParentGateOpen] = useState(false);
  const [isParentDashboardOpen, setIsParentDashboardOpen] = useState(false);
  const [isDirectoryOpen, setIsDirectoryOpen] = useState(false);
  const [isStickerBookOpen, setIsStickerBookOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState<boolean>(initialLocation.openUnlockModal);
  const [initialLicenseKey, setInitialLicenseKey] = useState<string>('');
  const [initialLicenseError, setInitialLicenseError] = useState<string | null>(null);

  // PWA Offline and Install Hook
  const {
    isOnline,
    isStandalone,
    canInstallPrompt,
    isIOS,
    isAndroid,
    promptInstall,
    showIOSInstructions,
    closeIOSInstructions,
  } = usePWA();

  // Sound state synced with soundEngine persisted mute
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.getMuted());
  const [roomColourId, setRoomColourId] = useState<RoomColourId>(() => getSavedRoomColourId());

  useEffect(() => {
    return soundEngine.subscribeMute(setIsMuted);
  }, []);

  useEffect(() => {
    const syncRoomColour = (e: Event) => {
      const custom = e as CustomEvent<RoomColourId>;
      setRoomColourId(custom.detail || getSavedRoomColourId());
    };
    window.addEventListener(ROOM_COLOUR_CHANGE_EVENT, syncRoomColour);
    return () => window.removeEventListener(ROOM_COLOUR_CHANGE_EVENT, syncRoomColour);
  }, []);

  const activeRoomTheme = getRoomColourTheme(roomColourId);

  /**
   * Multi-page URL Navigation helper synced with History API
   */
  const navigateTo = (targetRoute: AppRoute, param?: string) => {
    let resolvedParam = param || selectedWorldId;
    if (targetRoute === 'store_product') {
      resolvedParam = param || selectedProductSlug;
      if (param) setSelectedProductSlug(param);
    } else if (targetRoute === 'blog_post') {
      resolvedParam = param || selectedBlogPostSlug;
      if (param) setSelectedBlogPostSlug(param);
    } else if (param) {
      setSelectedWorldId(param);
    }

    setRoute(targetRoute);

    if (!['world_map', 'world_detail_game', 'game'].includes(targetRoute)) {
      const targetPath = getRoutePath(targetRoute, resolvedParam);
      if (window.location.pathname !== targetPath) {
        try {
          window.history.pushState({ route: targetRoute, param: resolvedParam }, '', targetPath);
        } catch {}
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  // Browser Back/Forward button synchronization
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseInitialLocation();
      setSelectedWorldId(parsed.worldId);
      setSelectedProductSlug(parsed.productSlug);
      if (parsed.selectedBlogPostSlug) {
        setSelectedBlogPostSlug(parsed.selectedBlogPostSlug);
      }
      setRoute(parsed.route);
      setIsLicenseModalOpen(parsed.openUnlockModal);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  /**
   * DIRECT ACCESS & LICENSE UNLOCKING
   * Detects URL parameters like ?license=XXXX or ?unlock=true or ?mode=game or /activate
   */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.toLowerCase();
    const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    const licenseParam = params.get('license');
    const directGameMode = params.get('mode') === 'game' || params.get('play') === 'true' || hash.includes('game') || hash.includes('play');
    const pageParam = (params.get('page') || params.get('mode') || '').toLowerCase();

    // Auto-verify License Key from URL if provided (?license=XXXXX or ?page=activate&license=XXXXX)
    if (licenseParam) {
      setInitialLicenseKey(licenseParam);
      licenseService.verifyGumroadLicense(licenseParam).then((res) => {
        if (res.success) {
          setIsDemoMode(false);
          setIsLicenseModalOpen(false);
          setInitialLicenseError(null);
          setRoute('world_map');
          if (typeof window !== 'undefined') {
            try {
              window.history.replaceState({ route: 'world_map' }, '', '/?mode=game');
            } catch {}
          }
          soundEngine.playVictory();
        } else {
          setInitialLicenseError(res.message || 'License key not recognized for Wonder World Kids.');
          setIsLicenseModalOpen(true);
        }
      });
      return;
    }

    const wantsUnlockModal =
      pathname === '/activate' ||
      pageParam === 'activate' ||
      params.get('unlock') === 'true' ||
      params.has('license') ||
      hash.includes('activate') ||
      hash.includes('unlock');

    if (wantsUnlockModal) {
      setIsLicenseModalOpen(true);
      return;
    }

    if (pageParam === 'my_games' || hash.includes('my_games')) {
      setRoute('my_games');
      return;
    }

    if (directGameMode) {
      try {
        localStorage.setItem('wwk_view_preference', 'app_only');
      } catch {
        // Ignore storage errors
      }
      setRoute('world_map');
    }
  }, []);

  // Dynamic Page Title, Meta Description, OpenGraph & JSON-LD Sync
  useEffect(() => {
    const slugOrParam =
      route === 'store_product'
        ? selectedProductSlug
        : route === 'blog_post'
        ? selectedBlogPostSlug
        : selectedWorldId;
    applyRouteSEO(route, slugOrParam);
  }, [route, selectedWorldId, selectedProductSlug, selectedBlogPostSlug]);

  // Store & Shopping Bag Helpers
  const activeStoreProducts = storeProducts.filter((p) => p.status === 'active');
  const bagItems = activeStoreProducts.filter((p) => bagIds.includes(p.id));

  const handleToggleBagItem = (productId: string) => {
    setBagIds((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      saveBagIds(next);
      return next;
    });
  };

  const handleRemoveBagItem = (productId: string) => {
    setBagIds((prev) => {
      const next = prev.filter((id) => id !== productId);
      saveBagIds(next);
      return next;
    });
  };

  const handleClearBag = () => {
    setBagIds([]);
    saveBagIds([]);
  };

  const handleViewStoreProduct = (slug: string) => {
    navigateTo('store_product', slug);
  };

  const handleSaveStoreProduct = (product: StoreProduct) => {
    setStoreProducts(upsertStoreProduct(product));
  };

  const handleToggleStoreProductStatus = (productId: string) => {
    setStoreProducts(toggleStoreProductStatus(productId));
  };

  const handleDeleteStoreProduct = (productId: string) => {
    setStoreProducts(deleteCustomStoreProduct(productId));
    handleRemoveBagItem(productId);
  };

  const handleResetStoreDefaults = () => {
    setStoreProducts(resetStoreCatalog());
  };

  const refreshActiveProfile = () => {
    setActiveProfile(storageService.getActiveProfile());
  };

  /**
   * NUCLEAR RESET: Strictly clears all internal play state.
   * Called when exiting a demo or returning to the website home to ensure
   * no accidental entry or state-leak into the premium game suite.
   */
  const resetAppPlayState = () => {
    setActiveGameId('game_dino_addition');
    setSelectedGameLevel(1);
    setSelectedWorldId('world_math');
    setIsDemoLimitOpen(false);
    setIsDirectoryOpen(false);
    setIsStickerBookOpen(false);
    setIsParentGateOpen(false);
    setIsParentDashboardOpen(false);
  };

  // Helper to launch game app (evaluates purchase status)
  const handleEnterGameApp = (targetRoute: AppRoute = 'world_map', worldId?: string) => {
    const hasPaid = licenseService.isUnlocked();
    setIsDemoMode(!hasPaid);
    
    // Always allow entry to maps/games, but the Demo Mode state handles the gating.
    if (worldId) setSelectedWorldId(worldId);
    setRoute(targetRoute);
  };

  const handleLaunchGame = (gameId: string, level: number = 1) => {
    // If in demo mode, restrict to 2 allowed demo games per world and level 1 & 2 only
    if (isDemoMode) {
      if (!isGameAllowedInDemo(gameId) || !isLevelAllowedInDemo(level)) {
        setIsDemoLimitOpen(true);
        return;
      }
    }

    const meta = MINI_GAMES_MATRIX.find(g => g.id === gameId);
    if (meta) {
      setSelectedWorldId(meta.worldId);
    }
    setActiveGameId(gameId);
    setSelectedGameLevel(Math.min(5, Math.max(1, level)) as 1 | 2 | 3 | 4 | 5);
    setRoute('game');
  };

  const handleLaunchDemoMode = (gameId: string = 'game_dino_addition') => {
    const hasPaid = licenseService.isUnlocked();
    setIsDemoMode(!hasPaid);
    if (!hasPaid && !isGameAllowedInDemo(gameId)) {
      setIsDemoLimitOpen(true);
      return;
    }
    setActiveGameId(gameId);
    setSelectedGameLevel(1);
    const meta = MINI_GAMES_MATRIX.find(g => g.id === gameId);
    if (meta) setSelectedWorldId(meta.worldId);
    setRoute('game');
  };

  const handleNextGameSequence = (fromLevel?: number) => {
    if (isDemoMode) {
      const effectiveLevel = fromLevel ?? selectedGameLevel;
      if (effectiveLevel === 1) {
        setSelectedGameLevel(2);
      } else {
        setIsDemoLimitOpen(true);
      }
      return;
    }

    const currentWorldGames = MINI_GAMES_MATRIX.filter(g => g.worldId === selectedWorldId);
    const currentIndex = currentWorldGames.findIndex(g => g.id === activeGameId);
    if (currentIndex !== -1 && currentIndex < currentWorldGames.length - 1) {
      setActiveGameId(currentWorldGames[currentIndex + 1].id);
      setSelectedGameLevel(1);
    } else {
      soundEngine.playVictory();
      setRoute('world_detail_game');
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    soundEngine.setMuted(nextMuted);
    setIsMuted(nextMuted);
  };

  const handleBackToWebsite = () => {
    try {
      localStorage.removeItem('wwk_view_preference');
    } catch {
      // Ignore storage errors
    }
    resetAppPlayState();
    navigateTo('home');
  };

  const handleBackAction = (isHomeAction: boolean = false) => {
    let isAppOnly = false;
    try {
      isAppOnly = typeof localStorage !== 'undefined' && localStorage.getItem('wwk_view_preference') === 'app_only';
    } catch {
      isAppOnly = false;
    }

    // In demo mode (unless standalone/app-only), home action returns to website; otherwise navigate inside the game hub
    if (isDemoMode && !isAppOnly && isHomeAction) {
      handleBackToWebsite();
    } else {
      setRoute(isHomeAction ? 'world_map' : 'world_detail_game');
    }
  };

  // Helper to determine if we are inside the interactive game app or website
  const isInGameApp = ['world_map', 'world_detail_game', 'game'].includes(route);

  // Centralized Navigation Guard for Demo State Separation
  useEffect(() => {
    const hasPaid = licenseService.isUnlocked();
    
    // Strictly keep isDemoMode state in sync with license status
    if (isDemoMode === hasPaid) {
      setIsDemoMode(!hasPaid);
    }
    
    // Safety redirect: If someone somehow lands on a game route while having paid=false and it's NOT a demo action,
    // (This is a fallback, but the explicit back buttons are the primary fix).
  }, [route, isInGameApp, isDemoMode]);

  return (
    <WorldThemeProvider>
      <ThemeSyncEffect worldId={selectedWorldId} />

      {isDemoMode && isInGameApp && (
        <DemoHeaderBar
          onReturnToWebsite={handleBackToWebsite}
          onUnlockFull={() => navigateTo('pricing')}
          onOpenLicenseModal={() => setIsLicenseModalOpen(true)}
        />
      )}

      {isInGameApp ? (
        <DeviceFrameWrapper
          currentView={route === 'world_map' ? 'world_map' : route === 'world_detail_game' ? 'world_detail' : 'game'}
          onNavigateHome={() => handleBackAction(true)}
          onNavigateWorld={() => handleBackAction(false)}
          onReturnToWebsite={handleBackToWebsite}
          onOpenParentGate={() => setIsParentGateOpen(true)}
          onOpenDirectory={() => {
            if (isDemoMode) {
              setIsDemoLimitOpen(true);
            } else {
              setIsDirectoryOpen(true);
            }
          }}
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          childAvatar={activeProfile.avatar}
          childName={activeProfile.name}
          childAge={activeProfile.age}
          isOnline={isOnline}
          isStandalone={isStandalone}
          isDemoMode={isDemoMode}
        >
          <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center font-fun font-bold text-sm text-sky-700">Loading Wonder World...</div>}>
            {route === 'world_map' && (
              <WorldMap
                activeProfileId={activeProfile.id}
                onSelectWorld={(wId) => {
                  setSelectedWorldId(wId);
                  setRoute('world_detail_game');
                }}
                onOpenDirectory={() => {
                  if (!licenseService.isUnlocked()) {
                    setIsDemoLimitOpen(true);
                  } else {
                    setIsDirectoryOpen(true);
                  }
                }}
                onOpenStickerBook={() => {
                  if (!licenseService.isUnlocked()) {
                    setIsDemoLimitOpen(true);
                  } else {
                    setIsStickerBookOpen(true);
                  }
                }}
              />
            )}

            {route === 'world_detail_game' && (
              <WorldDetailView
                worldId={selectedWorldId}
                activeProfileId={activeProfile.id}
                onBackToMap={() => handleBackAction(true)}
                onLaunchGameLevel={(gameId, level) => handleLaunchGame(gameId, level)}
                isDemoMode={isDemoMode}
                onShowDemoLimit={() => setIsDemoLimitOpen(true)}
              />
            )}

            {route === 'game' && (
              <div className="w-full h-full">
              {activeGameId === 'game_dino_addition' && (
                <DinoAdditionGame
                  key={`dino_${selectedGameLevel}`}
                  ageGroup={activeProfile.ageGroup}
                  activeProfileId={activeProfile.id}
                  initialLevel={selectedGameLevel}
                  onHome={() => handleBackAction(true)}
                  onBackToWorld={() => handleBackAction(false)}
                  onNextGame={handleNextGameSequence}
                  onShowDemoLimit={() => setIsDemoLimitOpen(true)}
                  isMuted={isMuted}
                  onToggleMute={toggleMute}
                  isDemoMode={isDemoMode}
                />
              )}

              {activeGameId === 'word_builder_bee' && (
                <WordBuilderBee
                  key={`wordbee_${selectedGameLevel}`}
                  ageGroup={activeProfile.ageGroup}
                  activeProfileId={activeProfile.id}
                  initialLevel={selectedGameLevel}
                  onHome={() => handleBackAction(true)}
                  onBackToWorld={() => handleBackAction(false)}
                  onNextGame={handleNextGameSequence}
                  onShowDemoLimit={() => setIsDemoLimitOpen(true)}
                  isMuted={isMuted}
                  onToggleMute={toggleMute}
                  isDemoMode={isDemoMode}
                />
              )}

              {activeGameId === 'game_word_builder_bee' && (
                <WordBuilderBee
                  key={`wordbee_${selectedGameLevel}`}
                  ageGroup={activeProfile.ageGroup}
                  activeProfileId={activeProfile.id}
                  initialLevel={selectedGameLevel}
                  onHome={() => handleBackAction(true)}
                  onBackToWorld={() => handleBackAction(false)}
                  onNextGame={handleNextGameSequence}
                  onShowDemoLimit={() => setIsDemoLimitOpen(true)}
                  isMuted={isMuted}
                  onToggleMute={toggleMute}
                  isDemoMode={isDemoMode}
                />
              )}

              {activeGameId === 'game_continent_jigsaw' && (
                <ContinentJigsaw
                  key={`jigsaw_${selectedGameLevel}`}
                  ageGroup={activeProfile.ageGroup}
                  activeProfileId={activeProfile.id}
                  initialLevel={selectedGameLevel}
                  onHome={() => handleBackAction(true)}
                  onBackToWorld={() => handleBackAction(false)}
                  onNextGame={handleNextGameSequence}
                  onShowDemoLimit={() => setIsDemoLimitOpen(true)}
                  isMuted={isMuted}
                  onToggleMute={toggleMute}
                  isDemoMode={isDemoMode}
                />
              )}

              {activeGameId === 'game_animal_sound_memory' && (
                <AnimalSoundMemory
                  key={`animalsound_${selectedGameLevel}`}
                  ageGroup={activeProfile.ageGroup}
                  activeProfileId={activeProfile.id}
                  initialLevel={selectedGameLevel}
                  onHome={() => handleBackAction(true)}
                  onBackToWorld={() => handleBackAction(false)}
                  onNextGame={handleNextGameSequence}
                  onShowDemoLimit={() => setIsDemoLimitOpen(true)}
                  isMuted={isMuted}
                  onToggleMute={toggleMute}
                  isDemoMode={isDemoMode}
                />
              )}

              {activeGameId === 'game_color_shadow_match' && (
                <ColorShadowMatch
                  key={`colorshadow_${selectedGameLevel}`}
                  ageGroup={activeProfile.ageGroup}
                  activeProfileId={activeProfile.id}
                  initialLevel={selectedGameLevel}
                  onHome={() => handleBackAction(true)}
                  onBackToWorld={() => handleBackAction(false)}
                  onNextGame={handleNextGameSequence}
                  onShowDemoLimit={() => setIsDemoLimitOpen(true)}
                  isMuted={isMuted}
                  onToggleMute={toggleMute}
                  isDemoMode={isDemoMode}
                />
              )}

              {activeGameId === 'game_shape_sorter_express' && (
                <ShapeSorterGame
                  key={`shapesorter_${selectedGameLevel}`}
                  ageGroup={activeProfile.ageGroup}
                  activeProfileId={activeProfile.id}
                  initialLevel={selectedGameLevel}
                  onHome={() => handleBackAction(true)}
                  onBackToWorld={() => handleBackAction(false)}
                  onNextGame={handleNextGameSequence}
                  onShowDemoLimit={() => setIsDemoLimitOpen(true)}
                  isMuted={isMuted}
                  onToggleMute={toggleMute}
                  isDemoMode={isDemoMode}
                />
              )}

              {![
                'game_dino_addition',
                'game_word_builder_bee',
                'word_builder_bee',
                'game_continent_jigsaw',
                'game_animal_sound_memory',
                'game_color_shadow_match',
                'game_shape_sorter_express'
              ].includes(activeGameId) && (
                <UniversalMiniGameRunner
                  key={`${activeGameId}_${selectedGameLevel}`}
                  gameId={activeGameId}
                  ageGroup={activeProfile.ageGroup}
                  activeProfileId={activeProfile.id}
                  initialLevel={selectedGameLevel}
                  onHome={() => handleBackAction(true)}
                  onBackToWorld={() => handleBackAction(false)}
                  onNextGame={handleNextGameSequence}
                  onShowDemoLimit={() => setIsDemoLimitOpen(true)}
                  isMuted={isMuted}
                  onToggleMute={toggleMute}
                  onGetFullVersion={() => navigateTo('pricing')}
                  onOpenKeyModal={() => setIsLicenseModalOpen(true)}
                  isDemoMode={isDemoMode}
                />
              )}
              </div>
            )}
          </Suspense>
        </DeviceFrameWrapper>
      ) : (
        <div className={`min-h-screen flex flex-col ${activeRoomTheme.pageBgClass} text-slate-900 transition-colors duration-300`}>
          <Navbar
            currentRoute={route}
            onNavigate={(newRoute) => navigateTo(newRoute as AppRoute)}
            onEnterGame={() => handleEnterGameApp('world_map')}
            bagCount={bagItems.length}
            onOpenBag={() => setIsBagOpen(true)}
          />

          <main className="flex-1">
            <Suspense fallback={<div className="min-h-[55vh] flex items-center justify-center font-fun font-bold text-sm text-sky-700">Loading page...</div>}>
            {route === 'home' && (
              <HomePage
                onNavigate={(r, wId) => navigateTo(r as AppRoute, wId)}
                onEnterGame={() => handleEnterGameApp('world_map')}
                onOpenLicenseModal={() => setIsLicenseModalOpen(true)}
                onLaunchDemoGame={(gameId) => handleLaunchDemoMode(gameId)}
                storeProducts={activeStoreProducts}
                allStoreProducts={storeProducts}
                bagIds={bagIds}
                onToggleBagItem={handleToggleBagItem}
                onOpenBag={() => setIsBagOpen(true)}
                onViewProduct={handleViewStoreProduct}
                onOpenStoreManager={() => setIsStoreManagerOpen(true)}
              />
            )}
            {route === 'store' && (
              <StorePage
                products={activeStoreProducts}
                allProductsWithInactive={storeProducts}
                bagIds={bagIds}
                onToggleBagItem={handleToggleBagItem}
                onOpenBag={() => setIsBagOpen(true)}
                onViewProduct={handleViewStoreProduct}
                onNavigate={(r, wId) => navigateTo(r as AppRoute, wId)}
                onOpenManager={() => setIsStoreManagerOpen(true)}
              />
            )}
            {route === 'store_product' && (
              <ProductDetailPage
                product={activeStoreProducts.find(
                  (p) => p.slug.toLowerCase() === selectedProductSlug.toLowerCase()
                )}
                relatedProducts={activeStoreProducts.filter(
                  (p) => p.slug.toLowerCase() !== selectedProductSlug.toLowerCase()
                )}
                bagIds={bagIds}
                onToggleBagItem={handleToggleBagItem}
                onOpenBag={() => setIsBagOpen(true)}
                onViewProduct={handleViewStoreProduct}
                onNavigate={(r, wId) => navigateTo(r as AppRoute, wId)}
              />
            )}
            {route === 'worlds' && (
              <ExploreWorldsPage
                onNavigate={(r, wId) => navigateTo(r as AppRoute, wId)}
                onEnterGame={() => handleEnterGameApp('world_map')}
              />
            )}
            {route === 'world_detail' && (
              <WorldDetailPage
                worldId={selectedWorldId}
                onNavigate={(r, wId) => navigateTo(r as AppRoute, wId)}
                onEnterGame={() => handleEnterGameApp('world_detail_game', selectedWorldId)}
              />
            )}
            {route === 'demo' && (
              <FreeDemoPage
                onEnterGame={() => handleEnterGameApp('world_map')}
                onLaunchDemoGame={(gameId) => handleLaunchDemoMode(gameId)}
                onNavigate={(r) => {
                  if (r === 'home') handleBackToWebsite();
                  else navigateTo(r as AppRoute);
                }}
                onOpenLicenseModal={() => setIsLicenseModalOpen(true)}
              />
            )}
            {route === 'pricing' && (
              <PricingPage
                onNavigate={(r) => navigateTo(r as AppRoute)}
                onUnlockSuccess={() => {
                  setIsDemoMode(false);
                }}
                onOpenLicenseModal={() => setIsLicenseModalOpen(true)}
              />
            )}
            {route === 'success' && (
              <PurchaseSuccessPage
                onNavigate={(r) => {
                  resetAppPlayState();
                  navigateTo(r as AppRoute);
                }}
                onEnterGame={() => handleEnterGameApp('world_map')}
              />
            )}
            {route === 'my_games' && (
              <MyPurchasedGamesPage
                onNavigate={(r) => {
                  resetAppPlayState();
                  navigateTo(r as AppRoute);
                }}
                onEnterGame={() => handleEnterGameApp('world_map')}
                onUnlockSuccess={() => setIsDemoMode(false)}
              />
            )}
            {route === 'downloads' && (
              <DownloadInstructionsPage
                onNavigate={(r) => {
                  resetAppPlayState();
                  navigateTo(r as AppRoute);
                }}
                onEnterGame={() => handleEnterGameApp('world_map')}
              />
            )}
            {route === 'parents' && (
              <ParentInfoPage
                onNavigate={(r) => {
                  resetAppPlayState();
                  navigateTo(r as AppRoute);
                }}
              />
            )}
            {route === 'about' && (
              <AboutPage
                onNavigate={(r, wId) => {
                  resetAppPlayState();
                  navigateTo(r as AppRoute, wId);
                }}
                onEnterGame={() => handleEnterGameApp('world_map')}
              />
            )}
            {route === 'faq' && (
              <FAQPage onNavigate={(r) => {
                resetAppPlayState();
                navigateTo(r as AppRoute);
              }} />
            )}
            {route === 'privacy' && (
              <PrivacyPolicyPage
                onNavigate={(r) => {
                  resetAppPlayState();
                  navigateTo(r as AppRoute);
                }}
              />
            )}
            {route === 'blog' && (
              <BlogIndexPage
                onNavigate={(r, slug) => {
                  resetAppPlayState();
                  navigateTo(r as AppRoute, slug);
                }}
              />
            )}
            {route === 'blog_post' && (
              <BlogPostPage
                post={getAllBlogPosts().find((p) => p.slug === selectedBlogPostSlug || p.id === selectedBlogPostSlug)}
                onNavigate={(r, slug) => {
                  resetAppPlayState();
                  navigateTo(r as AppRoute, slug);
                }}
              />
            )}
            {route === 'contact' && (
              <ContactSupportPage
                onNavigate={(r) => {
                  resetAppPlayState();
                  navigateTo(r as AppRoute);
                }}
              />
            )}
            </Suspense>
          </main>

          <Footer onNavigate={(r, slug) => navigateTo(r as AppRoute, slug)} />
        </div>
      )}

      {/* Modals */}
      <DemoLimitModal
        isOpen={isDemoLimitOpen}
        onClose={() => setIsDemoLimitOpen(false)}
        onUnlockFull={() => {
          setIsDemoLimitOpen(false);
          navigateTo('pricing');
        }}
        onReturnToWebsite={() => {
          setIsDemoLimitOpen(false);
          navigateTo('home');
        }}
        onOpenLicenseModal={() => {
          setIsDemoLimitOpen(false);
          setIsLicenseModalOpen(true);
        }}
      />

      <ParentGateModal
        isOpen={isParentGateOpen}
        onSuccess={() => {
          setIsParentGateOpen(false);
          setIsParentDashboardOpen(true);
        }}
        onCancel={() => setIsParentGateOpen(false)}
      />

      <Suspense fallback={null}>
        {isParentDashboardOpen && (
          <ParentDashboard
            isOpen={isParentDashboardOpen}
            onClose={() => setIsParentDashboardOpen(false)}
            onProfileSwitched={refreshActiveProfile}
            onOpenInstallModal={() => setIsInstallModalOpen(true)}
            onNativeInstall={promptInstall}
            canNativeInstall={canInstallPrompt}
          />
        )}

        {isDirectoryOpen && (
          <GameDirectoryModal
            isOpen={isDirectoryOpen}
            onClose={() => setIsDirectoryOpen(false)}
            onLaunchGame={handleLaunchGame}
            isDemoMode={isDemoMode}
          />
        )}

        {isStickerBookOpen && (
          <StickerBookModal
            isOpen={isStickerBookOpen}
            activeProfileId={activeProfile.id}
            onClose={() => setIsStickerBookOpen(false)}
          />
        )}

        {(isInstallModalOpen || showIOSInstructions) && (
          <PWAInstallModal
            isOpen={isInstallModalOpen || showIOSInstructions}
            onClose={() => {
              setIsInstallModalOpen(false);
              closeIOSInstructions();
            }}
            onNativeInstall={promptInstall}
            canInstallNative={canInstallPrompt}
            isIOS={isIOS}
            isAndroid={isAndroid}
            isStandalone={isStandalone}
            isUnlocked={!isDemoMode}
            onOpenLicenseModal={() => {
              setIsInstallModalOpen(false);
              closeIOSInstructions();
              setIsLicenseModalOpen(true);
            }}
          />
        )}
      </Suspense>

      <LicenseVerificationModal
        isOpen={isLicenseModalOpen}
        initialKey={initialLicenseKey}
        initialError={initialLicenseError}
        onClose={() => {
          setIsLicenseModalOpen(false);
          setInitialLicenseError(null);
          if (typeof window !== 'undefined') {
            const searchParams = new URLSearchParams(window.location.search);
            if (
              window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/activate' ||
              searchParams.get('page')?.toLowerCase() === 'activate' ||
              searchParams.get('unlock') === 'true'
            ) {
              try {
                window.history.replaceState({ route }, '', getRoutePath(route, selectedWorldId));
              } catch {}
            }
          }
        }}
        onSuccess={() => {
          setIsLicenseModalOpen(false);
          setInitialLicenseError(null);
          setIsDemoMode(false);
          setRoute('world_map');
          if (typeof window !== 'undefined') {
            try {
              window.history.replaceState({ route: 'world_map' }, '', '/?mode=game');
            } catch {}
          }
        }}
      />

      <Suspense fallback={null}>
        {isBagOpen && (
          <StoreCartDrawer
            isOpen={isBagOpen}
            onClose={() => setIsBagOpen(false)}
            items={bagItems}
            onRemoveItem={handleRemoveBagItem}
            onClearBag={handleClearBag}
            onViewProduct={(slug) => {
              setIsBagOpen(false);
              handleViewStoreProduct(slug);
            }}
          />
        )}

        {isStoreManagerOpen && (
          <StoreProductManagerModal
            isOpen={isStoreManagerOpen}
            onClose={() => setIsStoreManagerOpen(false)}
            products={storeProducts}
            onSaveProduct={handleSaveStoreProduct}
            onToggleStatus={handleToggleStoreProductStatus}
            onDeleteProduct={handleDeleteStoreProduct}
            onResetDefaults={handleResetStoreDefaults}
          />
        )}
      </Suspense>
    </WorldThemeProvider>
  );
}
