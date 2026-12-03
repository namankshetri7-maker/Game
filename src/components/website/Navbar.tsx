/**
 * Wonder World Kids Learning Website Header / Navigation Bar
 * Clean 1-row 3-zone top bar: Home emblem | Single-row Nav Links | Uncrowded Action Cluster.
 */
import React, { useEffect, useState } from 'react';
import { BrandLogo } from '../BrandLogo';
import { soundEngine } from '../../services/soundEngine';
import { Play, Menu, X, KeyRound, ShoppingBag, ChevronRight, Palette, Check } from 'lucide-react';
import { getRoutePath } from '../../services/seoManager';
import {
  ROOM_COLOUR_THEMES,
  ROOM_COLOUR_CHANGE_EVENT,
  RoomColourId,
  getRoomColourTheme,
  getSavedRoomColourId,
  saveRoomColourId,
} from '../../data/roomThemes';

interface NavbarProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
  onEnterGame: () => void;
  bagCount?: number;
  onOpenBag?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  bagCount = 0,
  onOpenBag,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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

  const handleSelectRoomColour = (id: RoomColourId) => {
    soundEngine.playPop();
    setRoomColourId(id);
    saveRoomColourId(id);
  };

  const navItems = [
    { label: 'Home', route: 'home' },
    { label: '5 Worlds', route: 'worlds' },
    { label: 'Store', route: 'store' },
    { label: 'Blog', route: 'blog' },
    { label: 'Download', route: 'downloads' },
    { label: 'Parents', route: 'parents' },
  ];

  const handleLinkClick = (e: React.MouseEvent, route: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      soundEngine.playPop();
      setIsMobileMenuOpen(false);
      onNavigate(route);
    }
  };

  return (
    <header className="sticky top-0 z-[100] bg-white/95 backdrop-blur-xl border-b-2 border-sky-200 font-body shadow-xs pt-[env(safe-area-inset-top)]">
      {/* Top-of-Website Pick Room Colour Strip */}
      <div className={`${activeRoomTheme.pageBgClass} border-b border-sky-200/70 transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-1 sm:py-1.5 flex items-center justify-between gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
          <span className="hidden sm:inline font-semibold text-slate-600 whitespace-nowrap">
            Ad-Free Early Learning · Ages 3–8 · 100% Offline App &amp; Printables
          </span>

          <div
            className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 w-full sm:w-auto"
            role="group"
            aria-label="Pick Room Colour"
          >
            <span className="inline-flex items-center gap-1 sm:gap-1.5 font-bold font-fun text-[#0F294A] whitespace-nowrap">
              <Palette className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span>Pick Room Colour</span>
              <span className="hidden md:inline text-sky-700 font-extrabold">
                · {activeRoomTheme.name}
              </span>
            </span>

            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              {ROOM_COLOUR_THEMES.map((theme) => {
                const isActive = roomColourId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleSelectRoomColour(theme.id)}
                    aria-label={`Pick room colour: ${theme.name}`}
                    aria-pressed={isActive}
                    title={theme.name}
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      isActive ? 'scale-110' : 'hover:scale-105'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border border-slate-300 shadow-xs flex items-center justify-center ${
                        isActive ? `ring-2 ring-offset-1 ${theme.ringClass}` : ''
                      }`}
                      style={{ backgroundColor: theme.swatchHex }}
                    >
                      {isActive && <Check className="w-2.5 h-2.5 text-[#0F294A] stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto h-12 sm:h-16 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3 lg:gap-8">
        {/* Zone 1: Circular Explorer Home Emblem */}
        <a
          href={getRoutePath('home')}
          onClick={(e) => handleLinkClick(e, 'home')}
          className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] shrink-0 active:scale-95 transition cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          aria-label="Home"
          title="Back to Home"
        >
          <BrandLogo size="header" showText={false} themeSurface="light" />
        </a>

        {/* Zone 2: Centered Single-Row Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center justify-center gap-5 lg:gap-7 text-sm font-bold font-fun flex-1"
        >
          {navItems.map((item) => {
            const isActive =
              currentRoute === item.route ||
              (item.route === 'store' && currentRoute === 'store_product') ||
              (item.route === 'worlds' && currentRoute === 'world_detail') ||
              (item.route === 'blog' && currentRoute === 'blog_post');
            return (
              <a
                key={item.route}
                href={getRoutePath(item.route)}
                onClick={(e) => handleLinkClick(e, item.route)}
                className={`py-1.5 transition cursor-pointer whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 ${
                  isActive
                    ? 'text-sky-700 border-amber-400'
                    : 'text-[#0F294A] border-transparent hover:text-sky-700 hover:border-sky-300'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Uncrowded Action Cluster */}
        <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
          {onOpenBag && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onOpenBag();
              }}
              className="h-10 min-w-[44px] px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0F294A] font-fun font-bold text-xs border border-sky-200 transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600"
              aria-label={`Open Store Bag (${bagCount} items)`}
              title="Store Bag"
            >
              <ShoppingBag className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="tabular-nums text-xs">{bagCount}</span>
            </button>
          )}

          {/* Primary Play Action */}
          <a
            href={getRoutePath('demo')}
            onClick={(e) => handleLinkClick(e, 'demo')}
            className="h-10 px-3.5 sm:px-4 rounded-xl bg-gradient-to-b from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-fun font-black text-xs shadow-[0_2px_0_#15803d] active:translate-y-0.5 active:shadow-none transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap border border-emerald-400/50 focus-visible:outline-2 focus-visible:outline-emerald-700"
          >
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="hidden sm:inline">Try Free Demo</span>
            <span className="sm:hidden">Free Demo</span>
          </a>

          {/* Primary Family Unlock CTA (shown in desktop/tablet bar, and inside mobile drawer on narrow screens) */}
          <a
            href={getRoutePath('pricing')}
            onClick={(e) => handleLinkClick(e, 'pricing')}
            className="hidden sm:flex h-10 px-4 rounded-xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-amber-950 font-fun font-black text-xs shadow-[0_2px_0_#d97706] active:translate-y-0.5 active:shadow-none transition cursor-pointer border border-amber-300 items-center justify-center gap-1.5 shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-700"
          >
            <KeyRound className="w-3.5 h-3.5 shrink-0" />
            <span>Unlock Game</span>
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              setIsMobileMenuOpen(!isMobileMenuOpen);
            }}
            className="md:hidden w-10 h-10 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0F294A] border border-sky-200 transition active:scale-95 cursor-pointer shrink-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-sky-600"
            aria-label="Toggle Navigation Menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-sky-700" />
            ) : (
              <Menu className="w-5 h-5 text-[#0F294A]" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b-2 border-sky-200 shadow-lg px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] z-[110] flex flex-col gap-1.5 font-fun">
          {navItems.map((item) => {
            const isActive =
              currentRoute === item.route ||
              (item.route === 'store' && currentRoute === 'store_product') ||
              (item.route === 'worlds' && currentRoute === 'world_detail') ||
              (item.route === 'blog' && currentRoute === 'blog_post');
            return (
              <a
                key={item.route}
                href={getRoutePath(item.route)}
                onClick={(e) => handleLinkClick(e, item.route)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition flex items-center justify-between cursor-pointer ${
                  isActive
                    ? 'bg-sky-50 text-sky-800 border border-sky-200'
                    : 'text-[#0F294A] hover:bg-sky-50/70'
                }`}
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-sky-600" />
              </a>
            );
          })}
          <a
            href={getRoutePath('pricing')}
            onClick={(e) => handleLinkClick(e, 'pricing')}
            className="w-full text-left px-4 py-3 rounded-xl text-sm font-black bg-amber-50 text-amber-950 border border-amber-300 flex items-center justify-between cursor-pointer mt-1"
          >
            <span>Unlock Full Game ($9 Lifetime)</span>
            <KeyRound className="w-4 h-4 text-amber-700" />
          </a>
        </div>
      )}
    </header>
  );
};
