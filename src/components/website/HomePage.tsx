/**
 * Wonder World Kids Website - Clean Structured Homepage
 * Structure:
 * 1. Focused Split Hero + Synced Real Game Preview
 * 2. Explore Our 5 Wonder Worlds & Printable Books
 * 3. Structured E-Commerce Storefront
 * 4. Parent Trust & Lifetime Access Band
 */

import React, { useEffect, useState } from 'react';
import {
  Play,
  Compass,
  Shield,
  ChevronRight,
  Lock,
  Globe,
  KeyRound,
  ShoppingBag,
  BookOpen,
} from 'lucide-react';
import { WORLDS, MINI_GAMES_MATRIX } from '../../data/gameMatrix';
import {
  StoreProduct,
  getStoreProducts,
  ORIGINAL_GAME_SCREENSHOTS,
} from '../../data/storeCatalog';
import {
  ROOM_COLOUR_CHANGE_EVENT,
  RoomColourId,
  getRoomColourTheme,
  getSavedRoomColourId,
} from '../../data/roomThemes';
import { WonderWorld3DSimulator, WONDER_3D_DIVE_EVENT } from './WonderWorld3DSimulator';
import { SimulatorFocusId } from '../../engine/wonderWorld3DScene';
import { ParentsAndKidsSection } from './ParentsAndKidsSection';
import { StoreSection } from './StoreSection';
import { WorldEmblem } from './WorldEmblem';
import { soundEngine } from '../../services/soundEngine';
import { getRoutePath } from '../../services/seoManager';

interface HomePageProps {
  onNavigate: (route: string, worldId?: string) => void;
  onEnterGame: () => void;
  onOpenLicenseModal?: () => void;
  onLaunchDemoGame?: (gameId: string) => void;
  storeProducts?: StoreProduct[];
  allStoreProducts?: StoreProduct[];
  bagIds?: string[];
  onToggleBagItem?: (productId: string) => void;
  onOpenBag?: () => void;
  onViewProduct?: (slug: string) => void;
  onOpenStoreManager?: () => void;
}

const WORLD_CARD_PALETTES = [
  {
    surface: 'bg-sky-50 border-sky-200 hover:border-sky-400',
    accentText: 'text-sky-950',
    tagText: 'text-sky-700',
    cta: 'text-sky-700 hover:text-sky-950',
  },
  {
    surface: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400',
    accentText: 'text-emerald-950',
    tagText: 'text-emerald-700',
    cta: 'text-emerald-700 hover:text-emerald-950',
  },
  {
    surface: 'bg-amber-50 border-amber-200 hover:border-amber-400',
    accentText: 'text-amber-950',
    tagText: 'text-amber-800',
    cta: 'text-amber-800 hover:text-amber-950',
  },
  {
    surface: 'bg-rose-50 border-rose-200 hover:border-rose-400',
    accentText: 'text-rose-950',
    tagText: 'text-rose-700',
    cta: 'text-rose-700 hover:text-rose-950',
  },
  {
    surface: 'bg-violet-50 border-violet-200 hover:border-violet-400',
    accentText: 'text-violet-950',
    tagText: 'text-violet-700',
    cta: 'text-violet-700 hover:text-violet-950',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenLicenseModal,
  onLaunchDemoGame,
  storeProducts,
  allStoreProducts,
  bagIds = [],
  onToggleBagItem = () => {},
  onOpenBag = () => {},
  onViewProduct,
  onOpenStoreManager = () => {},
}) => {
  const [selectedHeroIdx, setSelectedHeroIdx] = useState(0);
  const [roomColourId, setRoomColourId] = useState<RoomColourId>(() => getSavedRoomColourId());

  useEffect(() => {
    const syncRoomColour = (e: Event) => {
      const custom = e as CustomEvent<RoomColourId>;
      setRoomColourId(custom.detail || getSavedRoomColourId());
    };
    window.addEventListener(ROOM_COLOUR_CHANGE_EVENT, syncRoomColour);
    return () => window.removeEventListener(ROOM_COLOUR_CHANGE_EVENT, syncRoomColour);
  }, []);

  const activeRoomTheme = getRoomColourTheme(roomColourId);

  const resolvedProducts = storeProducts || getStoreProducts(false);
  const resolvedAllProducts = allStoreProducts || getStoreProducts(true);
  const printableBooks = resolvedProducts.filter((p) => p.category !== 'Learning Games');
  const heroGameScreenshots = ORIGINAL_GAME_SCREENSHOTS.filter(
    (shot) =>
      shot.label !== 'Official App Badge' &&
      !shot.src.includes('1793523005352_538c3f3a') &&
      !shot.src.includes('pwa-512x512')
  );
  const activeHeroShot = heroGameScreenshots[selectedHeroIdx] || heroGameScreenshots[0];

  const handleAnchorNav = (e: React.MouseEvent, route: string, worldId?: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      soundEngine.playPop();
      onNavigate(route, worldId);
    }
  };

  return (
    <div className={`flex flex-col min-h-screen ${activeRoomTheme.pageBgClass} text-[#0F294A] font-body selection:bg-amber-300 selection:text-amber-950 transition-colors duration-300`}>
      {/* 1. Clean Focused Hero + Real Game Preview */}
      <section className={`relative ${activeRoomTheme.heroBgClass} border-b border-sky-200 py-7 sm:py-14 lg:py-18 px-4 sm:px-8 transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
            {/* Left Hero Headline & CTAs */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-[11px] sm:text-sm font-bold font-fun uppercase tracking-wider text-sky-700 mb-2 sm:mb-3">
                Early Learning Games &amp; Printable Books · Ages 3–8
              </p>

              <h1 className="text-[1.75rem] sm:text-5xl lg:text-[3.35rem] font-black font-fun tracking-tight text-[#0F294A] leading-[1.14] mb-3.5 sm:mb-5 text-balance">
                Interactive{' '}
                <span className="text-amber-600">Learning Games</span>, Colouring Books &amp;{' '}
                <span className="text-rose-600">5 Discovery Worlds</span>
              </h1>

              <p className="text-sm sm:text-lg text-slate-700 font-medium max-w-2xl mb-5 sm:mb-7 leading-relaxed">
                Calm, ad-free early education for preschool and kids aged 3–5 through Grade 2—combining 45 offline learning games across maths, phonics, geography, science and logic with screen-free printable PDF workbooks.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 mb-5 sm:mb-7">
                <a
                  href={getRoutePath('demo')}
                  onClick={(e) => handleAnchorNav(e, 'demo')}
                  className="px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl bg-gradient-to-b from-emerald-400 via-emerald-500 to-green-600 hover:from-emerald-300 hover:to-green-500 text-white font-fun font-black text-sm sm:text-base shadow-[0_3px_0_#15803d] active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap border border-emerald-300/60"
                >
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                  <span>Try Free Demo</span>
                </a>

                <a
                  href={getRoutePath('store')}
                  onClick={(e) => handleAnchorNav(e, 'store')}
                  className="px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-amber-950 font-fun font-black text-sm sm:text-base shadow-[0_3px_0_#d97706] active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap border border-amber-200"
                >
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Browse Store</span>
                </a>

                <a
                  href={getRoutePath('worlds')}
                  onClick={(e) => handleAnchorNav(e, 'worlds')}
                  className="px-5 py-3 sm:py-3.5 rounded-2xl bg-white hover:bg-sky-50 text-[#0F294A] font-fun font-bold text-sm sm:text-base border-2 border-sky-200 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                >
                  <Compass className="w-4 h-4 text-sky-600" />
                  <span>Explore 5 Worlds</span>
                </a>
              </div>

              <div className="text-xs sm:text-sm font-semibold text-slate-600 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="tabular-nums">45 Offline Learning Games</span>
                <span aria-hidden="true">·</span>
                <span>Printable PDF Workbooks</span>
                <span aria-hidden="true">·</span>
                <span>100% Ad-Free &amp; Kid-Safe</span>
              </div>
            </div>

            {/* Right Interactive Showcase (Strictly synced game label + screenshot) */}
            <div className="lg:col-span-5">
              <div className="w-full rounded-2xl sm:rounded-3xl bg-white border-2 border-sky-200 shadow-md p-3 sm:p-5 flex flex-col gap-3 sm:gap-4">
                <div className="flex items-center justify-between gap-2 text-xs font-bold font-fun text-[#0F294A]">
                  <span className="truncate">Real Game Preview · {activeHeroShot.label}</span>
                  <a
                    href={getRoutePath('demo')}
                    onClick={(e) => handleAnchorNav(e, 'demo')}
                    className="text-emerald-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    Play Demo →
                  </a>
                </div>

                <div className="grid grid-cols-12 gap-2.5 sm:gap-3 items-stretch">
                  <div className="col-span-8 rounded-xl sm:rounded-2xl overflow-hidden bg-sky-50 border border-sky-200 flex items-center justify-center p-1 sm:p-1.5">
                    <img
                      src={activeHeroShot.src}
                      alt={activeHeroShot.alt}
                      fetchPriority="high"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-[220px] sm:h-[340px] object-contain rounded-lg sm:rounded-xl"
                    />
                  </div>

                  <div className="col-span-4 flex flex-col gap-1.5 sm:gap-2 justify-between">
                    {heroGameScreenshots.map((shot, idx) => {
                      const isSelected = idx === selectedHeroIdx;
                      return (
                        <button
                          key={shot.src}
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setSelectedHeroIdx(idx);
                          }}
                          className={`rounded-xl overflow-hidden border-2 transition cursor-pointer bg-sky-50 flex-1 flex flex-col items-center justify-center p-1 ${
                            isSelected
                              ? 'border-amber-400 ring-2 ring-amber-200'
                              : 'border-sky-100 hover:border-sky-300 opacity-85 hover:opacity-100'
                          }`}
                          aria-label={`Preview ${shot.label}`}
                          title={shot.label}
                        >
                          <img
                            src={shot.src}
                            alt={shot.alt}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-11 sm:h-16 object-cover object-top rounded-lg"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Open-World Interactive 3D Wonder Archipelago & Age Level Simulator */}
      <section
        id="wonder-world-3d"
        aria-labelledby="wonder-world-3d-heading"
        className="max-w-7xl mx-auto px-3.5 sm:px-8 pt-9 sm:pt-16 pb-3 sm:pb-4 w-full"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="max-w-2xl">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider font-fun mb-1 text-sky-700">
              Open-World 3D Island Explorer · Mirrors All 5 Game Worlds
            </p>
            <h2
              id="wonder-world-3d-heading"
              className="text-2xl sm:text-4xl font-black font-fun text-[#0F294A] tracking-tight text-balance"
            >
              Dive Into the 3D Wonder World Islands
            </h2>
            <p className="text-xs sm:text-base text-slate-600 mt-1.5 sm:mt-2 leading-relaxed">
              Orbit the archipelago or dive as Wonder Bunny to walk and drive across rainbow bridges, use the live Island Radar &amp; Next Star compass, chat with island keepers, build your cozy cottage, and switch ages 3–8 in real time.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                window.dispatchEvent(
                  new CustomEvent(WONDER_3D_DIVE_EVENT, {
                    detail: { worldId: 'overview', fullscreen: true },
                  })
                );
              }}
              className="px-4 py-2 rounded-xl bg-[#0F294A] hover:bg-sky-900 text-white font-fun font-bold text-xs sm:text-sm shadow-xs transition cursor-pointer whitespace-nowrap"
            >
              Open Full Screen 3D
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                window.dispatchEvent(new CustomEvent(WONDER_3D_DIVE_EVENT, { detail: 'world_math' }));
              }}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-fun font-black text-xs sm:text-sm border border-amber-500/40 shadow-xs transition cursor-pointer whitespace-nowrap"
            >
              Dive as Wonder Bunny →
            </button>
            <a
              href={getRoutePath('demo')}
              onClick={(e) => handleAnchorNav(e, 'demo')}
              className="inline-flex items-center gap-1.5 text-sm font-bold font-fun text-emerald-700 hover:text-emerald-900 whitespace-nowrap"
            >
              <span>Fullscreen Game Demo</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <WonderWorld3DSimulator
          onNavigate={onNavigate}
          onLaunchDemoGame={onLaunchDemoGame}
        />
      </section>

      {/* 3. Dedicated Parents & Kids Section */}
      <ParentsAndKidsSection
        storeProducts={resolvedProducts}
        onNavigate={onNavigate}
        onViewProduct={(slug) =>
          onViewProduct ? onViewProduct(slug) : onNavigate('store_product', slug)
        }
        onLaunchDemoGame={onLaunchDemoGame}
      />

      {/* 4. Explore the 5 Early Learning Worlds + Printable Books */}
      <section id="worlds" className="cv-section max-w-7xl mx-auto px-3.5 sm:px-8 py-10 sm:py-18 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider font-fun mb-1.5 text-sky-700">
              Early Learning Curriculum · Interactive Worlds &amp; Books
            </p>
            <h2 className="text-2xl sm:text-4xl font-black font-fun text-[#0F294A] tracking-tight text-balance">
              Explore Our 5 Wonder Worlds &amp; Printable Books
            </h2>
          </div>
          <a
            href={getRoutePath('worlds')}
            onClick={(e) => handleAnchorNav(e, 'worlds')}
            className="inline-flex items-center gap-1.5 text-sm font-bold font-fun text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0"
          >
            <span>See all 45 games</span>
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {WORLDS.map((world, idx) => {
            const theme = WORLD_CARD_PALETTES[idx % WORLD_CARD_PALETTES.length];
            const worldGames = MINI_GAMES_MATRIX.filter((g) => g.worldId === world.id).slice(0, 3);

            return (
              <a
                key={world.id}
                href={getRoutePath('world_detail', world.id)}
                onClick={(e) => handleAnchorNav(e, 'world_detail', world.id)}
                className={`rounded-3xl p-6 border-2 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-5 cursor-pointer group ${theme.surface}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <WorldEmblem worldId={world.id} size="md" />
                    <span className={`text-xs font-bold font-fun tabular-nums ${theme.tagText}`}>
                      World {idx + 1} · {world.gameCount} Games
                    </span>
                  </div>

                  <h3 className={`text-xl font-black font-fun mb-2 ${theme.accentText}`}>
                    {world.title}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed mb-4">
                    {world.description}
                  </p>

                  <div className="text-xs text-slate-600 font-semibold leading-relaxed">
                    Includes:{' '}
                    <span className="text-slate-800">
                      {worldGames.map((g) => g.title).join(' · ')}
                    </span>
                  </div>
                </div>

                <div className={`pt-4 border-t border-black/10 flex items-center justify-between gap-2 text-xs font-black font-fun ${theme.cta}`}>
                  <span className="inline-flex items-center gap-1">
                    <span>Explore {world.title}</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      soundEngine.playPop();
                      window.dispatchEvent(
                        new CustomEvent(WONDER_3D_DIVE_EVENT, {
                          detail: world.id as SimulatorFocusId,
                        })
                      );
                      document.getElementById('wonder-world-3d')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/90 hover:bg-white border border-black/10 text-[#0F294A] font-fun font-bold text-[11px] shadow-2xs transition cursor-pointer shrink-0"
                  >
                    Dive in 3D
                  </button>
                </div>
              </a>
            );
          })}

          {/* 6th Balanced Card: Printable Colouring & Activity Books Studio */}
          <a
            href={getRoutePath('store')}
            onClick={(e) => handleAnchorNav(e, 'store')}
            className="rounded-3xl p-6 border-2 border-teal-200 hover:border-teal-400 bg-teal-50 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-5 cursor-pointer group"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <WorldEmblem worldId="printables" size="md" />
                <span className="text-xs font-bold font-fun text-teal-800 tabular-nums">
                  {printableBooks.length} Printable Books
                </span>
              </div>

              <h3 className="text-xl font-black font-fun text-teal-950 mb-2">
                Printable Colouring &amp; Activity Books
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed mb-4">
                Screen-free creativity at home or in the classroom! Download instant printable PDF dinosaur colouring books, ABC workbooks, maths workbooks, and seasonal collections.
              </p>

              <div className="text-xs text-slate-600 font-semibold leading-relaxed">
                Includes:{' '}
                <span className="text-slate-800">
                  Dinosaur World · ABC Alphabet · Christmas Wonderland · My First Maths Adventure
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-black/10 flex items-center justify-between text-xs font-black font-fun text-teal-800 hover:text-teal-950">
              <span>Browse Digital Printables</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </a>
        </div>
      </section>

      {/* 3. Wonder World Kids Store – Structured E-Commerce Storefront */}
      <StoreSection
        products={resolvedProducts}
        allProductsWithInactive={resolvedAllProducts}
        bagIds={bagIds}
        onToggleBagItem={onToggleBagItem}
        onOpenBag={onOpenBag}
        onViewProduct={(slug) =>
          onViewProduct ? onViewProduct(slug) : onNavigate('store_product', slug)
        }
        onNavigate={onNavigate}
        onOpenManager={onOpenStoreManager}
        compactHeader={true}
      />

      {/* 4. Early Learning Promise & One-Time Family Unlock */}
      <section id="about" className="cv-section max-w-7xl mx-auto px-3.5 sm:px-8 py-10 sm:py-18 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border-2 border-sky-200 shadow-xs flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider font-fun mb-2 text-sky-700">
                Our Learning Priority
              </p>
              <h2 className="text-2xl sm:text-3xl font-black font-fun text-[#0F294A] mb-4">
                Built for Curious Kids. Trusted by Parents.
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-6">
                Wonder World Kids Learning puts genuine early childhood growth first. Whether children are counting dinosaurs on tablet play or colouring letters at the kitchen table with our printable books, every experience stays calm, encouraging, ad-free, and 100% private.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-sky-100">
              <div>
                <Shield className="w-6 h-6 text-emerald-600 mb-2" />
                <h3 className="font-fun font-bold text-sm text-[#0F294A] mb-1">Ad-Free &amp; Private</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Zero third-party ads or child data tracking inside games.
                </p>
              </div>
              <div>
                <Globe className="w-6 h-6 text-sky-600 mb-2" />
                <h3 className="font-fun font-bold text-sm text-[#0F294A] mb-1">100% Offline Play</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Works on flights, road trips, and Wi-Fi-free afternoons.
                </p>
              </div>
              <div>
                <BookOpen className="w-6 h-6 text-amber-600 mb-2" />
                <h3 className="font-fun font-bold text-sm text-[#0F294A] mb-1">Games + Printables</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Interactive 5-world app paired with printable PDF activity books.
                </p>
              </div>
            </div>
          </div>

          <div
            id="pricing"
            className="lg:col-span-5 bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-300 rounded-3xl p-8 sm:p-10 border-2 border-amber-200 shadow-sm text-amber-950 flex flex-col justify-between gap-6"
          >
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider font-fun text-amber-900 mb-2">
                <Lock className="w-4 h-4" />
                <span>One-Time Family License</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black font-fun text-amber-950 mb-3 text-balance">
                Unlock All 45 Games Across 5 Worlds
              </h2>
              <p className="text-sm font-semibold text-amber-950/90 leading-relaxed">
                Get full lifetime access to all 225 educational levels, sticker books, and offline install for a single $9 USD payment—no subscriptions.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-amber-950/15">
              <a
                href={getRoutePath('pricing')}
                onClick={(e) => handleAnchorNav(e, 'pricing')}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#0F294A] hover:bg-sky-900 text-white font-fun font-black text-sm sm:text-base shadow-sm flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>Unlock Full Access</span>
                <ChevronRight className="w-4 h-4" />
              </a>

              {onOpenLicenseModal && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onOpenLicenseModal();
                  }}
                  className="w-full py-3 px-5 rounded-2xl bg-white/90 hover:bg-white text-[#0F294A] font-fun font-bold text-sm border border-amber-500/40 flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <KeyRound className="w-4 h-4 text-sky-700" />
                  <span>Enter Activation Key</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
