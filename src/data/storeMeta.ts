/**
 * Wonder World Kids Store - Pure Product Metadata & Configuration
 * Synced with official WonderWorldKidsLearn Etsy shop listings & Gumroad interactive app.
 * Shared safely across SEO utilities and client catalog without binary imports.
 */

export type StoreCategory =
  | 'Learning Games'
  | 'Colouring Books'
  | 'Educational Activity Books'
  | 'Seasonal Collections'
  | 'Digital Learning Resources';

export type StoreMarketplace = 'Etsy' | 'Gumroad' | 'Payhip' | 'Amazon KDP';

export type ProductStatus = 'active' | 'inactive';

export interface StoreProductRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
  longDescription: string;
  coverImage: string;
  coverAlt: string;
  galleryImages?: Array<{ src: string; alt: string; label: string }>;
  category: StoreCategory;
  pages?: number;
  format?: string;
  /** Populate ONLY with verified listing prices. Never fabricate estimates. */
  price?: string;
  priceCurrency?: string;
  marketplace: StoreMarketplace;
  externalUrl: string;
  buttonLabel: string;
  status: ProductStatus;
  isFeatured?: boolean;
  highlights?: string[];
  ageRange?: string;
  isCustom?: boolean;
}

export const OFFICIAL_LOGO_IMAGE = '/assets/aistudio/pwa-512x512_ba215e1b.png';

export const ORIGINAL_GAME_SCREENSHOTS: Array<{ src: string; alt: string; label: string }> = [
  {
    src: '/assets/aistudio/Screenshot_20261111-220142_2_ee4c78de.jpg',
    alt: 'Word Builder Bee phonics spelling game inside Wonder World Kids Learning',
    label: 'Word Builder Bee (English)',
  },
  {
    src: '/assets/aistudio/Screenshot_20261111-220218_2_0367a967.jpg',
    alt: 'Food Chain Sorting animal science game inside Wonder World Kids Learning',
    label: 'Food Chain Sorting (Science)',
  },
  {
    src: '/assets/aistudio/Screenshot_20261111-220204_2_627c41af.jpg',
    alt: 'Dino Addition #1 math counting game inside Wonder World Kids Learning',
    label: 'Dino Addition (Math)',
  },
  {
    src: '/assets/aistudio/Screenshot_20261111-220250_2_d2ea05cd.jpg',
    alt: 'Multiplication Blitz equation game inside Wonder World Kids Learning',
    label: 'Multiplication Blitz (Math)',
  },
  {
    src: '/assets/aistudio/1793523005352_538c3f3a.png',
    alt: 'Wonder World Kids Learning official app icon featuring explorer character',
    label: 'Official App Badge',
  },
];

export const STORE_CATEGORIES: readonly StoreCategory[] = [
  'Learning Games',
  'Colouring Books',
  'Educational Activity Books',
  'Seasonal Collections',
  'Digital Learning Resources',
];

export const STORE_MARKETPLACES: readonly StoreMarketplace[] = [
  'Etsy',
  'Gumroad',
  'Payhip',
  'Amazon KDP',
];

export const DEFAULT_GUMROAD_APP_URL = 'https://namank3.gumroad.com/l/wvpisb';
export const STORE_CANONICAL_BASE = 'https://wonderworldkidslearning.space';
export const STORE_CATALOG_STORAGE_KEY = 'wwk_store_catalog_v3';
export const STORE_BAG_STORAGE_KEY = 'wwk_store_bag_v1';

export function isSafeExternalHttpUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  return /^https?:\/\/[^\s]+$/i.test(trimmed);
}

export function isSafeCoverImageUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  return (
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/') ||
    /^https?:\/\/[^\s]+$/i.test(trimmed)
  );
}

export function slugifyProductName(name: string): string {
  const base = (name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `product-${Date.now()}`;
}

export function getDefaultMarketplaceButtonLabel(marketplace: StoreMarketplace): string {
  switch (marketplace) {
    case 'Etsy':
      return 'Buy on Etsy';
    case 'Gumroad':
      return 'Download Now';
    case 'Payhip':
      return 'Buy on Payhip';
    case 'Amazon KDP':
      return 'Buy on Amazon KDP';
    default:
      return 'Buy Now';
  }
}

export const INITIAL_STORE_PRODUCT_RECORDS: StoreProductRecord[] = [
  {
    id: 'prod_learning_app',
    slug: 'wonder-world-kids-learning-app',
    name: 'Wonder World Kids Learning App',
    description:
      'Complete 40+ game offline learning adventure across Alphabet & English, Numbers & Maths, Colours & Shapes, Animal Kingdom, and Geography & Planets for ages 3–8.',
    longDescription:
      'Make learning exciting with Wonder World Kids, an engaging collection of 40+ fun educational games designed for young children ages 3–8. Children explore Alphabet & English Learning, Numbers & Mathematics, Colours & Shapes, Animal Kingdom, Geography & Planets, and Logic & Brain Puzzles — all 100% offline after installation with a one-time family payment and zero recurring subscriptions.',
    coverImage: '/assets/aistudio/Screenshot_20261111-220142_2_ee4c78de.jpg',
    coverAlt:
      'Wonder World Kids Learning App featuring Word Builder Bee, Food Chain Sorting, Dino Addition, and Multiplication Blitz games',
    galleryImages: ORIGINAL_GAME_SCREENSHOTS,
    category: 'Learning Games',
    format: 'Offline Interactive App',
    price: '9.00',
    priceCurrency: 'USD',
    marketplace: 'Gumroad',
    externalUrl: DEFAULT_GUMROAD_APP_URL,
    buttonLabel: 'Download Now',
    status: 'active',
    isFeatured: true,
    ageRange: 'Ages 3–8',
    highlights: [
      '40+ educational games across 5 thematic worlds',
      'Alphabet & English, Numbers & Maths, Colours & Shapes',
      'Animal Kingdom, Geography & Space exploration',
      '100% offline gameplay after installation',
      'One-time payment with zero recurring subscription',
      'Built for curious learners aged 3–8',
    ],
  },
  {
    id: 'prod_preschool_42_workbook',
    slug: 'complete-42-page-preschool-workbook',
    name: 'Complete 42-Page Preschool Workbook With Mia',
    description:
      'My First Big Learning Adventure – Little Genius Academy: 42 developmental pages covering 7 chapters with Mia the Explorer for ages 3–5.',
    longDescription:
      'Welcome to Little Genius Academy, where little learners play, explore, and learn with Mia, their friendly learning guide. Created for children aged 3–5 years, this complete 42-page printable PDF workbook features 30 single-sided illustrated activity pages covering 7 essential learning chapters: Maths, English, Shapes, Science, Logic, Everyday Habits, and Safety — formatted in US Letter (8.5 × 11 inches) at 300 DPI for crisp home or classroom printing.',
    coverImage: '/assets/etsy/preschool_42_page_workbook_cover.jpg',
    coverAlt:
      'My First Big Learning Adventure Complete Educational Activity Workbook Ages 3-5 cover illustration',
    galleryImages: [
      {
        src: '/assets/etsy/preschool_42_page_workbook_cover.jpg',
        alt: 'My First Big Learning Adventure Complete Educational Activity Workbook Ages 3-5 cover',
        label: 'Meadow Front Cover',
      },
      {
        src: '/assets/etsy/maths_adventure_etsy_cover.jpg',
        alt: 'Little Genius Academy 42 developmental pages workbook featuring Mia the Explorer and 7 learning chapters',
        label: 'Mia & 7 Chapters Overview',
      },
    ],
    category: 'Educational Activity Books',
    pages: 42,
    format: 'Digital PDF (US Letter 8.5 × 11 in)',
    marketplace: 'Etsy',
    externalUrl: 'https://www.etsy.com/listing/4626086719/complete-42-page-preschool-workbook-with',
    buttonLabel: 'Buy on Etsy',
    status: 'active',
    ageRange: 'Ages 3–5',
    highlights: [
      '42 complete learning and developmental pages (30 single-sided activity pages)',
      '7 core chapters: Maths, English, Shapes, Science, Logic, Everyday Habits & Safety',
      'Friendly learning guide Mia for preschool & kindergarten readiness',
      '300 DPI print-ready US Letter (8.5 × 11 in) Digital PDF',
    ],
  },
  {
    id: 'prod_maths_adventure_book',
    slug: 'my-first-maths-adventure-printable',
    name: 'My First Maths Adventure Printable Book',
    description:
      'Complete 30-page conceptual early maths workbook covering numbers 1–20, counting, shapes, patterns and logic puzzles for ages 3–5.',
    longDescription:
      'Complete 30-page conceptual early maths workbook for ages 3–5 from Wonder World Kids Learning! Features illustrated concept lessons for numbers 1–20 using 5-frames, 10-frames, animals, fruits, toys, and everyday objects, plus Count & Match, Number Detectives, Find the Missing Number, Count & Compare, Number Trails, Everyday Shapes, ABAB/AABB/ABC Patterns, Simple Logic Puzzles, a 3-Part Mixed Assessment, Parent Answer Key, and an Explorer Certificate.',
    coverImage: '/assets/maths_adventure_cover.jpg',
    coverAlt:
      'My First Maths Adventure Printable Book cover featuring explorer kids, baby dinosaur, numbers 1 to 5, apples, and geometric shapes',
    galleryImages: [
      {
        src: '/assets/maths_adventure_cover.jpg',
        alt: 'My First Maths Adventure Printable Book front cover illustration',
        label: 'Front Cover',
      },
      {
        src: '/assets/etsy/maths_adventure_etsy_cover.jpg',
        alt: 'Wonder World Kids Learning Little Genius Academy Etsy listing artwork showcasing 7 learning themes',
        label: 'Etsy Storefront Showcase',
      },
    ],
    category: 'Educational Activity Books',
    pages: 30,
    format: 'Digital PDF',
    marketplace: 'Etsy',
    externalUrl: 'https://www.etsy.com/listing/4623674119/my-first-maths-adventure-printable',
    buttonLabel: 'Buy on Etsy',
    status: 'active',
    ageRange: 'Ages 3–5',
    highlights: [
      '30 pages with full-colour front & back cover',
      'Concept lessons 1–20 via 5-frames, 10-frames & everyday objects',
      'Count & Match, Number Detectives, Number Trails & Patterns',
      '3-part assessment, Parent Answer Key & Explorer Certificate included',
    ],
  },
  {
    id: 'prod_abc_alphabet_book',
    slug: 'abc-alphabet-activity-book',
    name: 'ABC Alphabet Activity Book',
    description:
      'ABC World – My First Alphabet Adventure: 30 printable pages of playful A–Z letter activities, tracing and early phonics for ages 3–8.',
    longDescription:
      'Give your little learner a joyful introduction to letters with ABC World – My First Alphabet Adventure! This 30-page printable Digital PDF workbook makes learning letters A–Z engaging through colourful themes, early phonics exploration, creative colouring activities, fine motor tracing practice, and screen-free preschool and kindergarten preparation.',
    coverImage: '/assets/etsy/abc_alphabet_etsy_cover.jpg',
    coverAlt:
      'Wonder World Kids Learning ABC World My First Alphabet Adventure cover with children hiking an alphabet trail',
    galleryImages: [
      {
        src: '/assets/etsy/abc_alphabet_etsy_cover.jpg',
        alt: 'ABC World My First Alphabet Adventure Etsy cover with trail map, bear, apple airplane and letter castle',
        label: 'Official Etsy Cover',
      },
      {
        src: '/assets/aistudio/Wonder_World_ABC_Adventure__2__de9ce0c1.png',
        alt: 'Wonder World Kids Learning ABC World promotional poster with learning benefits',
        label: 'Learning Highlights Cover',
      },
    ],
    category: 'Educational Activity Books',
    pages: 30,
    format: 'Digital PDF',
    marketplace: 'Etsy',
    externalUrl: 'https://www.etsy.com/listing/4618473268/abc-alphabet-activity-book-for-kids',
    buttonLabel: 'Buy on Etsy',
    status: 'active',
    ageRange: 'Ages 3–8',
    highlights: [
      '30 pages of A–Z alphabet-themed learning activities',
      'Encourages letter recognition, vocabulary & fine motor skills',
      'Screen-free printable practice for home & preschool',
      'Instant Digital PDF download ready to print',
    ],
  },
  {
    id: 'prod_dinosaur_colouring',
    slug: 'dinosaur-world-colouring-book',
    name: 'Dinosaur World Colouring Book',
    description:
      '30 printable prehistoric dinosaur colouring pages designed for young hands to build creativity and fine motor control (Ages 3–5).',
    longDescription:
      'Take your little explorer on an exciting prehistoric adventure with our Dinosaur World Colouring Book! Featuring 30 unique, easy-to-colour dinosaur illustrations — from friendly T-Rex to Triceratops and Stegosaurus — this instant Digital PDF download encourages imagination, hand-eye coordination, and pencil control for toddlers and preschoolers ages 3–5.',
    coverImage: '/assets/aistudio/Dinosaur_World_Front_Cover__1__d7e7601e.png',
    coverAlt:
      'Dinosaur World Colouring Book front cover showing friendly dinosaurs, volcano, and tropical jungle for ages 3-5',
    galleryImages: [
      {
        src: '/assets/aistudio/Dinosaur_World_Front_Cover__1__d7e7601e.png',
        alt: 'Dinosaur World Colouring Book high-resolution cover artwork',
        label: 'Front Cover',
      },
      {
        src: '/assets/etsy/dinosaur_world_etsy_cover.jpg',
        alt: 'Dinosaur World Coloring Book official Etsy shop listing cover',
        label: 'Etsy Shop Edition',
      },
    ],
    category: 'Colouring Books',
    pages: 30,
    format: 'Digital PDF',
    marketplace: 'Etsy',
    externalUrl: 'https://www.etsy.com/listing/4615484511/dinosaur-world-coloring-book-30',
    buttonLabel: 'Buy on Etsy',
    status: 'active',
    ageRange: 'Ages 3–5',
    highlights: [
      '30 unique printable dinosaur colouring pages',
      'Clean bold outlines ideal for crayons, pencils & markers',
      'Supports creativity, fine motor skills & hand-eye coordination',
      'Instant Digital PDF download for Ages 3–5',
    ],
  },
  {
    id: 'prod_christmas_activity_book',
    slug: 'my-christmas-activity-book-printable',
    name: 'My Christmas Activity Book Printable PDF',
    description:
      '20 festive holiday preschool activities combining Santa & Rudolph colouring pages, mazes, gift counting, tracing and matching for ages 3–5.',
    longDescription:
      'Make Christmas magical with the Wonder World Kids Christmas Activity & Colouring Book! Specially crafted for preschoolers aged 3–5, these 20 printable activity pages combine charming holiday colouring scenes with simple mazes, counting Christmas gifts, matching festive objects, pencil-control tracing, and visual puzzles in both A4 and US Letter Digital PDF formats.',
    coverImage: '/assets/etsy/christmas_activity_book_cover.jpg',
    coverAlt:
      'My Christmas Activity Book 20 Fun Christmas Activities for Little Learners Ages 3-5 cover with Santa, reindeer, snowman, elf and penguin',
    galleryImages: [
      {
        src: '/assets/etsy/christmas_activity_book_cover.jpg',
        alt: 'My Christmas Activity Book Printable PDF official front cover',
        label: 'Front Cover',
      },
    ],
    category: 'Seasonal Collections',
    pages: 20,
    format: 'Digital PDF (A4 & US Letter)',
    marketplace: 'Etsy',
    externalUrl: 'https://www.etsy.com/listing/4627370388/my-christmas-activity-book-printable-pdf',
    buttonLabel: 'Buy on Etsy',
    status: 'active',
    ageRange: 'Ages 3–5',
    highlights: [
      '20 printable holiday colouring, maze, counting & matching pages',
      'Develops pencil control, observation & early numeracy',
      'Includes both A4 and US Letter Digital PDF files',
      'Ideal screen-free holiday entertainment for ages 3–5',
    ],
  },
  {
    id: 'prod_christmas_colouring',
    slug: 'christmas-wonderland-colouring-book',
    name: 'Christmas Wonderland Colouring Book',
    description:
      '30 printable Christmas colouring pages featuring Santa Claus, Reindeer, Snowman, Gingerbread House, Elves and Penguins for ages 3–8.',
    longDescription:
      'Bring Christmas magic to life with 30 adorable printable Christmas Wonderland colouring pages! Includes a full-colour Pixar-inspired 3D Front Cover & Back Cover plus 30 unique crisp black-and-white line art pages (Santa, Baby Reindeer, Christmas Tree, Snowman, Sleigh, Teddy Bear, Gingerbread House, Elves, Penguins, Puppies & More) on clean white US Letter (8.5 × 11 in) pages at 300 DPI.',
    coverImage: '/assets/aistudio/christmas-wonderland-my-christmas-colouring-book_front_Cover_f4007897.png',
    coverAlt:
      'Christmas Wonderland My Christmas Colouring Book front cover featuring Santa, snowman, reindeer and Christmas tree for ages 3-8',
    galleryImages: [
      {
        src: '/assets/aistudio/christmas-wonderland-my-christmas-colouring-book_front_Cover_f4007897.png',
        alt: 'Christmas Wonderland My Christmas Colouring Book cover art',
        label: 'Front Cover',
      },
      {
        src: '/assets/etsy/christmas_colouring_etsy_cover.jpg',
        alt: 'Christmas Wonderland Printable Colouring Book official Etsy listing cover',
        label: 'Etsy Listing Cover',
      },
    ],
    category: 'Seasonal Collections',
    pages: 30,
    format: 'Digital PDF (US Letter 8.5 × 11 in)',
    marketplace: 'Etsy',
    externalUrl: 'https://www.etsy.com/listing/4623136130/christmas-wonderland-printable-colouring',
    buttonLabel: 'Buy on Etsy',
    status: 'active',
    ageRange: 'Ages 3–8',
    highlights: [
      'Full-colour 3D Front Cover & Back Cover included',
      '30 unique festive line-art pages with thick bold outlines',
      'Portrait US Letter (8.5 × 11 in) at 300 DPI print quality',
      'Pure white backgrounds for crayons, pencils & markers',
    ],
  },
  {
    id: 'prod_2027_kids_calendar',
    slug: 'my-wonderful-2027-kids-calendar',
    name: 'My Wonderful 2027 Kids Calendar & Planner',
    description:
      '16-page printable & GoodNotes-friendly 2027 monthly kids calendar with Personalized Cover, Year at a Glance, Special Days & Birthdays tracker.',
    longDescription:
      'Help kids build healthy routines, track birthdays, and look forward to every new month with My Wonderful 2027 Kids Calendar from the Little Organisers Collection! Includes 16 high-resolution pages: Personalized Cover Page featuring 6 animal buddies (Leo the Lion, Coco the Panda, Ellie the Elephant, Ruby the Fox, Bubbles the Bunny & Milo the Monkey), 12 Sunday-start Monthly Calendar Pages (Jan–Dec 2027) with goals & notes, a 2027 Year at a Glance overview, and an Important Dates & Birthdays tracker.',
    coverImage: '/assets/etsy/2027_kids_calendar_cover.jpg',
    coverAlt:
      'My Wonderful 2027 Kids Calendar 16 Printable Pages preview showing Cover Page, 12 Monthly Calendars, Year at a Glance, and Important Dates & Birthdays',
    galleryImages: [
      {
        src: '/assets/etsy/2027_kids_calendar_cover.jpg',
        alt: 'My Wonderful 2027 Kids Calendar 4-page layout preview from Wonder World Kids Learning',
        label: '16-Page Layout Preview',
      },
    ],
    category: 'Digital Learning Resources',
    pages: 16,
    format: 'Digital PDF / GoodNotes Planner',
    marketplace: 'Etsy',
    externalUrl: 'https://www.etsy.com/listing/4628780065/my-wonderful-2027-kids-calendar-wonder',
    buttonLabel: 'Buy on Etsy',
    status: 'active',
    ageRange: 'Ages 3–8',
    highlights: [
      '16 printable & tablet/GoodNotes-friendly pages for 2027',
      'Personalized Cover featuring 6 pastel animal buddies',
      '12 Monthly Sunday-start grids with Goals & Important Dates',
      'Includes 2027 Year at a Glance & Birthdays Tracker',
    ],
  },
];

export function readStoredProductRecords(): StoreProductRecord[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return INITIAL_STORE_PRODUCT_RECORDS;
  }

  try {
    const raw = localStorage.getItem(STORE_CATALOG_STORAGE_KEY);
    if (!raw) return INITIAL_STORE_PRODUCT_RECORDS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_STORE_PRODUCT_RECORDS;
    }

    const byId = new Map<string, Partial<StoreProductRecord>>();
    for (const item of parsed) {
      if (item && typeof item.id === 'string') {
        byId.set(item.id, item);
      }
    }

    const mergedDefaults = INITIAL_STORE_PRODUCT_RECORDS.map((def) => {
      const override = byId.get(def.id);
      if (!override) return def;
      const overrideCover =
        typeof override.coverImage === 'string' &&
        override.coverImage.trim() &&
        override.coverImage !== '/pwa-512x512.png' &&
        !override.coverImage.includes('store_')
          ? override.coverImage
          : def.coverImage;
      const overrideGallery =
        Array.isArray(override.galleryImages) && override.galleryImages.length > 0
          ? override.galleryImages
          : def.galleryImages;
      return {
        ...def,
        ...override,
        id: def.id,
        coverImage: overrideCover,
        galleryImages: overrideGallery,
        slug: typeof override.slug === 'string' && override.slug.trim() ? override.slug : def.slug,
        status: override.status === 'inactive' ? ('inactive' as const) : ('active' as const),
      };
    });

    const defaultIds = new Set(INITIAL_STORE_PRODUCT_RECORDS.map((p) => p.id));
    const customItems = parsed.filter(
      (item): item is StoreProductRecord =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        !defaultIds.has(item.id) &&
        typeof item.name === 'string' &&
        typeof item.slug === 'string'
    );

    return [...mergedDefaults, ...customItems];
  } catch {
    return INITIAL_STORE_PRODUCT_RECORDS;
  }
}

export function findStoreProductRecordBySlug(slug: string): StoreProductRecord | undefined {
  const cleanSlug = (slug || '').trim().toLowerCase();
  return readStoredProductRecords().find((p) => p.slug.toLowerCase() === cleanSlug);
}
