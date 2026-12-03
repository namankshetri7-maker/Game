/**
 * Wonder World Kids Store – Learn, Play & Create
 * Joyful, parent-trusted kids education storefront blending warm storybook pastels,
 * tactile Etsy-style visual categories, interactive multi-photo cards, and smooth filters.
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  ShoppingBag,
  ExternalLink,
  ArrowRight,
  Check,
  SlidersHorizontal,
  BookOpen,
  Compass,
  Play,
  BookmarkCheck,
  Heart,
  Search,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Printer,
  ShieldCheck,
  Star,
  Palette,
} from 'lucide-react';
import {
  StoreProduct,
  StoreCategory,
  StoreAgeFilter,
  StoreFormatFilter,
  StoreSortOption,
  STORE_CATEGORIES,
  DEFAULT_STORE_FILTERS,
  OFFICIAL_LOGO_IMAGE,
  ORIGINAL_GAME_SCREENSHOTS,
  filterAndSortStoreProducts,
} from '../../data/storeCatalog';
import {
  ROOM_COLOUR_THEMES,
  ROOM_COLOUR_CHANGE_EVENT,
  RoomColourId,
  getRoomColourTheme,
  getSavedRoomColourId,
  saveRoomColourId,
} from '../../data/roomThemes';
import { getRoutePath } from '../../services/seoManager';
import { soundEngine } from '../../services/soundEngine';

interface StoreSectionProps {
  products: StoreProduct[];
  allProductsWithInactive: StoreProduct[];
  bagIds: string[];
  onToggleBagItem: (productId: string) => void;
  onOpenBag: () => void;
  onViewProduct: (slug: string) => void;
  onNavigate: (route: string, worldId?: string) => void;
  onOpenManager: () => void;
  compactHeader?: boolean;
}

const CATEGORY_THEME: Record<
  'All' | StoreCategory,
  { stageBg: string; labelColor: string; tileBg: string }
> = {
  All: {
    stageBg: 'bg-[#FFF6E5]',
    labelColor: 'text-sky-700',
    tileBg: 'bg-sky-50',
  },
  'Learning Games': {
    stageBg: 'bg-[#EAF5FF]',
    labelColor: 'text-sky-700',
    tileBg: 'bg-[#EAF5FF]',
  },
  'Colouring Books': {
    stageBg: 'bg-[#FFF0E8]',
    labelColor: 'text-orange-700',
    tileBg: 'bg-[#FFF0E8]',
  },
  'Educational Activity Books': {
    stageBg: 'bg-[#FFF7E0]',
    labelColor: 'text-amber-800',
    tileBg: 'bg-[#FFF7E0]',
  },
  'Seasonal Collections': {
    stageBg: 'bg-[#EAFAF1]',
    labelColor: 'text-emerald-700',
    tileBg: 'bg-[#EAFAF1]',
  },
  'Digital Learning Resources': {
    stageBg: 'bg-[#F3EEFF]',
    labelColor: 'text-violet-700',
    tileBg: 'bg-[#F3EEFF]',
  },
};

const ProductCoverImage: React.FC<{
  src: string;
  alt: string;
  fallbackTitle: string;
  stageBg: string;
  galleryImages?: Array<{ src: string; alt: string; label: string }>;
  onOpenDetails: () => void;
}> = ({ src, alt, fallbackTitle, stageBg, galleryImages, onOpenDetails }) => {
  const [hasError, setHasError] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const images = useMemo(() => {
    if (!galleryImages || galleryImages.length === 0) {
      return src ? [{ src, alt, label: fallbackTitle }] : [];
    }
    const hasPrimary = galleryImages.some((g) => g.src === src);
    return hasPrimary ? galleryImages : [{ src, alt, label: 'Cover' }, ...galleryImages];
  }, [src, alt, fallbackTitle, galleryImages]);

  const currentItem = images[activeIdx] || images[0];
  const canCycle = images.length > 1;

  const stepImage = (e: React.MouseEvent, delta: number) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.playPop();
    setHasError(false);
    setActiveIdx((prev) => (prev + delta + images.length) % images.length);
  };

  if (hasError || !currentItem?.src) {
    return (
      <div
        onClick={onOpenDetails}
        className={`w-full aspect-[4/3] ${stageBg} flex flex-col items-center justify-center p-6 text-center text-slate-600 cursor-pointer`}
      >
        <BookOpen className="w-10 h-10 text-amber-500 mb-2" />
        <span className="text-xs font-bold font-fun text-[#0F294A] line-clamp-2">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full aspect-[4/3] overflow-hidden ${stageBg} p-4 sm:p-5 flex items-center justify-center border-b border-slate-100`}
    >
      <img
        src={currentItem.src}
        alt={currentItem.alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-contain rounded-xl drop-shadow-xs transition-transform duration-300 ease-out group-hover:scale-[1.04]"
      />

      {canCycle && (
        <>
          <button
            type="button"
            onClick={(e) => stepImage(e, -1)}
            aria-label="Previous product photo"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm text-[#0F294A] hover:text-sky-700 hover:border-sky-300 hover:scale-105 flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-150 cursor-pointer z-10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={(e) => stepImage(e, 1)}
            aria-label="Next product photo"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm text-[#0F294A] hover:text-sky-700 hover:border-sky-300 hover:scale-105 flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-150 cursor-pointer z-10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 border border-sky-200/80 shadow-xs z-10">
            {images.map((img, idx) => (
              <button
                key={`${img.src}-${idx}`}
                type="button"
                aria-label={`View photo ${idx + 1}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  soundEngine.playPop();
                  setHasError(false);
                  setActiveIdx(idx);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIdx ? 'w-4 bg-sky-600' : 'w-1.5 bg-slate-300 hover:bg-sky-400'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const StoreSection: React.FC<StoreSectionProps> = ({
  products,
  bagIds,
  onToggleBagItem,
  onOpenBag,
  onViewProduct,
  onNavigate,
  onOpenManager,
  compactHeader = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | StoreCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [ageGroup, setAgeGroup] = useState<StoreAgeFilter>('All');
  const [formatFilter, setFormatFilter] = useState<StoreFormatFilter>('All');
  const [sortBy, setSortBy] = useState<StoreSortOption>('featured');
  const [roomColourId, setRoomColourId] = useState<RoomColourId>(() => getSavedRoomColourId());

  useEffect(() => {
    const syncRoomColour = (e: Event) => {
      const custom = e as CustomEvent<RoomColourId>;
      if (custom.detail) {
        setRoomColourId(custom.detail);
      } else {
        setRoomColourId(getSavedRoomColourId());
      }
    };
    window.addEventListener(ROOM_COLOUR_CHANGE_EVENT, syncRoomColour);
    return () => window.removeEventListener(ROOM_COLOUR_CHANGE_EVENT, syncRoomColour);
  }, []);

  const activeRoomTheme = useMemo(
    () => getRoomColourTheme(roomColourId),
    [roomColourId]
  );

  const handleSelectRoomColour = (id: RoomColourId) => {
    soundEngine.playPop();
    setRoomColourId(id);
    saveRoomColourId(id);
  };

  const isDefaultFilterState =
    selectedCategory === DEFAULT_STORE_FILTERS.category &&
    searchQuery.trim() === '' &&
    ageGroup === DEFAULT_STORE_FILTERS.ageGroup &&
    formatFilter === DEFAULT_STORE_FILTERS.format &&
    sortBy === DEFAULT_STORE_FILTERS.sortBy;

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    searchQuery.trim() !== '' ||
    ageGroup !== 'All' ||
    formatFilter !== 'All' ||
    sortBy !== 'featured';

  const resetAllFilters = () => {
    soundEngine.playPop();
    setSelectedCategory('All');
    setSearchQuery('');
    setAgeGroup('All');
    setFormatFilter('All');
    setSortBy('featured');
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    for (const cat of STORE_CATEGORIES) {
      counts[cat] = products.filter((p) => p.category === cat).length;
    }
    return counts;
  }, [products]);

  const categoryTiles = useMemo(() => {
    const tiles: Array<{
      key: 'All' | StoreCategory;
      label: string;
      shortLabel: string;
      thumb: string;
      count: number;
      tileBg: string;
    }> = [
      {
        key: 'All',
        label: 'All Products',
        shortLabel: 'Shop All',
        thumb: OFFICIAL_LOGO_IMAGE,
        count: categoryCounts.All || 0,
        tileBg: CATEGORY_THEME.All.tileBg,
      },
    ];

    for (const cat of STORE_CATEGORIES) {
      const match = products.find((p) => p.category === cat);
      const fallbackThumb =
        cat === 'Digital Learning Resources'
          ? ORIGINAL_GAME_SCREENSHOTS[1]?.src || OFFICIAL_LOGO_IMAGE
          : OFFICIAL_LOGO_IMAGE;

      const shortLabelMap: Record<StoreCategory, string> = {
        'Learning Games': 'Learning App',
        'Colouring Books': 'Colouring',
        'Educational Activity Books': 'Workbooks',
        'Seasonal Collections': 'Holiday Fun',
        'Digital Learning Resources': 'Planners',
      };

      tiles.push({
        key: cat,
        label: cat,
        shortLabel: shortLabelMap[cat] || cat,
        thumb: match?.coverImage || fallbackThumb,
        count: categoryCounts[cat] || 0,
        tileBg: CATEGORY_THEME[cat].tileBg,
      });
    }

    return tiles;
  }, [products, categoryCounts]);

  const matchingProducts = useMemo(
    () =>
      filterAndSortStoreProducts(products, {
        category: selectedCategory,
        searchQuery,
        ageGroup,
        format: formatFilter,
        sortBy,
      }),
    [products, selectedCategory, searchQuery, ageGroup, formatFilter, sortBy]
  );

  const featuredApp = useMemo(
    () => matchingProducts.find((p) => p.isFeatured) || null,
    [matchingProducts]
  );

  const showFeaturedBanner =
    Boolean(featuredApp) &&
    searchQuery.trim() === '' &&
    ageGroup === 'All' &&
    formatFilter === 'All' &&
    sortBy === 'featured' &&
    (selectedCategory === 'All' || selectedCategory === 'Learning Games');

  const gridProducts = useMemo(() => {
    if (showFeaturedBanner && featuredApp) {
      return matchingProducts.filter((p) => p.id !== featuredApp.id);
    }
    return matchingProducts;
  }, [matchingProducts, showFeaturedBanner, featuredApp]);

  const isFeaturedInBag = featuredApp ? bagIds.includes(featuredApp.id) : false;

  const handleLinkClick = (e: React.MouseEvent, route: string, worldId?: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      soundEngine.playPop();
      onNavigate(route, worldId);
    }
  };

  return (
    <section
      id="store"
      aria-labelledby="store-section-heading"
      className={`cv-section relative z-10 ${activeRoomTheme.sectionBgClass} text-[#0F294A] py-12 sm:py-16 px-4 sm:px-8 border-y border-slate-200 font-body transition-colors duration-300`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Clean Professional Retail Header + Bag & Catalog Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-slate-200/80">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider uppercase text-sky-700 font-fun mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Wonder World Kids Official Store · Ages 3–8</span>
            </p>
            {compactHeader ? (
              <h2
                id="store-section-heading"
                className="text-3xl sm:text-4xl font-black font-fun text-[#0F294A] tracking-tight text-balance"
              >
                Wonder World Kids Store – Learn, Play & Create
              </h2>
            ) : (
              <h1
                id="store-section-heading"
                className="text-3xl sm:text-5xl font-black font-fun text-[#0F294A] tracking-tight text-balance"
              >
                Wonder World Kids Store – Learn, Play & Create
              </h1>
            )}
            <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
              Discover playful preschool workbooks, colouring adventures, kids planners, and our 100% offline learning app crafted to spark joyful learning.
            </p>

            {/* Clean Parent Reassurance Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3.5 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Printer className="w-3.5 h-3.5 text-orange-600" />
                <span>300 DPI Printable PDFs</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Ad-Free &amp; Kid-Safe</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span>Instant Digital Access</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onOpenManager();
              }}
              className="px-4 py-2.5 rounded-xl border-2 border-sky-200 bg-white hover:border-sky-400 hover:bg-sky-50 text-[#0F294A] font-fun font-bold text-xs flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-sky-600" />
              <span>Manage Catalog</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onOpenBag();
              }}
              className="px-4 py-2.5 rounded-xl bg-[#0F294A] hover:bg-sky-900 text-white font-fun font-bold text-xs shadow-sm flex items-center gap-2 transition active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-amber-300" />
              <span>Saved Bag ({bagIds.length})</span>
            </button>
          </div>
        </div>

        {/* Snap-Scroll Category Showcase Strip */}
        <div className="pt-7 pb-5">
          <div
            role="tablist"
            aria-label="Product Categories"
            className="flex items-start sm:justify-center gap-3.5 sm:gap-6 overflow-x-auto pb-2 no-scrollbar snap-x snap-mandatory"
          >
            {categoryTiles.map((tile) => {
              const isSelected = selectedCategory === tile.key;
              return (
                <button
                  key={tile.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedCategory(tile.key);
                  }}
                  className="snap-start group flex flex-col items-center gap-2 shrink-0 w-20 sm:w-24 cursor-pointer focus:outline-none"
                >
                  <div
                    className={`w-16 h-16 sm:w-[76px] sm:h-[76px] rounded-2xl overflow-hidden ${tile.tileBg} p-1.5 border transition-all duration-200 ${
                      isSelected
                        ? 'border-sky-600 ring-2 ring-sky-200 shadow-md -translate-y-1 bg-white'
                        : 'border-slate-200 shadow-2xs group-hover:border-sky-300 group-hover:-translate-y-0.5'
                    }`}
                  >
                    <img
                      src={tile.thumb}
                      alt={tile.label}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain rounded-xl transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <div className="text-center">
                    <span
                      className={`block text-xs font-fun font-extrabold leading-tight transition-colors ${
                        isSelected ? 'text-sky-700' : 'text-[#0F294A] group-hover:text-sky-700'
                      }`}
                    >
                      {tile.shortLabel}
                    </span>
                    <span className="block text-[11px] text-slate-500 font-semibold tabular-nums mt-0.5">
                      {tile.count} {tile.count === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <span
                    className={`h-1 w-8 rounded-full transition-all duration-200 ${
                      isSelected ? 'bg-[#0F294A] opacity-100' : 'bg-transparent opacity-0 group-hover:bg-sky-300 group-hover:opacity-100'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Storefront Search, Age, Format & Sort Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-xs mb-8 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 text-sky-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="Search store products"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search colouring books, Mia workbook, 2027 calendar..."
                className="w-full h-11 pl-10 pr-9 rounded-xl bg-[#F4FAFF] border border-sky-200 text-sm text-[#0F294A] placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setSearchQuery('');
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Age Group Select */}
            <div className="lg:col-span-2">
              <label htmlFor="store-age-filter" className="sr-only">
                Age Group
              </label>
              <select
                id="store-age-filter"
                value={ageGroup}
                onChange={(e) => {
                  soundEngine.playPop();
                  setAgeGroup(e.target.value as StoreAgeFilter);
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-sky-200 hover:border-sky-400 text-xs sm:text-sm font-semibold text-[#0F294A] focus:outline-none focus:border-sky-500 cursor-pointer transition"
              >
                <option value="All">All Ages (3–8)</option>
                <option value="3-5">Ages 3–5 (Preschool)</option>
                <option value="6-8">Ages 6–8 (Early Primary)</option>
              </select>
            </div>

            {/* Format Select */}
            <div className="lg:col-span-3">
              <label htmlFor="store-format-filter" className="sr-only">
                Format
              </label>
              <select
                id="store-format-filter"
                value={formatFilter}
                onChange={(e) => {
                  soundEngine.playPop();
                  setFormatFilter(e.target.value as StoreFormatFilter);
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-sky-200 hover:border-sky-400 text-xs sm:text-sm font-semibold text-[#0F294A] focus:outline-none focus:border-sky-500 cursor-pointer transition"
              >
                <option value="All">All Formats</option>
                <option value="app">Offline Interactive App</option>
                <option value="printable">Printable PDF Books</option>
              </select>
            </div>

            {/* Sort Select */}
            <div className="lg:col-span-2">
              <label htmlFor="store-sort-select" className="sr-only">
                Sort Products
              </label>
              <select
                id="store-sort-select"
                value={sortBy}
                onChange={(e) => {
                  soundEngine.playPop();
                  setSortBy(e.target.value as StoreSortOption);
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-sky-200 hover:border-sky-400 text-xs sm:text-sm font-semibold text-[#0F294A] focus:outline-none focus:border-sky-500 cursor-pointer transition"
              >
                <option value="featured">Sort: Featured</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
                <option value="pages_desc">Most Pages</option>
                <option value="price_asc">Price: Low to High</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-sky-100/80 px-1 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 text-slate-600 font-semibold tabular-nums">
                <span>
                  Showing <strong className="text-[#0F294A]">{matchingProducts.length}</strong> of {products.length} items
                </span>
                {selectedCategory !== 'All' && (
                  <span className="text-sky-700 font-bold">· {selectedCategory}</span>
                )}
              </div>

              {/* Pick Room Colour Selector */}
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Pick Room Colour"
              >
                <span className="inline-flex items-center gap-1.5 font-bold font-fun text-[#0F294A]">
                  <Palette className="w-3.5 h-3.5 text-sky-700" />
                  <span>Pick Room Colour:</span>
                </span>
                <div className="flex items-center gap-1.5">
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
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                          isActive ? 'scale-110' : 'hover:scale-105'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full border border-slate-300 shadow-xs flex items-center justify-center ${
                            isActive ? `ring-2 ring-offset-1 ${theme.ringClass}` : ''
                          }`}
                          style={{ backgroundColor: theme.swatchHex }}
                        >
                          {isActive && <Check className="w-3 h-3 text-[#0F294A] stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <span className="text-slate-600 font-semibold">
                  {activeRoomTheme.name}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 text-orange-700 hover:text-orange-900 font-bold font-fun cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              )}

              {compactHeader && (
                <a
                  href={getRoutePath('store')}
                  onClick={(e) => handleLinkClick(e, 'store')}
                  className="inline-flex items-center gap-1 font-bold font-fun text-sky-700 hover:text-sky-900 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Visit Full Store</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Featured Retail Flagship Showcase */}
        {showFeaturedBanner && featuredApp && (
          <article className="mb-10 bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch group">
            <div
              className={`lg:col-span-6 ${
                roomColourId === 'cream'
                  ? 'bg-gradient-to-br from-[#F0F7FF] via-[#F8FCFF] to-[#FFF9EC]'
                  : activeRoomTheme.stageBgClass
              } p-5 sm:p-6 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-200/80 transition-colors duration-300`}
            >
              <a
                href={getRoutePath('store_product', featuredApp.slug)}
                onClick={(e) => handleLinkClick(e, 'store_product', featuredApp.slug)}
                className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 items-center"
              >
                {featuredApp.galleryImages && featuredApp.galleryImages.length > 0 ? (
                  featuredApp.galleryImages.slice(0, 4).map((shot) => (
                    <div
                      key={shot.src}
                      className="aspect-[9/16] rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm transition-transform duration-200 group-hover:scale-[1.02]"
                    >
                      <img
                        src={shot.src}
                        alt={shot.alt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  ))
                ) : (
                  <div className="col-span-4 aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-slate-200">
                    <img
                      src={featuredApp.coverImage}
                      alt={featuredApp.coverAlt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
              </a>
            </div>

            <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between gap-6">
              <div>
                <div className="text-xs font-bold text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
                  <span className="inline-flex items-center gap-1 text-orange-700 uppercase tracking-wider font-fun">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Featured Suite</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-700">{featuredApp.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredApp.ageRange || 'Ages 3–8'}</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black font-fun text-[#0F294A] mb-3">
                  <a
                    href={getRoutePath('store_product', featuredApp.slug)}
                    onClick={(e) => handleLinkClick(e, 'store_product', featuredApp.slug)}
                    className="hover:text-sky-700 transition-colors"
                  >
                    {featuredApp.name}
                  </a>
                </h3>

                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  {featuredApp.description}
                </p>

                {featuredApp.highlights && featuredApp.highlights.length > 0 && (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-700 font-medium">
                    {featuredApp.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-5 border-t border-sky-100 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    {featuredApp.price ? (
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-black font-fun text-[#0F294A] tabular-nums">
                          ${featuredApp.price}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {featuredApp.priceCurrency || 'USD'} · One-time lifetime pass
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-slate-600">
                        Available on {featuredApp.marketplace}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs font-bold font-fun">
                    <a
                      href={getRoutePath('worlds')}
                      onClick={(e) => handleLinkClick(e, 'worlds')}
                      className="inline-flex items-center gap-1 text-sky-700 hover:underline whitespace-nowrap"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Explore Worlds</span>
                    </a>
                    <a
                      href={getRoutePath('demo')}
                      onClick={(e) => handleLinkClick(e, 'demo')}
                      className="inline-flex items-center gap-1 text-emerald-700 hover:underline whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Free Demo</span>
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={featuredApp.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => soundEngine.playPop()}
                    className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-fun font-black text-sm shadow-xs border-b-2 border-amber-500/70 flex items-center justify-center gap-2 transition active:scale-95 whitespace-nowrap shrink-0"
                  >
                    <span>{featuredApp.buttonLabel || 'Download Now'}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      onViewProduct(featuredApp.slug);
                    }}
                    className="px-5 py-3 rounded-xl border-2 border-sky-200 bg-white hover:border-sky-400 text-[#0F294A] font-fun font-bold text-xs sm:text-sm transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      onToggleBagItem(featuredApp.id);
                    }}
                    className={`px-4 py-3 rounded-xl border-2 font-fun font-bold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                      isFeaturedInBag
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-sky-50/70 border-sky-200 hover:border-sky-300 text-[#0F294A]'
                    }`}
                  >
                    {isFeaturedInBag ? (
                      <>
                        <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                        <span>In Bag</span>
                      </>
                    ) : (
                      <>
                        <Heart className="w-4 h-4 text-rose-500" />
                        <span>Save</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Colour-Harmonized Kids Bookstore Product Grid */}
        {matchingProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-sky-200 p-10 text-center shadow-xs">
            <BookOpen className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold font-fun text-[#0F294A] mb-1.5">
              No matching products found
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mb-5 max-w-md mx-auto">
              {!isDefaultFilterState
                ? 'Try clearing your search or switching back to All Products and All Ages.'
                : `No active listings are currently in ${selectedCategory}.`}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-fun font-bold text-xs cursor-pointer"
              >
                Show All Products
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onOpenManager();
                }}
                className="px-5 py-2.5 rounded-xl border-2 border-sky-200 bg-white hover:bg-sky-50 text-[#0F294A] font-fun font-bold text-xs cursor-pointer"
              >
                Manage Catalog
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {gridProducts.map((product) => {
              const isSaved = bagIds.includes(product.id);
              const catTheme = CATEGORY_THEME[product.category] || CATEGORY_THEME.All;
              const resolvedStageBg =
                roomColourId === 'cream' ? catTheme.stageBg : activeRoomTheme.stageBgClass;

              return (
                <article
                  key={product.id}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-sky-300 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col group"
                >
                  {/* Studio Product Stage + Corner Format Label + Saved Bag Action */}
                  <div className="relative">
                    <a
                      href={getRoutePath('store_product', product.slug)}
                      onClick={(e) => handleLinkClick(e, 'store_product', product.slug)}
                      className="block"
                    >
                      <ProductCoverImage
                        src={product.coverImage}
                        alt={product.coverAlt}
                        fallbackTitle={product.name}
                        stageBg={resolvedStageBg}
                        galleryImages={product.galleryImages}
                        onOpenDetails={() => onViewProduct(product.slug)}
                      />
                    </a>

                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 border border-slate-200 text-[10px] font-bold uppercase tracking-wider font-fun text-[#0F294A] shadow-2xs pointer-events-none">
                      {product.format || 'Digital PDF'}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        onToggleBagItem(product.id);
                      }}
                      aria-label={isSaved ? `Remove ${product.name} from Saved Bag` : `Save ${product.name} to Bag`}
                      title={isSaved ? 'Saved in Bag' : 'Save to Bag'}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-xl border shadow-sm flex items-center justify-center transition-all duration-200 cursor-pointer z-10 ${
                        isSaved
                          ? 'bg-rose-50 border-rose-300 text-rose-600 opacity-100 scale-100'
                          : 'bg-white/95 border-slate-200 text-slate-700 hover:text-rose-600 hover:border-rose-300 sm:opacity-0 sm:group-hover:opacity-100'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mb-1.5">
                        <span className={catTheme.labelColor}>{product.category}</span>
                        {product.ageRange ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{product.ageRange}</span>
                          </>
                        ) : null}
                        {product.pages ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{product.pages} Pages</span>
                          </>
                        ) : null}
                      </div>

                      <h3 className="text-base sm:text-[17px] font-extrabold font-fun text-[#0F294A] mb-1.5 leading-snug">
                        <a
                          href={getRoutePath('store_product', product.slug)}
                          onClick={(e) => handleLinkClick(e, 'store_product', product.slug)}
                          className="group-hover:text-sky-700 transition-colors"
                        >
                          {product.name}
                        </a>
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 mt-auto space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          {product.price ? (
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-xl font-black font-fun text-[#0F294A] tabular-nums">
                                ${product.price}
                              </span>
                              <span className="text-[11px] font-bold text-slate-500">
                                {product.priceCurrency || 'USD'}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs font-bold text-[#0F294A]">
                              Direct Storefront
                            </span>
                          )}
                          <span className="block text-[11px] font-medium text-slate-500">
                            {product.marketplace} · Instant Access
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            onViewProduct(product.slug);
                          }}
                          className="text-xs font-bold font-fun text-sky-700 hover:text-sky-900 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                        >
                          View Details →
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={product.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => soundEngine.playPop()}
                          className="flex-1 h-10 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-fun font-black text-xs sm:text-sm border-b-2 border-amber-500/70 flex items-center justify-center gap-1.5 transition active:scale-95 whitespace-nowrap shrink-0 shadow-xs"
                        >
                          <span>{product.buttonLabel || 'Buy Now'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            onToggleBagItem(product.id);
                          }}
                          className={`h-10 px-3.5 rounded-xl border font-fun font-bold text-xs transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                            isSaved
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : 'bg-slate-50 border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-[#0F294A]'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span>In Bag</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5 text-sky-700" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
