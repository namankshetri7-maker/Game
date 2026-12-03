/**
 * Wonder World Kids Website - Full Dedicated Storefront Page (/store)
 */

import React, { useEffect, useState } from 'react';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { StoreProduct } from '../../data/storeCatalog';
import {
  ROOM_COLOUR_CHANGE_EVENT,
  RoomColourId,
  getRoomColourTheme,
  getSavedRoomColourId,
} from '../../data/roomThemes';
import { StoreSection } from './StoreSection';
import { getRoutePath } from '../../services/seoManager';
import { soundEngine } from '../../services/soundEngine';

interface StorePageProps {
  products: StoreProduct[];
  allProductsWithInactive: StoreProduct[];
  bagIds: string[];
  onToggleBagItem: (productId: string) => void;
  onOpenBag: () => void;
  onViewProduct: (slug: string) => void;
  onNavigate: (route: string, worldId?: string) => void;
  onOpenManager: () => void;
}

export const StorePage: React.FC<StorePageProps> = ({
  products,
  allProductsWithInactive,
  bagIds,
  onToggleBagItem,
  onOpenBag,
  onViewProduct,
  onNavigate,
  onOpenManager,
}) => {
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

  const handleHomeNav = (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      soundEngine.playPop();
      onNavigate('home');
    }
  };

  return (
    <div className={`min-h-screen ${activeRoomTheme.pageBgClass} text-[#0F294A] font-body transition-colors duration-300`}>
      {/* Clean Breadcrumb Bar */}
      <div className="bg-white border-b border-sky-200 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-medium">
            <a
              href={getRoutePath('home')}
              onClick={handleHomeNav}
              className="hover:text-[#0F294A] transition-colors"
            >
              Home
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#0F294A] font-bold">Store</span>
          </nav>

          <div className="flex items-center gap-1.5 text-slate-600 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Instant Digital Downloads · Kid-Safe Printables · Offline App</span>
          </div>
        </div>
      </div>

      {/* Kids Learning Shop Highlights Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-fun">
          <div className="bg-white/95 rounded-2xl border border-sky-200 px-4 py-3">
            <span className="block font-black text-[#0F294A]">8 Learning Products</span>
            <span className="text-slate-600 font-semibold">Workbooks, Colouring &amp; App</span>
          </div>
          <div className="bg-white/95 rounded-2xl border border-sky-200 px-4 py-3">
            <span className="block font-black text-[#0F294A]">Ages 3–5 &amp; 6–8</span>
            <span className="text-slate-600 font-semibold">Preschool to Grade 2</span>
          </div>
          <div className="bg-white/95 rounded-2xl border border-sky-200 px-4 py-3">
            <span className="block font-black text-[#0F294A]">300 DPI Printables</span>
            <span className="text-slate-600 font-semibold">A4 &amp; US Letter Home/Class</span>
          </div>
          <div className="bg-white/95 rounded-2xl border border-sky-200 px-4 py-3">
            <span className="block font-black text-[#0F294A]">One-Time Access</span>
            <span className="text-slate-600 font-semibold">Zero Subscriptions or Ads</span>
          </div>
        </div>
      </div>

      <StoreSection
        products={products}
        allProductsWithInactive={allProductsWithInactive}
        bagIds={bagIds}
        onToggleBagItem={onToggleBagItem}
        onOpenBag={onOpenBag}
        onViewProduct={onViewProduct}
        onNavigate={onNavigate}
        onOpenManager={onOpenManager}
        compactHeader={false}
      />
    </div>
  );
};
