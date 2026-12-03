/**
 * Wonder World Kids Website - Interactive Parents & Kids Experience Section
 * Designed for parents searching for age-appropriate learning games & printables
 * alongside playful Wonder World previews for children (Ages 3–8).
 */

import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Play,
  BookOpen,
  ChevronRight,
  Users,
  CheckCircle2,
  Compass,
  Award,
} from 'lucide-react';
import { MINI_GAMES_MATRIX, WORLDS } from '../../data/gameMatrix';
import { StoreProduct } from '../../data/storeCatalog';
import { SubjectArea } from '../../types/game';
import { getRoutePath } from '../../services/seoManager';
import { soundEngine } from '../../services/soundEngine';

interface ParentsAndKidsSectionProps {
  storeProducts: StoreProduct[];
  onNavigate: (route: string, param?: string) => void;
  onViewProduct: (slug: string) => void;
  onLaunchDemoGame?: (gameId: string) => void;
}

type ParentAgeChoice = '3-4' | '5-6' | '7-8';

const SUBJECT_TABS: Array<{ id: SubjectArea; label: string }> = [
  { id: 'math', label: 'Math' },
  { id: 'phonics', label: 'Phonics & Reading' },
  { id: 'geography', label: 'Geography' },
  { id: 'science', label: 'Animal Science' },
  { id: 'logic', label: 'Logic & Memory' },
];

const AGE_DESCRIPTIONS: Record<
  ParentAgeChoice,
  { title: string; milestone: string; storeAgeMatch: '3-5' | '6-8' }
> = {
  '3-4': {
    title: 'Ages 3–4 · Preschool Readiness',
    milestone: 'Counting 1–10, letter sounds, colours, shapes, and fine-motor tracing.',
    storeAgeMatch: '3-5',
  },
  '5-6': {
    title: 'Ages 5–6 · Kindergarten Core',
    milestone: 'Addition stories, CVC phonics blending, continents, and animal habitats.',
    storeAgeMatch: '3-5',
  },
  '7-8': {
    title: 'Ages 7–8 · Primary Explorer',
    milestone: 'Multiplication, sentence building, solar system STEM, and logic mazes.',
    storeAgeMatch: '6-8',
  },
};

export const ParentsAndKidsSection: React.FC<ParentsAndKidsSectionProps> = ({
  storeProducts,
  onNavigate,
  onViewProduct,
  onLaunchDemoGame,
}) => {
  const [selectedAge, setSelectedAge] = useState<ParentAgeChoice>('5-6');
  const [selectedSubject, setSelectedSubject] = useState<SubjectArea>('math');

  const recommendedGames = useMemo(() => {
    return MINI_GAMES_MATRIX.filter((g) => g.subject === selectedSubject).slice(0, 3);
  }, [selectedSubject]);

  const recommendedPrintables = useMemo(() => {
    const targetAge = AGE_DESCRIPTIONS[selectedAge].storeAgeMatch;
    return storeProducts
      .filter(
        (p) =>
          p.category !== 'Learning Games' &&
          (!p.ageRange || p.ageRange.includes(targetAge) || p.ageRange.includes('3–8'))
      )
      .slice(0, 2);
  }, [storeProducts, selectedAge]);

  const matchedWorld = useMemo(
    () => WORLDS.find((w) => w.subject === selectedSubject) || WORLDS[0],
    [selectedSubject]
  );

  const handleNav = (e: React.MouseEvent, route: string, param?: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      soundEngine.playPop();
      onNavigate(route, param);
    }
  };

  return (
    <section
      id="parents-and-kids"
      aria-labelledby="parents-kids-heading"
      className="cv-section max-w-7xl mx-auto px-3.5 sm:px-8 py-10 sm:py-18 w-full"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-10">
        <div className="max-w-2xl">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider font-fun mb-1.5 text-sky-700">
            Tailored for Families · Preschool &amp; Ages 3–8
          </p>
          <h2
            id="parents-kids-heading"
            className="text-2xl sm:text-4xl font-black font-fun text-[#0F294A] tracking-tight text-balance"
          >
            Parents &amp; Kids Discovery Hub
          </h2>
          <p className="text-xs sm:text-base text-slate-600 mt-1.5 sm:mt-2 leading-relaxed">
            Built so parents searching for early learners and kids aged 3–5 can match the right age curriculum and safety controls in seconds—while kids jump straight into joyful, ad-free worlds.
          </p>
        </div>

        <a
          href={getRoutePath('parents')}
          onClick={(e) => handleNav(e, 'parents')}
          className="inline-flex items-center gap-1.5 text-sm font-bold font-fun text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0"
        >
          <span>Full Parent Safety Guide</span>
          <ChevronRight className="w-4 h-4" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* LEFT COLUMN: FOR PARENTS (Interactive Age & Skill Finder + Safety) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border-2 border-sky-200 p-5 sm:p-8 shadow-xs flex flex-col justify-between gap-5 sm:gap-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-700 font-fun">
                <Users className="w-4 h-4" />
                <span>For Parents · Find Your Child&apos;s Fit</span>
              </div>
              <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Ad-Free &amp; COPPA-Safe</span>
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black font-fun text-[#0F294A] mb-2">
              Pick Age &amp; Subject to Preview Curriculum
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mb-5">
              {AGE_DESCRIPTIONS[selectedAge].milestone}
            </p>

            {/* Age & Subject Controls */}
            <div className="space-y-3 mb-6">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Child age group">
                {(['3-4', '5-6', '7-8'] as ParentAgeChoice[]).map((age) => {
                  const active = selectedAge === age;
                  return (
                    <button
                      key={age}
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        setSelectedAge(age);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold font-fun border transition cursor-pointer ${
                        active
                          ? 'bg-[#0F294A] text-white border-[#0F294A] shadow-xs'
                          : 'bg-sky-50 hover:bg-sky-100 text-[#0F294A] border-sky-200'
                      }`}
                    >
                      Ages {age}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Learning subject">
                {SUBJECT_TABS.map((tab) => {
                  const active = selectedSubject === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        setSelectedSubject(tab.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold font-fun border transition cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-amber-950 border-amber-400 shadow-xs'
                          : 'bg-white hover:bg-sky-50 text-slate-700 border-sky-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Matched Games Preview */}
            <div className="space-y-2.5 mb-5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Recommended {matchedWorld.title} Games ({AGE_DESCRIPTIONS[selectedAge].title})</span>
                <a
                  href={getRoutePath('world_detail', matchedWorld.id)}
                  onClick={(e) => handleNav(e, 'world_detail', matchedWorld.id)}
                  className="text-sky-700 hover:underline font-fun"
                >
                  See all {matchedWorld.gameCount} →
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {recommendedGames.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      if (onLaunchDemoGame) onLaunchDemoGame(game.id);
                      else onNavigate('demo');
                    }}
                    className="text-left p-3 rounded-2xl bg-[#F6FBFF] hover:bg-sky-50 border border-sky-200 hover:border-sky-400 transition cursor-pointer flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="text-lg mb-1">{game.icon}</div>
                      <div className="text-xs font-black font-fun text-[#0F294A] leading-snug">
                        {game.title}
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                        {game.skills.slice(0, 2).join(' · ')}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold font-fun text-emerald-700 inline-flex items-center gap-1">
                      <Play className="w-3 h-3 fill-current" />
                      <span>Try Free</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Matched Printable Workbooks */}
            {recommendedPrintables.length > 0 && (
              <div className="pt-4 border-t border-sky-100">
                <div className="text-xs font-bold text-slate-500 mb-2">
                  Paired Screen-Free Printable PDFs for Ages {selectedAge}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {recommendedPrintables.map((book) => (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        onViewProduct(book.slug);
                      }}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FFFBF3] hover:bg-amber-50 border border-amber-200 transition text-left cursor-pointer"
                    >
                      <img
                        src={book.coverImage}
                        alt={book.coverAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-contain bg-white border border-amber-100 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold font-fun text-[#0F294A] truncate">
                          {book.name}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          {book.pages ? `${book.pages} Pages` : book.category} · {book.marketplace}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-sky-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>100% Offline Play</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Parental Math Gate</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Up to 4 Sibling Profiles</span>
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: FOR KIDS (Playful Interactive Zone & Rewards) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#FFF7DF] via-[#FFFDF7] to-[#EAF6FF] rounded-3xl border-2 border-amber-200 p-5 sm:p-8 shadow-xs flex flex-col justify-between gap-5 sm:gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-orange-700 font-fun mb-3">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>For Kids · Explore &amp; Collect Stars</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black font-fun text-[#0F294A] mb-3 text-balance">
              Adventure Across 5 Magical Islands!
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed mb-5">
              Feed hungry dinosaurs, race spelling bees, spin the world globe, sort jungle food chains, and unlock shiny golden stickers in your offline album.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="bg-white/95 rounded-2xl border border-amber-200 p-4 flex items-start gap-3">
                <Compass className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-extrabold font-fun text-[#0F294A]">
                    5 Discovery Worlds · 45 Games
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Every island includes 5 adaptive difficulty levels with gentle voice coaching.
                  </p>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl border border-emerald-200 p-4 flex items-start gap-3">
                <Award className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-extrabold font-fun text-[#0F294A]">
                    Interactive Sticker Trophy Book
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Win stars in any world to collect animal, planet, and treasure stickers.
                  </p>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl border border-orange-200 p-4 flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-extrabold font-fun text-[#0F294A]">
                    Colouring &amp; Activity Books
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Print dinosaurs, ABCs, festive mazes, and your 2027 wall calendar for offline fun.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-amber-200/80">
            <a
              href={getRoutePath('demo')}
              onClick={(e) => handleNav(e, 'demo')}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-fun font-black text-sm shadow-[0_3px_0_#15803d] active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Free Kids Demo Now</span>
            </a>

            <a
              href={getRoutePath('store')}
              onClick={(e) => handleNav(e, 'store')}
              className="w-full py-3 px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-fun font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Browse Kids Printables Store</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
