/**
 * Interactive Open-World 3D Wonder World Archipelago Simulator
 * Designed for kids aged 3–8 & parents: left-thumb 360° analog steering + 1-tap camera turn,
 * right-thumb smart Context Action (Talk, Shop, Pick Blossom, Rest at Cottage, Play Game),
 * HOP + Turbo Boost + Horn, floating 3D-tracked speech prompts over friends & portals,
 * guided auto-walk across rainbow bridges, vehicles, and fullscreen mobile view.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Play,
  RotateCw,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Sparkles,
  BookOpen,
  Footprints,
  ArrowUp,
  Star,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Hammer,
  Heart,
  Sun,
  Sunset,
  Moon,
  Undo2,
  MessageCircle,
  ShoppingBag,
  Car,
  Users,
  Flower2,
  Coins,
  Volume2,
  Zap,
  Navigation,
  X,
  LogOut,
  Trash2,
  Grid3x3,
  Check,
} from 'lucide-react';
import { WORLDS, MINI_GAMES_MATRIX } from '../../data/gameMatrix';
import {
  ROOM_COLOUR_CHANGE_EVENT,
  RoomColourId,
  getRoomColourTheme,
  getSavedRoomColourId,
} from '../../data/roomThemes';
import {
  BUNNY_CREATION_CATALOG,
  BUNNY_NPCS,
  BUNNY_SHOP_CATALOG,
  BunnyCreationType,
  BunnyNpcId,
  BunnySandboxSaveState,
  BunnyShopItem,
  BunnyVehicleType,
  getFriendshipTierLabel,
  loadBunnySandboxState,
  PlacedBunnyCreation,
  saveBunnySandboxState,
  WorldTimeOfDay,
} from '../../data/bunnySandboxState';
import {
  BuildPreviewStatus,
  FloatingWorldAnchor,
  mountWonderWorld3DSimulator,
  ProximityDiscovery,
  SimulatorAgeBand,
  SimulatorFocusId,
  WonderWorld3DController,
} from '../../engine/wonderWorld3DScene';
import { soundEngine } from '../../services/soundEngine';

export const WONDER_3D_DIVE_EVENT = 'wwk-3d-dive-world';

interface WonderWorld3DSimulatorProps {
  onNavigate: (route: string, worldId?: string) => void;
  onLaunchDemoGame?: (gameId: string) => void;
}

type ActiveHudPanel = 'none' | 'build' | 'npc' | 'shop' | 'friends';

const WORLD_SIM_OPTIONS: Array<{
  id: SimulatorFocusId;
  shortLabel: string;
  accentHex: string;
}> = [
  { id: 'overview', shortLabel: 'All 5 Worlds', accentHex: '#0F294A' },
  { id: 'world_math', shortLabel: 'Math', accentHex: '#3B82F6' },
  { id: 'world_phonics', shortLabel: 'Phonics', accentHex: '#10B981' },
  { id: 'world_geography', shortLabel: 'Geography', accentHex: '#F59E0B' },
  { id: 'world_science', shortLabel: 'Science', accentHex: '#EC4899' },
  { id: 'world_logic', shortLabel: 'Logic', accentHex: '#8B5CF6' },
];

const AGE_SIM_DETAILS: Record<
  SimulatorAgeBand,
  {
    label: string;
    stage: string;
    skillNote: string;
  }
> = {
  '3-4': {
    label: 'Ages 3–4',
    stage: 'Preschool Starter (1 Star Level)',
    skillNote: 'Counting 1–10, ABC letter sounds, shapes & animal voices.',
  },
  '5-6': {
    label: 'Ages 5–6',
    stage: 'Kindergarten Core (2 Star Levels)',
    skillNote: 'Addition stories, CVC phonics blending, continents & habitats.',
  },
  '7-8': {
    label: 'Ages 7–8',
    stage: 'Primary Explorer (3 Star Levels)',
    skillNote: 'Multiplication blitz, sentence building, solar STEM & logic mazes.',
  },
};

const VEHICLE_BUTTONS: Array<{
  type: BunnyVehicleType;
  label: string;
  shopItemId?: string;
}> = [
  { type: 'walk', label: 'Walk' },
  { type: 'car', label: 'Car', shopItemId: 'ride_car' },
  { type: 'scooter', label: 'Scooter', shopItemId: 'ride_scooter' },
  { type: 'hover', label: 'Hover', shopItemId: 'ride_hover' },
];

const PORTAL_META: Array<{ id: SimulatorFocusId; gameId: string; label: string }> = [
  { id: 'world_math', gameId: 'game_dino_addition', label: 'Play Dino Addition' },
  { id: 'world_phonics', gameId: 'game_word_builder_bee', label: 'Play Word Builder' },
  { id: 'world_geography', gameId: 'game_continent_jigsaw', label: 'Play Continent Jigsaw' },
  { id: 'world_science', gameId: 'game_animal_sound_memory', label: 'Play Animal Sounds' },
  { id: 'world_logic', gameId: 'game_color_shadow_match', label: 'Play Shadow Match' },
];

interface SmoothAnalogJoystickProps {
  onMove: (x: number, z: number) => void;
}

const SmoothAnalogJoystick: React.FC<SmoothAnalogJoystickProps> = ({ onMove }) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const maxRadius = 30;

  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const pad = padRef.current;
      if (!pad) return;
      const rect = pad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      setKnobOffset({ x: dx, y: dy });
      onMove(dx / maxRadius, -dy / maxRadius);
    },
    [onMove]
  );

  const releaseStick = useCallback(() => {
    setKnobOffset({ x: 0, y: 0 });
    onMove(0, 0);
  }, [onMove]);

  return (
    <div
      ref={padRef}
      role="slider"
      aria-label="Smooth 360 Explorer Joystick"
      aria-valuetext={`${Math.round(knobOffset.x)}, ${Math.round(-knobOffset.y)}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 0 && e.pointerType === 'mouse') return;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          updateFromPointer(e.clientX, e.clientY);
        }
      }}
      onPointerUp={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        releaseStick();
      }}
      onPointerCancel={releaseStick}
      className="relative w-[84px] h-[84px] sm:w-24 sm:h-24 rounded-full bg-white/95 border-2 border-sky-300 shadow-md flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing"
      title="Drag smoothly in any direction to steer Wonder Bunny"
    >
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-dashed border-sky-200 pointer-events-none flex items-center justify-center">
        <span className="text-[9px] font-black font-fun text-sky-400 uppercase tracking-wider">Move</span>
      </div>
      <div
        className="absolute w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#0F294A] border-2 border-amber-300 shadow-sm pointer-events-none"
        style={{
          transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
        }}
      />
    </div>
  );
};

export const WonderWorld3DSimulator: React.FC<WonderWorld3DSimulatorProps> = ({
  onNavigate,
  onLaunchDemoGame,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<WonderWorld3DController | null>(null);
  const anchorDomRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [sandboxState, setSandboxState] = useState<BunnySandboxSaveState>(() =>
    loadBunnySandboxState()
  );

  const [focusId, setFocusId] = useState<SimulatorFocusId>('overview');
  const [hoveredId, setHoveredId] = useState<SimulatorFocusId | null>(null);
  const [ageBand, setAgeBand] = useState<SimulatorAgeBand>('5-6');
  const [autoRotate, setAutoRotate] = useState(true);
  const [isExploring, setIsExploring] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activePanel, setActivePanel] = useState<ActiveHudPanel>('none');
  const [activeNpcId, setActiveNpcId] = useState<BunnyNpcId>('npc_bella');
  const [dialogueStep, setDialogueStep] = useState<number>(0);
  const [selectedCreationType, setSelectedCreationType] = useState<BunnyCreationType>('cottage');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [roomColourId, setRoomColourId] = useState<RoomColourId>(() => getSavedRoomColourId());
  const [starsCollected, setStarsCollected] = useState(0);
  const [totalStars, setTotalStars] = useState(15);
  const [proximity, setProximity] = useState<ProximityDiscovery | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [buildSnap, setBuildSnap] = useState(true);
  const [removeMode, setRemoveMode] = useState(false);
  const [buildStatus, setBuildStatus] = useState<BuildPreviewStatus>({
    valid: true,
    reason: 'Ready to build here',
    snapEnabled: true,
    removeMode: false,
    angleDeg: 0,
  });

  const activeRoomTheme = useMemo(() => getRoomColourTheme(roomColourId), [roomColourId]);

  const activeWorld = useMemo(
    () => WORLDS.find((w) => w.id === focusId) || null,
    [focusId]
  );

  const worldGames = useMemo(() => {
    if (!activeWorld) return MINI_GAMES_MATRIX.slice(0, 3);
    return MINI_GAMES_MATRIX.filter((g) => g.worldId === activeWorld.id).slice(0, 3);
  }, [activeWorld]);

  const nearbyNpcMeta = useMemo(
    () => (proximity?.nearNpcId ? BUNNY_NPCS.find((n) => n.id === proximity.nearNpcId) || null : null),
    [proximity?.nearNpcId]
  );

  const activeNpcMeta = useMemo(
    () => BUNNY_NPCS.find((n) => n.id === activeNpcId) || BUNNY_NPCS[0],
    [activeNpcId]
  );

  useEffect(() => {
    saveBunnySandboxState(sandboxState);
  }, [sandboxState]);

  useEffect(() => {
    const syncRoomColour = (e: Event) => {
      const custom = e as CustomEvent<RoomColourId>;
      setRoomColourId(custom.detail || getSavedRoomColourId());
    };
    window.addEventListener(ROOM_COLOUR_CHANGE_EVENT, syncRoomColour);
    return () => window.removeEventListener(ROOM_COLOUR_CHANGE_EVENT, syncRoomColour);
  }, []);

  // Lock page scroll while user is in Full Screen 3D World
  useEffect(() => {
    if (!isFullscreen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEsc);
    };
  }, [isFullscreen]);

  const showQuickNote = useCallback((text: string) => {
    setStatusNote(text);
  }, []);

  useEffect(() => {
    if (!statusNote) return undefined;
    const timer = window.setTimeout(() => setStatusNote(null), 2800);
    return () => window.clearTimeout(timer);
  }, [statusNote]);

  // Listen for external "Dive in 3D" / "Open Full Screen 3D" jumps from homepage
  useEffect(() => {
    const onExternalDive = (e: Event) => {
      const custom = e as CustomEvent<
        SimulatorFocusId | { worldId?: SimulatorFocusId; fullscreen?: boolean }
      >;
      const payload = custom.detail;
      const targetWorld =
        typeof payload === 'string'
          ? payload
          : payload?.worldId || 'overview';
      const expandFull =
        typeof payload === 'object' && payload !== null && Boolean(payload.fullscreen);

      setFocusId(targetWorld);
      setIsExploring(true);
      setActivePanel('none');
      if (expandFull) setIsFullscreen(true);
      controllerRef.current?.diveIntoWorld(targetWorld);
      setDockCollapsed(false);
    };
    window.addEventListener(WONDER_3D_DIVE_EVENT, onExternalDive);
    return () => window.removeEventListener(WONDER_3D_DIVE_EVENT, onExternalDive);
  }, []);

  const openNpcDialogue = useCallback((npcId: BunnyNpcId) => {
    soundEngine.playPop();
    setActiveNpcId(npcId);
    setDialogueStep(0);
    setActivePanel('npc');
    controllerRef.current?.talkToNpc(npcId);
  }, []);

  // Zero-re-render 60fps floating 3D anchor sync
  const handleSyncFloatingAnchors = useCallback((anchors: FloatingWorldAnchor[]) => {
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const el = anchorDomRefs.current[a.id];
      if (!el) continue;
      if (!a.visible) {
        if (el.style.display !== 'none') el.style.display = 'none';
      } else {
        if (el.style.display !== 'inline-flex') el.style.display = 'inline-flex';
        el.style.transform = `translate3d(${Math.round(a.x)}px, ${Math.round(a.y)}px, 0) translate(-50%, -100%)`;
        el.dataset.near = a.isNear ? '1' : '0';
      }
    }
  }, []);

  // Mount Three.js once in isolated canvas container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const initialSandbox = loadBunnySandboxState();

    try {
      const ctrl = mountWonderWorld3DSimulator({
        container,
        initialRoomTheme: getRoomColourTheme(getSavedRoomColourId()),
        initialFocus: 'overview',
        initialAgeBand: '5-6',
        initialTimeOfDay: initialSandbox.timeOfDay,
        initialCreations: initialSandbox.creations,
        initialVehicle: initialSandbox.activeVehicle,
        initialCompanionFollow: initialSandbox.companionActive,
        onSelectWorld: (worldId) => {
          soundEngine.playPop();
          setFocusId(worldId);
        },
        onHoverWorld: (worldId) => {
          setHoveredId(worldId);
        },
        onExploreModeChange: (exploring) => {
          setIsExploring(exploring);
          if (!exploring) {
            setActivePanel('none');
            ctrl.setBuildTool(null);
          }
        },
        onProximityChange: (disc) => {
          setProximity(disc);
        },
        onStarCollected: (collected, total) => {
          setStarsCollected(collected);
          setTotalStars(total);
          if (collected > 0) {
            soundEngine.playStar((collected % 3) + 1);
            setSandboxState((prev) => ({
              ...prev,
              wonderCoins: prev.wonderCoins + 15,
            }));
            showQuickNote(`Collected Star ${collected}/${total}! (+15 Coins)`);
          }
        },
        onCreationsChange: (updated: PlacedBunnyCreation[], meta?: { removed?: boolean }) => {
          soundEngine.playSnap();
          setSandboxState((prev) => ({
            ...prev,
            creations: updated,
            cozyHearts: meta?.removed ? prev.cozyHearts : Math.min(999, prev.cozyHearts + 1),
            wonderCoins: meta?.removed ? prev.wonderCoins + 5 : prev.wonderCoins,
          }));
          if (meta?.removed) {
            showQuickNote('Packed up creation! (+5 Star Dust Coins)');
          }
        },
        onBuildStatusChange: (status: BuildPreviewStatus) => {
          setBuildStatus(status);
        },
        onWorldInteract: (_wId, actionLabel, reward) => {
          soundEngine.playVictory();
          setSandboxState((prev) => ({
            ...prev,
            cozyHearts: Math.min(999, prev.cozyHearts + (reward?.hearts ?? 1)),
            wonderCoins: prev.wonderCoins + (reward?.coins ?? 5),
            flowerGifts: Math.min(99, prev.flowerGifts + (reward?.gifts ?? 0)),
            interactionsCount: prev.interactionsCount + 1,
          }));
          showQuickNote(actionLabel);
        },
        onNpcTalkRequest: (npcId) => {
          openNpcDialogue(npcId);
        },
        onShopOpenRequest: () => {
          soundEngine.playPop();
          setActivePanel('shop');
        },
        onSyncFloatingAnchors: handleSyncFloatingAnchors,
        onContextLost: () => {
          setWebglUnavailable(true);
        },
      });
      controllerRef.current = ctrl;
      return () => {
        ctrl.dispose();
        controllerRef.current = null;
      };
    } catch {
      setWebglUnavailable(true);
      return undefined;
    }
  }, [handleSyncFloatingAnchors, openNpcDialogue, showQuickNote]);

  // Sync control updates without remounting WebGL
  useEffect(() => {
    controllerRef.current?.setAgeBand(ageBand);
  }, [ageBand]);

  useEffect(() => {
    controllerRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    controllerRef.current?.setRoomTheme(activeRoomTheme);
  }, [activeRoomTheme]);

  useEffect(() => {
    controllerRef.current?.setTimeOfDay(sandboxState.timeOfDay);
  }, [sandboxState.timeOfDay]);

  useEffect(() => {
    controllerRef.current?.setVehicle(sandboxState.activeVehicle);
  }, [sandboxState.activeVehicle]);

  useEffect(() => {
    controllerRef.current?.setCompanionFollow(sandboxState.companionActive);
  }, [sandboxState.companionActive]);

  useEffect(() => {
    if (isExploring && activePanel === 'build') {
      controllerRef.current?.setBuildTool(selectedCreationType);
      controllerRef.current?.setBuildSnap(buildSnap);
      controllerRef.current?.setRemoveMode(removeMode);
    } else {
      controllerRef.current?.setBuildTool(null);
      setRemoveMode(false);
    }
  }, [isExploring, activePanel, selectedCreationType, buildSnap, removeMode]);

  useEffect(() => {
    if (!isExploring) return undefined;
    const onShortcut = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyB') {
        soundEngine.playPop();
        setActivePanel((p) => (p === 'build' ? 'none' : 'build'));
      } else if (e.key === 'Escape' && activePanel !== 'none') {
        setActivePanel('none');
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [isExploring, activePanel]);

  const handleSelectFocus = useCallback(
    (id: SimulatorFocusId) => {
      soundEngine.playPop();
      setFocusId(id);
      if (isExploring) {
        controllerRef.current?.diveIntoWorld(id);
      } else {
        controllerRef.current?.setFocusWorld(id);
      }
    },
    [isExploring]
  );

  const handleDiveWorld = useCallback(
    (targetId?: SimulatorFocusId) => {
      soundEngine.playPop();
      const destination = targetId || (focusId === 'overview' ? 'overview' : focusId);
      setFocusId(destination);
      setIsExploring(true);
      setActivePanel('none');
      controllerRef.current?.diveIntoWorld(destination);
    },
    [focusId]
  );

  const handleExitDive = useCallback(() => {
    soundEngine.playPop();
    setIsExploring(false);
    setActivePanel('none');
    setRemoveMode(false);
    setProximity(null);
    controllerRef.current?.setBuildTool(null);
    controllerRef.current?.setExploreMode(false);
  }, []);

  const handleExitGame = useCallback(() => {
    soundEngine.playPop();
    setIsExploring(false);
    setIsFullscreen(false);
    setActivePanel('none');
    setRemoveMode(false);
    setProximity(null);
    controllerRef.current?.setBuildTool(null);
    controllerRef.current?.setExploreMode(false);
  }, []);

  const cycleTimeOfDay = useCallback(() => {
    soundEngine.playPop();
    const order: WorldTimeOfDay[] = ['day', 'sunset', 'night'];
    setSandboxState((prev) => {
      const next = order[(order.indexOf(prev.timeOfDay) + 1) % order.length];
      return { ...prev, timeOfDay: next };
    });
  }, []);

  const handlePlaceHere = useCallback(() => {
    if (!isExploring) return;
    if (removeMode) {
      const removed = controllerRef.current?.removeNearestCreation();
      if (!removed) {
        showQuickNote('Walk near or tap any placed creation to pack it up!');
      }
      return;
    }
    const placed = controllerRef.current?.placeCreationAtBunny(selectedCreationType);
    if (placed) {
      const itemMeta = BUNNY_CREATION_CATALOG.find((c) => c.type === selectedCreationType);
      showQuickNote(`Built ${itemMeta?.shortName || 'Creation'}! (+1 Heart)`);
    } else {
      showQuickNote(buildStatus.reason || 'Drive or walk onto clear island land to build!');
    }
  }, [isExploring, removeMode, selectedCreationType, buildStatus.reason, showQuickNote]);

  const handleUndoBuild = useCallback(() => {
    soundEngine.playPop();
    controllerRef.current?.undoLastCreation();
  }, []);

  const setMove = useCallback((x: number, z: number) => {
    controllerRef.current?.setMoveInput(x, z);
  }, []);

  const handleSelectVehicle = useCallback(
    (vType: BunnyVehicleType, shopItemId?: string) => {
      soundEngine.playPop();
      if (vType !== 'walk' && shopItemId && !sandboxState.unlockedItemIds.includes(shopItemId)) {
        setActivePanel('shop');
        showQuickNote('Unlock this ride for free in Wonder Village Shop!');
        return;
      }
      setSandboxState((prev) => ({ ...prev, activeVehicle: vType }));
      showQuickNote(
        vType === 'walk'
          ? 'Walking on foot'
          : vType === 'car'
            ? 'Driving Bunny Roadster Car!'
            : vType === 'scooter'
              ? 'Cruising on Blossom Scooter!'
              : 'Gliding on Starlight Hoverboard!'
      );
    },
    [sandboxState.unlockedItemIds, showQuickNote]
  );

  const handleShopAction = useCallback(
    (item: BunnyShopItem) => {
      soundEngine.playPop();
      const alreadyUnlocked = sandboxState.unlockedItemIds.includes(item.id);

      if (item.category === 'Ride' && item.vehicleType) {
        if (alreadyUnlocked) {
          setSandboxState((prev) => ({ ...prev, activeVehicle: item.vehicleType! }));
          setActivePanel('none');
          showQuickNote(`Equipped ${item.name}!`);
          return;
        }
        if (sandboxState.wonderCoins < item.priceCoins) {
          showQuickNote('Collect stars or chat with friends to earn more coins!');
          return;
        }
        soundEngine.playVictory();
        setSandboxState((prev) => ({
          ...prev,
          wonderCoins: prev.wonderCoins - item.priceCoins,
          unlockedItemIds: [...prev.unlockedItemIds, item.id],
          activeVehicle: item.vehicleType!,
        }));
        setActivePanel('none');
        showQuickNote(`Unlocked & driving ${item.name}!`);
        return;
      }

      if (item.category === 'Gift') {
        if (sandboxState.wonderCoins < item.priceCoins) {
          showQuickNote('Need 20 Coins — chat with friends or collect stars!');
          return;
        }
        soundEngine.playVictory();
        setSandboxState((prev) => ({
          ...prev,
          wonderCoins: prev.wonderCoins - item.priceCoins,
          flowerGifts: prev.flowerGifts + 2,
        }));
        showQuickNote('Added +2 Rainbow Blossom Gifts!');
        return;
      }

      if (item.category === 'Home' && item.creationType) {
        if (sandboxState.wonderCoins < item.priceCoins) {
          showQuickNote(`Need ${item.priceCoins} Coins to craft ${item.name}!`);
          return;
        }
        const placed = controllerRef.current?.placeCreationAtBunny(item.creationType);
        if (!placed) {
          showQuickNote('Move onto island land or the hub plaza first to build!');
          return;
        }
        soundEngine.playVictory();
        setSandboxState((prev) => ({
          ...prev,
          wonderCoins: prev.wonderCoins - item.priceCoins,
        }));
        setActivePanel('none');
        showQuickNote(`Built ${item.name}!`);
      }
    },
    [sandboxState.unlockedItemIds, sandboxState.wonderCoins, showQuickNote]
  );

  const handleChatCycle = useCallback(() => {
    soundEngine.playPop();
    setDialogueStep((prev) => prev + 1);
    setSandboxState((prev) => ({
      ...prev,
      wonderCoins: prev.wonderCoins + 5,
      interactionsCount: prev.interactionsCount + 1,
    }));
    showQuickNote(`Chatted with ${activeNpcMeta.name}! (+5 Coins)`);
  }, [activeNpcMeta.name, showQuickNote]);

  const handleGiveFlowerGift = useCallback(() => {
    if (sandboxState.flowerGifts <= 0) {
      showQuickNote('Out of blossoms — pick flowers in your garden or visit Village Shop!');
      return;
    }
    soundEngine.playVictory();
    setDialogueStep(-1);
    setSandboxState((prev) => ({
      ...prev,
      flowerGifts: prev.flowerGifts - 1,
      cozyHearts: Math.min(999, prev.cozyHearts + 2),
      friendHearts: {
        ...prev.friendHearts,
        [activeNpcMeta.id]: (prev.friendHearts[activeNpcMeta.id] || 1) + 2,
      },
    }));
    showQuickNote(`${activeNpcMeta.name} loved your blossom! (+2 Hearts)`);
  }, [activeNpcMeta.id, activeNpcMeta.name, sandboxState.flowerGifts, showQuickNote]);

  const handleToggleCompanion = useCallback(() => {
    soundEngine.playVictory();
    setSandboxState((prev) => {
      const next = !prev.companionActive;
      showQuickNote(
        next
          ? prev.activeVehicle === 'car'
            ? 'Bella Bunny hopped in your Roadster passenger seat!'
            : 'Bella Bunny is exploring alongside you!'
          : 'Bella Bunny returned to the Hub Cottage.'
      );
      return { ...prev, companionActive: next };
    });
  }, [showQuickNote]);

  const hoveredWorld = useMemo(
    () => WORLDS.find((w) => w.id === hoveredId) || null,
    [hoveredId]
  );

  const featuredGame = useMemo(() => {
    if (proximity?.gameId) {
      return { id: proximity.gameId, title: proximity.gameTitle || 'Play Game' };
    }
    if (activeWorld && worldGames[0]) {
      return { id: worldGames[0].id, title: worldGames[0].title };
    }
    return { id: 'game_dino_addition', title: 'Dino Addition' };
  }, [proximity, activeWorld, worldGames]);

  // Smart single-tap Context Action button configuration (adapts automatically to what Bunny is near!)
  const smartAction = useMemo(() => {
    if (nearbyNpcMeta) {
      return {
        label: `Talk: ${nearbyNpcMeta.name.split(' ')[0]}`,
        tone: 'bg-pink-600 hover:bg-pink-700 text-white border-pink-700',
        run: () => openNpcDialogue(nearbyNpcMeta.id),
      };
    }
    if (proximity?.nearShop) {
      return {
        label: 'Open Shop',
        tone: 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600',
        run: () => {
          soundEngine.playPop();
          setActivePanel('shop');
        },
      };
    }
    if (proximity?.nearPortal && proximity.gameId) {
      return {
        label: `Play ${featuredGame.title}`,
        tone: 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700',
        run: () => {
          soundEngine.playPop();
          if (isFullscreen) setIsFullscreen(false);
          if (onLaunchDemoGame) onLaunchDemoGame(featuredGame.id);
          else onNavigate('demo');
        },
      };
    }
    if (proximity?.nearCreationType === 'cottage') {
      return {
        label: 'Cozy Rest',
        tone: 'bg-rose-500 hover:bg-rose-600 text-white border-rose-600',
        run: () => controllerRef.current?.triggerBunnyAction('rest'),
      };
    }
    if (proximity?.nearCreationType === 'picnic') {
      return {
        label: 'Picnic Break',
        tone: 'bg-rose-500 hover:bg-rose-600 text-white border-rose-600',
        run: () => controllerRef.current?.triggerBunnyAction('rest'),
      };
    }
    if (proximity?.nearCreationType === 'flowerbed') {
      return {
        label: 'Pick Blossom',
        tone: 'bg-pink-500 hover:bg-pink-600 text-white border-pink-600',
        run: () => controllerRef.current?.triggerBunnyAction('interact'),
      };
    }
    if (proximity?.nearCreationType === 'tree') {
      return {
        label: 'Pick Apples',
        tone: 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700',
        run: () => controllerRef.current?.triggerBunnyAction('interact'),
      };
    }
    if (proximity?.nearCreationType === 'fountain') {
      return {
        label: 'Star Wish',
        tone: 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600',
        run: () => controllerRef.current?.triggerBunnyAction('interact'),
      };
    }
    return {
      label: 'Interact / Live',
      tone: 'bg-rose-500 hover:bg-rose-600 text-white border-rose-600',
      run: () => controllerRef.current?.triggerBunnyAction('interact'),
    };
  }, [
    featuredGame.id,
    featuredGame.title,
    isFullscreen,
    nearbyNpcMeta,
    onLaunchDemoGame,
    onNavigate,
    openNpcDialogue,
    proximity?.gameId,
    proximity?.nearCreationType,
    proximity?.nearPortal,
    proximity?.nearShop,
  ]);

  const activeNpcSpeech = useMemo(() => {
    if (dialogueStep === -1) return activeNpcMeta.giftThanks;
    if (dialogueStep === 0) return activeNpcMeta.greetings[0];
    const pool = [...activeNpcMeta.greetings.slice(1), ...activeNpcMeta.storyReplies];
    return pool[(dialogueStep - 1) % pool.length] || activeNpcMeta.greetings[0];
  }, [activeNpcMeta, dialogueStep]);

  const timeIcon =
    sandboxState.timeOfDay === 'sunset' ? (
      <Sunset className="w-3.5 h-3.5 text-orange-600" />
    ) : sandboxState.timeOfDay === 'night' ? (
      <Moon className="w-3.5 h-3.5 text-indigo-700" />
    ) : (
      <Sun className="w-3.5 h-3.5 text-amber-500" />
    );

  const timeLabel =
    sandboxState.timeOfDay === 'sunset'
      ? 'Sunset'
      : sandboxState.timeOfDay === 'night'
        ? 'Starry'
        : 'Day';

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-[90] w-screen h-[100dvh] bg-[#EBF6FF] overflow-hidden'
          : 'relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-sky-200 shadow-lg bg-[#EBF6FF]'
      }
    >
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={mountRef}
        className={
          isFullscreen
            ? 'w-full h-full touch-none select-none'
            : 'w-full h-[420px] sm:h-[540px] lg:h-[600px] touch-none select-none'
        }
        aria-label="Interactive 3D Wonder World Kids Open-World Simulator"
      />

      {/* 60fps World-to-Screen Floating Interactive Prompt Badges (Zero Re-Render) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {BUNNY_NPCS.map((npc) => (
          <button
            key={npc.id}
            ref={(el) => {
              anchorDomRefs.current[npc.id] = el;
            }}
            type="button"
            style={{ display: 'none', top: 0, left: 0 }}
            onClick={() => openNpcDialogue(npc.id)}
            className="pointer-events-auto absolute px-2.5 py-1 rounded-xl bg-white/95 hover:bg-pink-50 border-2 border-pink-400 text-[#0F294A] font-fun font-black text-[11px] shadow-md items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <MessageCircle className="w-3 h-3 text-pink-600 shrink-0" />
            <span>{npc.name.split(' ')[0]}</span>
          </button>
        ))}

        <button
          ref={(el) => {
            anchorDomRefs.current['shop_hub'] = el;
          }}
          type="button"
          style={{ display: 'none', top: 0, left: 0 }}
          onClick={() => {
            soundEngine.playPop();
            setActivePanel('shop');
          }}
          className="pointer-events-auto absolute px-2.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-white text-amber-950 font-fun font-black text-[11px] shadow-md items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ShoppingBag className="w-3 h-3 shrink-0" />
          <span>Shop</span>
        </button>

        {PORTAL_META.map((pm) => (
          <button
            key={pm.id}
            ref={(el) => {
              anchorDomRefs.current[`portal_${pm.id}`] = el;
            }}
            type="button"
            style={{ display: 'none', top: 0, left: 0 }}
            onClick={() => {
              soundEngine.playPop();
              if (isFullscreen) setIsFullscreen(false);
              if (onLaunchDemoGame) onLaunchDemoGame(pm.gameId);
              else onNavigate('demo');
            }}
            className="pointer-events-auto absolute px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 border-2 border-white text-white font-fun font-black text-[11px] shadow-md items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3 h-3 fill-current shrink-0" />
            <span>{pm.label}</span>
          </button>
        ))}
      </div>

      {/* WebGL Safety Fallback */}
      {webglUnavailable && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-[#EBF6FF] z-30">
          <Compass className="w-12 h-12 text-sky-600 mb-3" />
          <h3 className="text-xl font-black font-fun text-[#0F294A] mb-2">
            5 Wonder Worlds Explorer
          </h3>
          <p className="text-sm text-slate-600 max-w-md mb-5">
            Explore all 45 educational mini-games across Math, Phonics, Geography, Animal Science, and Brain Logic.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('demo')}
            className="px-6 py-3 rounded-full bg-emerald-600 text-white font-fun font-bold text-sm cursor-pointer"
          >
            Launch Interactive Demo
          </button>
        </div>
      )}

      {/* Top-Left Compact Location & Stats Badge (Uncluttered Viewport Center!) */}
      <div className="absolute top-2.5 sm:top-3.5 left-2.5 sm:left-3.5 max-w-[235px] sm:max-w-[330px] pointer-events-auto z-20">
        <div className="bg-white/95 border border-sky-200 rounded-xl sm:rounded-2xl px-2.5 sm:px-3.5 py-1.5 sm:py-2 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-black font-fun text-[#0F294A] truncate">
              {activeWorld
                ? `${activeWorld.icon} ${activeWorld.title}`
                : hoveredWorld
                  ? `Tap: ${hoveredWorld.title}`
                  : isExploring
                    ? 'Wonder Hub Village'
                    : '5 Wonder Worlds'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-bold font-fun text-slate-600 mt-0.5 tabular-nums">
            <span className="inline-flex items-center gap-0.5 text-amber-800">
              <Star className="w-3 h-3 fill-amber-500 text-amber-600" />
              {starsCollected}/{totalStars}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-0.5 text-yellow-800">
              <Coins className="w-3 h-3 text-amber-600" />
              {sandboxState.wonderCoins}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-0.5 text-rose-700">
              <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
              {sandboxState.cozyHearts}
            </span>
          </div>

          {(statusNote || isExploring) && (
            <div className="text-[10px] sm:text-[11px] font-semibold text-sky-800 mt-0.5 truncate">
              {statusNote
                ? statusNote
                : nearbyNpcMeta
                  ? `Next to ${nearbyNpcMeta.name} — tap Talk!`
                  : proximity?.nearShop
                    ? 'At Village Shop — tap Open Shop!'
                    : 'Drag stick to move · Tap friends or land!'}
            </div>
          )}
        </div>
      </div>

      {/* Top-Right Ergonomic Toolbar (Friends, Shop, Build, Sky, Full Screen, Exit Game) */}
      <div className="absolute top-2.5 sm:top-3.5 right-2.5 sm:right-3.5 z-20 flex items-center gap-1 sm:gap-1.5 flex-wrap justify-end max-w-[215px] sm:max-w-none pointer-events-auto">
        {isExploring && (
          <>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setActivePanel((p) => (p === 'friends' ? 'none' : 'friends'));
              }}
              aria-pressed={activePanel === 'friends'}
              className={`px-2 sm:px-2.5 py-1.5 rounded-xl border font-fun font-bold text-[11px] sm:text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer transition ${
                activePanel === 'friends'
                  ? 'bg-pink-600 border-pink-700 text-white'
                  : 'bg-white/95 hover:bg-pink-50 border-pink-200 text-pink-900'
              }`}
              title="See all friends & visit Bella Bunny"
            >
              <Users className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Friends</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setActivePanel((p) => (p === 'shop' ? 'none' : 'shop'));
              }}
              aria-pressed={activePanel === 'shop'}
              className={`px-2 sm:px-2.5 py-1.5 rounded-xl border font-fun font-bold text-[11px] sm:text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer transition ${
                activePanel === 'shop'
                  ? 'bg-amber-500 border-amber-600 text-white'
                  : 'bg-white/95 hover:bg-amber-50 border-amber-200 text-amber-900'
              }`}
              title="Open Village Shop"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Shop</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setActivePanel((p) => (p === 'build' ? 'none' : 'build'));
              }}
              aria-pressed={activePanel === 'build'}
              className={`px-2 sm:px-2.5 py-1.5 rounded-xl border font-fun font-bold text-[11px] sm:text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer transition ${
                activePanel === 'build'
                  ? 'bg-violet-600 border-violet-700 text-white'
                  : 'bg-white/95 hover:bg-violet-50 border-violet-200 text-violet-900'
              }`}
              title="Open Village Builder (Shortcut: B)"
            >
              <Hammer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Build</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={cycleTimeOfDay}
          className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-white/95 hover:bg-amber-50 border border-sky-200 text-[#0F294A] font-fun font-bold text-[11px] sm:text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer transition"
          title="Switch Day, Sunset, or Starry Night lighting"
        >
          {timeIcon}
          <span className="hidden md:inline">{timeLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            setIsFullscreen((prev) => !prev);
          }}
          aria-label={isFullscreen ? 'Exit Full Screen 3D World' : 'Expand Full Screen 3D World'}
          className="px-2.5 py-1.5 rounded-xl bg-[#0F294A] hover:bg-sky-900 text-white font-fun font-bold text-[11px] sm:text-xs shadow-sm inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit Full</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Full Screen</span>
            </>
          )}
        </button>

        {(isExploring || isFullscreen) && (
          <button
            type="button"
            onClick={handleExitGame}
            aria-label="Exit 3D Game"
            className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 border border-rose-700 text-white font-fun font-black text-[11px] sm:text-xs shadow-sm inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
            title="Exit Wonder Bunny 3D Game back to site overview"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit Game</span>
          </button>
        )}
      </div>

      {/* Aerial Overview Action Strip (Clean centered call-to-play before diving) */}
      {!isExploring && !webglUnavailable && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 ${
            dockCollapsed ? 'bottom-12' : 'bottom-[116px] sm:bottom-20'
          } z-20 flex flex-wrap items-center justify-center gap-2 w-[92%] max-w-[540px] pointer-events-auto transition-all`}
        >
          <button
            type="button"
            onClick={() => handleDiveWorld(focusId)}
            className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 border-2 border-white font-fun font-black text-xs sm:text-sm inline-flex items-center gap-2 transition cursor-pointer shadow-md whitespace-nowrap"
          >
            <Footprints className="w-4 h-4" />
            <span>
              {activeWorld ? `Dive Into ${activeWorld.title.split(' ')[0]}` : 'Play as Wonder Bunny'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              if (isFullscreen) setIsFullscreen(false);
              if (onLaunchDemoGame) onLaunchDemoGame(featuredGame.id);
              else onNavigate('demo');
            }}
            className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white border-2 border-white font-fun font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition cursor-pointer shadow-md whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play {featuredGame.title}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              if (isFullscreen) setIsFullscreen(false);
              if (activeWorld) onNavigate('world_detail', activeWorld.id);
              else onNavigate('worlds');
            }}
            className="hidden sm:inline-flex px-3.5 py-2.5 rounded-2xl bg-white/95 hover:bg-sky-50 border border-sky-200 text-[#0F294A] font-fun font-bold text-xs items-center gap-1.5 transition cursor-pointer shadow-sm whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-sky-700" />
            <span>{activeWorld ? 'Curriculum' : 'All 45 Games'}</span>
          </button>
        </div>
      )}

      {/* SINGLE CENTERED MODAL (Friends / NPC Dialogue / Village Shop) — keeps center open for Build Blueprint! */}
      {isExploring && activePanel !== 'none' && activePanel !== 'build' && (
        <div className="absolute top-[74px] sm:top-16 left-1/2 -translate-x-1/2 w-[94%] max-w-[460px] z-30 pointer-events-auto">
          {activePanel === 'friends' && (
            <div className="bg-white/95 border-2 border-pink-300 rounded-2xl p-3 shadow-lg max-h-[270px] overflow-y-auto">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div>
                  <h4 className="text-sm font-black font-fun text-[#0F294A]">
                    Island Friends &amp; Sweetheart
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Tap Go Visit to walk/drive straight to any friend across the islands.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePanel('none')}
                  aria-label="Close friends list"
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {BUNNY_NPCS.map((npc) => {
                  const hearts = sandboxState.friendHearts[npc.id] || 1;
                  return (
                    <div
                      key={npc.id}
                      className="p-2 rounded-xl bg-pink-50/70 border border-pink-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black font-fun text-[#0F294A] truncate">
                          {npc.name}
                        </div>
                        <div className="text-[10px] font-semibold text-pink-800 truncate">
                          {getFriendshipTierLabel(hearts, npc.isSweetheart)} · {hearts} Hearts
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setActivePanel('none');
                            controllerRef.current?.navigateToNpc(npc.id);
                            showQuickNote(`Heading to ${npc.name}!`);
                          }}
                          className="px-2 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-fun font-bold text-[10px] inline-flex items-center gap-0.5 cursor-pointer"
                          title="Walk or drive automatically to this friend"
                        >
                          <Navigation className="w-3 h-3" />
                          <span>Go</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openNpcDialogue(npc.id)}
                          className="px-2 py-1 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-fun font-bold text-[10px] cursor-pointer"
                        >
                          Talk
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activePanel === 'npc' && (
            <div className="bg-white/95 border-2 border-pink-300 rounded-2xl p-3 shadow-lg">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: activeNpcMeta.colorHex }}
                    />
                    <h4 className="text-sm font-black font-fun text-[#0F294A] truncate">
                      {activeNpcMeta.name}
                    </h4>
                    <span className="text-[10px] font-bold font-fun text-pink-800">
                      {getFriendshipTierLabel(
                        sandboxState.friendHearts[activeNpcMeta.id] || 1,
                        activeNpcMeta.isSweetheart
                      )}{' '}
                      · {sandboxState.friendHearts[activeNpcMeta.id] || 1} Hearts
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">{activeNpcMeta.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePanel('none')}
                  aria-label="Close character chat"
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="mt-2 p-2.5 rounded-xl bg-pink-50/80 border border-pink-200 text-xs font-semibold text-[#0F294A] leading-relaxed">
                &ldquo;{activeNpcSpeech}&rdquo;
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleChatCycle}
                  className="px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-fun font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat (+5 Coins)</span>
                </button>

                <button
                  type="button"
                  onClick={handleGiveFlowerGift}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-fun font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Flower2 className="w-3.5 h-3.5" />
                  <span>Give Blossom ({sandboxState.flowerGifts})</span>
                </button>

                {activeNpcMeta.id === 'npc_bella' && (
                  <button
                    type="button"
                    onClick={handleToggleCompanion}
                    className="px-2.5 py-1.5 rounded-xl bg-pink-100 hover:bg-pink-200 border border-pink-300 text-pink-950 font-fun font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>{sandboxState.companionActive ? 'Stop Hanging Out' : 'Hang Out / Ride Car'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    if (isFullscreen) setIsFullscreen(false);
                    if (onLaunchDemoGame) onLaunchDemoGame(activeNpcMeta.gameId);
                    else onNavigate('demo');
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-fun font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Play {activeNpcMeta.gameTitle}</span>
                </button>
              </div>
            </div>
          )}

          {activePanel === 'shop' && (
            <div className="bg-white/95 border-2 border-amber-300 rounded-2xl p-3 shadow-lg max-h-[260px] overflow-y-auto">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div>
                  <h4 className="text-sm font-black font-fun text-[#0F294A]">
                    Wonder Village Shop · {sandboxState.wonderCoins} Coins
                  </h4>
                  <p className="text-[10px] font-semibold text-slate-500">
                    Free in-world coins earned from stars, gardens &amp; chatting.
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setActivePanel('none');
                      controllerRef.current?.navigateToShop();
                      showQuickNote('Heading to Village Shop Booth!');
                    }}
                    className="px-2 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-fun font-bold text-[10px] cursor-pointer"
                  >
                    Go to Booth
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePanel('none')}
                    aria-label="Close village shop"
                    className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {BUNNY_SHOP_CATALOG.map((item) => {
                  const isRide = item.category === 'Ride';
                  const unlocked = isRide && sandboxState.unlockedItemIds.includes(item.id);
                  const equipped = isRide && sandboxState.activeVehicle === item.vehicleType;
                  return (
                    <div
                      key={item.id}
                      className="p-2 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-black font-fun text-[#0F294A] truncate">
                          {item.name}
                        </div>
                        <div className="text-[10px] text-slate-600 line-clamp-1">{item.description}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleShopAction(item)}
                        className={`px-2 py-1 rounded-lg font-fun font-bold text-[10px] shrink-0 cursor-pointer transition ${
                          equipped
                            ? 'bg-[#0F294A] text-white'
                            : unlocked
                              ? 'bg-sky-600 hover:bg-sky-700 text-white'
                              : 'bg-amber-400 hover:bg-amber-300 text-amber-950'
                        }`}
                      >
                        {equipped ? 'Riding' : unlocked ? 'Equip' : `${item.priceCoins} Coins`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      )}

      {/* ERGONOMIC BOTTOM-LEFT: 360° Thumbstick + Camera Turn Left/Right */}
      {isExploring && (
        <div
          className={`absolute left-2.5 sm:left-4 ${
            dockCollapsed ? 'bottom-12' : 'bottom-[118px] sm:bottom-24'
          } z-20 flex items-end gap-2 pointer-events-auto select-none transition-all`}
        >
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Turn Camera Left"
                onClick={() => controllerRef.current?.nudgeCameraYaw(-0.45)}
                className="w-8 h-7 rounded-lg bg-white/95 hover:bg-sky-100 border border-sky-200 flex items-center justify-center text-[#0F294A] cursor-pointer shadow-xs"
                title="Rotate camera left"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Walk Forward"
                onPointerDown={() => setMove(0, 1)}
                onPointerUp={() => setMove(0, 0)}
                onPointerLeave={() => setMove(0, 0)}
                onPointerCancel={() => setMove(0, 0)}
                className="w-8 h-7 rounded-lg bg-white/95 hover:bg-sky-100 active:bg-sky-200 border border-sky-200 flex items-center justify-center text-[#0F294A] cursor-pointer shadow-xs"
                title="Hold to move forward"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Turn Camera Right"
                onClick={() => controllerRef.current?.nudgeCameraYaw(0.45)}
                className="w-8 h-7 rounded-lg bg-white/95 hover:bg-sky-100 border border-sky-200 flex items-center justify-center text-[#0F294A] cursor-pointer shadow-xs"
                title="Rotate camera right"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>
            <SmoothAnalogJoystick onMove={setMove} />
          </div>
        </div>
      )}

      {/* ERGONOMIC BOTTOM-RIGHT: Rides + Smart Context Action + HOP + Turbo Dash */}
      {isExploring && (
        <div
          className={`absolute right-2.5 sm:right-4 ${
            dockCollapsed ? 'bottom-12' : 'bottom-[118px] sm:bottom-24'
          } z-20 flex flex-col items-end gap-1.5 pointer-events-auto select-none transition-all`}
        >
          {/* Quick Ride Switcher + Bella Companion */}
          <div className="flex items-center gap-1 bg-white/95 border border-sky-200 rounded-xl p-1 shadow-sm">
            <Car className="w-3.5 h-3.5 text-sky-700 ml-1 hidden sm:inline" />
            {VEHICLE_BUTTONS.map((vb) => {
              const selected = sandboxState.activeVehicle === vb.type;
              const unlocked = !vb.shopItemId || sandboxState.unlockedItemIds.includes(vb.shopItemId);
              return (
                <button
                  key={vb.type}
                  type="button"
                  onClick={() => handleSelectVehicle(vb.type, vb.shopItemId)}
                  className={`px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold font-fun cursor-pointer transition ${
                    selected
                      ? 'bg-[#0F294A] text-white'
                      : unlocked
                        ? 'hover:bg-sky-100 text-[#0F294A]'
                        : 'text-slate-400 hover:bg-amber-50'
                  }`}
                >
                  {vb.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleToggleCompanion}
              className={`px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold font-fun border cursor-pointer transition ${
                sandboxState.companionActive
                  ? 'bg-pink-500 border-pink-600 text-white'
                  : 'bg-pink-50 border-pink-200 text-pink-900 hover:bg-pink-100'
              }`}
              title="Bring Bella Bunny along with you or in your car!"
            >
              {sandboxState.companionActive ? 'Bella On' : '+Bella'}
            </button>
          </div>

          {/* Primary Smart Context Action + Boost + HOP */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={smartAction.run}
              className={`px-3 sm:px-4 h-10 sm:h-11 rounded-2xl border-2 font-fun font-black text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-md cursor-pointer active:scale-95 transition whitespace-nowrap ${smartAction.tone}`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{smartAction.label}</span>
            </button>

            {sandboxState.activeVehicle !== 'walk' && (
              <button
                type="button"
                aria-label="Honk Vehicle Horn"
                onClick={() => {
                  soundEngine.playTrainWhistle();
                  controllerRef.current?.honkHorn();
                }}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-pink-500 hover:bg-pink-600 active:scale-95 border-2 border-white text-white flex items-center justify-center cursor-pointer shadow-md"
                title="Beep Horn!"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              aria-label="Turbo Dash Boost"
              onClick={() => {
                soundEngine.playPop();
                controllerRef.current?.triggerBoost();
              }}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-sky-600 hover:bg-sky-700 active:scale-95 border-2 border-white text-white flex items-center justify-center cursor-pointer shadow-md"
              title="Speed Boost!"
            >
              <Zap className="w-4 h-4 fill-current" />
            </button>

            <button
              type="button"
              aria-label="Bunny Hop Jump"
              onClick={() => {
                soundEngine.playPop();
                controllerRef.current?.triggerJump();
              }}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-amber-400 hover:bg-amber-300 active:scale-95 border-2 border-white flex items-center justify-center text-amber-950 font-fun font-black text-xs cursor-pointer shadow-md"
              title="Hop!"
            >
              HOP
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Go-To World & Age Dock OR Live Architectural Build Dock */}
      <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 w-[96%] sm:w-[94%] max-w-[940px] flex flex-col items-center pointer-events-none z-20">
        {isExploring && activePanel === 'build' ? (
          <div className="pointer-events-auto w-full bg-white/95 border-2 border-violet-300 rounded-2xl px-2.5 sm:px-3.5 py-2 shadow-lg flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs sm:text-sm font-black font-fun text-violet-950 whitespace-nowrap">
                  Village Builder ({sandboxState.creations.length}/60)
                </span>
                <span
                  className={`text-[10px] sm:text-[11px] font-bold font-fun truncate ${
                    buildStatus.valid ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {buildStatus.reason}
                </span>
              </div>

              <div className="flex items-center gap-1 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    controllerRef.current?.rotateBuildPreview(Math.PI / 4);
                  }}
                  className="px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0F294A] font-fun font-bold text-[10px] sm:text-[11px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title="Rotate 3D blueprint 45° (Shortcut: R)"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>{buildStatus.angleDeg}°</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setBuildSnap((s) => !s);
                  }}
                  aria-pressed={buildSnap}
                  className={`px-2 py-1 rounded-lg border font-fun font-bold text-[10px] sm:text-[11px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    buildSnap
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                  title="Snap creations neatly to 0.5m village grid"
                >
                  <Grid3x3 className="w-3 h-3" />
                  <span>{buildSnap ? 'Snap On' : 'Free'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setRemoveMode((m) => !m);
                  }}
                  aria-pressed={removeMode}
                  className={`px-2 py-1 rounded-lg border font-fun font-bold text-[10px] sm:text-[11px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    removeMode
                      ? 'bg-rose-600 border-rose-700 text-white'
                      : 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-900'
                  }`}
                  title="Tap any placed build to pack it up (+5 Coins)"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Pack Up</span>
                </button>

                <button
                  type="button"
                  onClick={handleUndoBuild}
                  aria-label="Undo last creation"
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  title="Undo last creation"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handlePlaceHere}
                  className={`px-2.5 py-1 rounded-lg font-fun font-bold text-[10px] sm:text-[11px] text-white cursor-pointer whitespace-nowrap transition ${
                    removeMode
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-violet-600 hover:bg-violet-700'
                  }`}
                >
                  {removeMode ? 'Pack Up Nearest' : '+ Place Here'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setActivePanel('none');
                  }}
                  aria-label="Exit build mode"
                  className="px-2 py-1 rounded-lg bg-[#0F294A] hover:bg-sky-900 text-white font-fun font-bold text-[10px] sm:text-[11px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-3 h-3" />
                  <span>Done</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
              {BUNNY_CREATION_CATALOG.map((item) => {
                const active = !removeMode && selectedCreationType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setRemoveMode(false);
                      setSelectedCreationType(item.type);
                    }}
                    className={`px-2 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold font-fun border transition cursor-pointer truncate ${
                      active
                        ? 'bg-violet-600 border-violet-700 text-white shadow-xs'
                        : 'bg-sky-50/70 hover:bg-sky-100 border-sky-200 text-[#0F294A]'
                    }`}
                    title={item.description}
                  >
                    {item.shortName}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setDockCollapsed((prev) => !prev);
              }}
              className="pointer-events-auto mb-1 px-3 py-1 rounded-full bg-white/95 border border-sky-200 text-[#0F294A] font-fun font-bold text-[11px] shadow-xs inline-flex items-center gap-1 hover:bg-sky-50 cursor-pointer transition"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5 text-sky-700" />
                  <span>Show 3D Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-sky-700" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div className="pointer-events-auto w-full bg-white/95 border border-sky-200 rounded-2xl px-2.5 sm:px-3.5 py-2 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 sm:gap-2.5">
                {/* Go-To Any World Selector */}
                <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0">
                  {WORLD_SIM_OPTIONS.map((opt) => {
                    const isSelected = focusId === opt.id;
                    const displayLabel =
                      isExploring && opt.id === 'overview' ? 'Hub Home' : opt.shortLabel;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectFocus(opt.id)}
                        className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-fun font-bold text-[11px] sm:text-xs transition cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-[#0F294A] text-white shadow-xs'
                            : 'bg-sky-50 hover:bg-sky-100 text-[#0F294A] border border-sky-200/80'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: isSelected ? '#FACC15' : opt.accentHex }}
                          aria-hidden="true"
                        />
                        <span>{displayLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Age Level Simulator + Mode / Orbit */}
                <div className="flex items-center justify-between lg:justify-end gap-1.5 sm:gap-2 border-t lg:border-t-0 pt-1.5 lg:pt-0 border-sky-100">
                  <div
                    className="flex items-center gap-1 bg-[#F4FAFF] p-0.5 sm:p-1 rounded-xl border border-sky-200/80"
                    role="group"
                    aria-label="Simulate Age Level"
                  >
                    <span className="px-1.5 sm:px-2 text-[10px] sm:text-[11px] font-bold text-slate-600 inline-flex items-center gap-1 whitespace-nowrap">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>Age:</span>
                    </span>
                    {(['3-4', '5-6', '7-8'] as SimulatorAgeBand[]).map((band) => {
                      const active = ageBand === band;
                      return (
                        <button
                          key={band}
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setAgeBand(band);
                          }}
                          className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold font-fun transition cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-amber-400 text-amber-950 shadow-xs'
                              : 'text-[#0F294A] hover:bg-white'
                          }`}
                        >
                          {band}
                        </button>
                      );
                    })}
                  </div>

                  {isExploring ? (
                    <button
                      type="button"
                      onClick={handleExitDive}
                      className="px-2.5 sm:px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-100 text-amber-950 text-[11px] sm:text-xs font-bold font-fun inline-flex items-center gap-1 sm:gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <MapIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>Aerial Map</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        setAutoRotate((prev) => !prev);
                      }}
                      aria-pressed={autoRotate}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold font-fun inline-flex items-center gap-1 sm:gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                        autoRotate
                          ? 'bg-sky-100 border-sky-300 text-sky-900'
                          : 'bg-white border-sky-200 text-slate-600 hover:text-[#0F294A]'
                      }`}
                    >
                      <RotateCw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span className="sm:hidden">{autoRotate ? 'Orbit On' : 'Paused'}</span>
                      <span className="hidden sm:inline">{autoRotate ? 'Auto-Orbit On' : 'Orbit Paused'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
