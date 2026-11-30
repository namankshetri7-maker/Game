/**
 * Wonder World Kids Store - Data-Driven Catalog, Filter Engine, Image Binding & Bag Storage
 */

import {
  StoreProductRecord,
  StoreCategory,
  StoreMarketplace,
  ProductStatus,
  OFFICIAL_LOGO_IMAGE,
  ORIGINAL_GAME_SCREENSHOTS,
  STORE_CATEGORIES,
  STORE_MARKETPLACES,
  STORE_CATALOG_STORAGE_KEY,
  STORE_BAG_STORAGE_KEY,
  INITIAL_STORE_PRODUCT_RECORDS,
  readStoredProductRecords,
  isSafeExternalHttpUrl,
  isSafeCoverImageUrl,
  slugifyProductName,
  getDefaultMarketplaceButtonLabel,
} from './storeMeta';

export type { StoreProductRecord as StoreProduct, StoreCategory, StoreMarketplace, ProductStatus };
export {
  OFFICIAL_LOGO_IMAGE,
  ORIGINAL_GAME_SCREENSHOTS,
  STORE_CATEGORIES,
  STORE_MARKETPLACES,
  isSafeExternalHttpUrl,
  isSafeCoverImageUrl,
  slugifyProductName,
  getDefaultMarketplaceButtonLabel,
};

export type StoreAgeFilter = 'All' | '3-5' | '6-8';
export type StoreFormatFilter = 'All' | 'app' | 'printable';
export type StoreSortOption = 'featured' | 'name_asc' | 'name_desc' | 'pages_desc' | 'price_asc';

export interface StoreFilterCriteria {
  category: 'All' | StoreCategory;
  searchQuery: string;
  ageGroup: StoreAgeFilter;
  format: StoreFormatFilter;
  sortBy: StoreSortOption;
}

export const DEFAULT_STORE_FILTERS: StoreFilterCriteria = {
  category: 'All',
  searchQuery: '',
  ageGroup: 'All',
  format: 'All',
  sortBy: 'featured',
};

export function matchesAgeFilter(product: StoreProductRecord, ageFilter: StoreAgeFilter): boolean {
  if (ageFilter === 'All') return true;
  const raw = (product.ageRange || 'Ages 3–8').toLowerCase();
  const nums = [...raw.matchAll(/\d+/g)].map((m) => Number(m[0]));
  if (nums.length === 0) return true;
  const minAge = nums[0];
  const maxAge = nums.length > 1 ? nums[nums.length - 1] : minAge;
  if (ageFilter === '3-5') {
    return minAge <= 5 && maxAge >= 3;
  }
  if (ageFilter === '6-8') {
    return minAge <= 8 && maxAge >= 6;
  }
  return true;
}

export function matchesFormatFilter(
  product: StoreProductRecord,
  formatFilter: StoreFormatFilter
): boolean {
  if (formatFilter === 'All') return true;
  const formatStr = `${product.format || ''} ${product.category}`.toLowerCase();
  const isApp =
    product.category === 'Learning Games' ||
    formatStr.includes('interactive app') ||
    formatStr.includes('offline');
  return formatFilter === 'app' ? isApp : !isApp;
}

export function filterAndSortStoreProducts(
  products: StoreProductRecord[],
  criteria: StoreFilterCriteria
): StoreProductRecord[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (criteria.category !== 'All' && product.category !== criteria.category) {
      return false;
    }
    if (!matchesAgeFilter(product, criteria.ageGroup)) {
      return false;
    }
    if (!matchesFormatFilter(product, criteria.format)) {
      return false;
    }
    if (query) {
      const searchable = [
        product.name,
        product.description,
        product.longDescription,
        product.category,
        product.format || '',
        product.ageRange || '',
        ...(product.highlights || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  switch (criteria.sortBy) {
    case 'name_asc':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'name_desc':
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case 'pages_desc':
      sorted.sort((a, b) => (b.pages || 0) - (a.pages || 0));
      break;
    case 'price_asc':
      sorted.sort((a, b) => {
        const pa = a.price ? parseFloat(a.price) : Number.POSITIVE_INFINITY;
        const pb = b.price ? parseFloat(b.price) : Number.POSITIVE_INFINITY;
        return pa - pb || a.name.localeCompare(b.name);
      });
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
      break;
  }

  return sorted;
}

export const STORE_COVER_PRESETS: Array<{ label: string; image: string }> = [
  {
    label: 'Word Builder Bee (Phonics Game)',
    image: '/assets/aistudio/Screenshot_20261111-220142_2_ee4c78de.jpg',
  },
  {
    label: 'Food Chain Sorting (Science Game)',
    image: '/assets/aistudio/Screenshot_20261111-220218_2_0367a967.jpg',
  },
  {
    label: 'Dino Addition (Math Game)',
    image: '/assets/aistudio/Screenshot_20261111-220204_2_627c41af.jpg',
  },
  {
    label: 'Multiplication Blitz (Math Game)',
    image: '/assets/aistudio/Screenshot_20261111-220250_2_d2ea05cd.jpg',
  },
  {
    label: 'Dinosaur World Colouring Cover',
    image: '/assets/aistudio/Dinosaur_World_Front_Cover__1__d7e7601e.png',
  },
  {
    label: 'ABC Alphabet Adventure Cover',
    image: '/assets/aistudio/Wonder_World_ABC_Adventure__2__de9ce0c1.png',
  },
  {
    label: 'Christmas Wonderland Cover',
    image: '/assets/aistudio/christmas-wonderland-my-christmas-colouring-book_front_Cover_f4007897.png',
  },
  {
    label: 'My First Maths Adventure Cover',
    image: '/assets/maths_adventure_cover.jpg',
  },
  {
    label: '42-Page Preschool Workbook (Mia)',
    image: '/assets/etsy/preschool_42_page_workbook_cover.jpg',
  },
  {
    label: 'My Christmas Activity Book Cover',
    image: '/assets/etsy/christmas_activity_book_cover.jpg',
  },
  {
    label: '2027 Kids Calendar Preview',
    image: '/assets/etsy/2027_kids_calendar_cover.jpg',
  },
];

export function getStoreProducts(includeInactive: boolean = false): StoreProductRecord[] {
  const all = readStoredProductRecords();
  return includeInactive ? all : all.filter((p) => p.status === 'active');
}

export function getStoreProductBySlug(slug: string): StoreProductRecord | undefined {
  const cleanSlug = (slug || '').trim().toLowerCase();
  return getStoreProducts(true).find((p) => p.slug.toLowerCase() === cleanSlug);
}

export function saveStoreCatalog(products: StoreProductRecord[]): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORE_CATALOG_STORAGE_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function upsertStoreProduct(product: StoreProductRecord): StoreProductRecord[] {
  const current = getStoreProducts(true);
  const existingIdx = current.findIndex((p) => p.id === product.id);
  const updated =
    existingIdx >= 0
      ? current.map((p, idx) => (idx === existingIdx ? product : p))
      : [...current, { ...product, isCustom: true }];
  saveStoreCatalog(updated);
  return getStoreProducts(true);
}

export function toggleStoreProductStatus(productId: string): StoreProductRecord[] {
  const updated = getStoreProducts(true).map((p) =>
    p.id === productId
      ? { ...p, status: p.status === 'active' ? ('inactive' as const) : ('active' as const) }
      : p
  );
  saveStoreCatalog(updated);
  return getStoreProducts(true);
}

export function deleteCustomStoreProduct(productId: string): StoreProductRecord[] {
  const defaultIds = new Set(INITIAL_STORE_PRODUCT_RECORDS.map((d) => d.id));
  if (defaultIds.has(productId)) return getStoreProducts(true);
  const updated = getStoreProducts(true).filter((p) => p.id !== productId);
  saveStoreCatalog(updated);
  return getStoreProducts(true);
}

export function resetStoreCatalog(): StoreProductRecord[] {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORE_CATALOG_STORAGE_KEY);
  }
  return getStoreProducts(true);
}

export function getSavedBagIds(): string[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORE_BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveBagIds(ids: string[]): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORE_BAG_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore storage quota issues
  }
}
