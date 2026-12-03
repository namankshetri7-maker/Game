/**
 * Wonder World Kids Website - Full Dedicated Storefront Page (/store)
 */

import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, Printer, ShieldCheck, Users } from 'lucide-react';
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
      <div className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3">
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

          <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Verified Direct Storefront · Instant Digital Delivery · Ad-Free</span>
          </div>
        </div>
      </div>

      {/* Professional Kids Learning Store Highlights Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-2">
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y lg:divide-y-0 lg:divide-x divide-slate-200 text-xs font-fun overflow-hidden">
          <div className="px-4 py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-sky-700" />
            </div>
            <div>
              <span className="block font-black text-[#0F294A]">8 Learning Products</span>
              <span className="text-slate-600 font-medium">Workbooks, Colouring &amp; App</span>
            </div>
          </div>

          <div className="px-4 py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 text-amber-700" />
            </div>
            <div>
              <span className="block font-black text-[#0F294A]">Ages 3–5 &amp; 6–8</span>
              <span className="text-slate-600 font-medium">Preschool to Grade 2</span>
            </div>
          </div>

          <div className="px-4 py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
              <Printer className="w-4 h-4 text-orange-700" />
            </div>
            <div>
              <span className="block font-black text-[#0F294A]">300 DPI Printables</span>
              <span className="text-slate-600 font-medium">A4 &amp; US Letter Ready</span>
            </div>
          </div>

          <div className="px-4 py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
            </div>
            <div>
              <span className="block font-black text-[#0F294A]">One-Time Access</span>
              <span className="text-slate-600 font-medium">Zero Subscriptions or Ads</span>
            </div>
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
