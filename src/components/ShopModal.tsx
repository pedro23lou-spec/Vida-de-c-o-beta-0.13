import React, { useEffect, useState } from 'react';
import {
  Armchair,
  Bath,
  Bed,
  BedDouble,
  BookLock,
  BookOpen,
  Brush,
  CheckCircle2,
  CircleDot,
  Coffee,
  Coins,
  Cookie,
  Droplets,
  Fish,
  Flame,
  FlaskConical,
  Flower2,
  Gamepad2,
  Glasses,
  Hammer,
  HardHat,
  Headphones,
  Home,
  LampDesk,
  LampFloor,
  Layers,
  Leaf,
  Lock,
  Monitor,
  Mountain,
  Music,
  PaintBucket,
  Phone,
  Refrigerator,
  ShoppingCart,
  Sofa,
  Sparkles,
  Sprout,
  Square,
  Trees,
  Trophy,
  Tv,
  UtensilsCrossed,
  Waves,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type {
  AccessoryStyle,
  BookProgressEntry,
  CafeteriaAttendantSlot,
  CafeteriaMenuItem,
  CityResident,
  FloorStyleId,
  FoodItemId,
  FridgeInventory,
  FurnitureType,
  HouseFloorMap,
  HouseRoomId,
  HouseTier,
  IngredientId,
  InstrumentFamily,
  PantryInventory,
  RecipeId,
  RoomFloorConfig,
  SeedType,
} from '../types/game';
import {
  ACCESSORY_SHOP_ITEMS,
  FLOOR_STYLE_CATALOG,
  FURNITURE_CATALOG,
  getFurnitureSellPrice,
  getMaxHouseTierForLevel,
  getRoomComfortBonus,
  HOUSE_TIER_BLUEPRINT_PIECES,
  HOUSE_TIER_REQUIRED_LEVEL,
  HOUSE_TIERS,
  INSTRUMENT_LINE_REGISTRY,
  ROOM_LABELS_BY_TIER,
  SEED_CATALOG,
} from '../world/mapData';
import {
  CAFETERIA_MENU_ITEMS,
  getInstrumentMasteryProgress,
  INSTRUMENT_FAMILY_LABELS,
  isCafeteriaEventOpen,
} from '../services/careers';
import {
  isResidentOnWorkSchedule,
  WEEKDAY_SHORT_PT,
} from '../services/cityResidents';
import {
  FISHING_KIT_PRICE,
  FOOD_ITEMS,
  GARDENING_KIT_PRICE,
  getCurrentMealPeriod,
  getMealPeriodLabel,
  TOOLKIT_SHOP_PRICE,
} from '../services/lifeSystems';
import { INGREDIENT_ITEMS, RECIPE_ITEMS, SKILL_META } from '../services/skillsAndCrafting';
import { BOOK_CATALOG } from '../services/booksAndAchievements';
import { ResidentPortrait } from './ParkResidentModal';
import { useMenuOpenGuard } from '../hooks/useMenuOpenGuard';

export type StoreVenue = 'mercado' | 'loja_moveis' | 'loja_instrumentos' | 'cafeteria';

export type MercadoTab = 'food' | 'recipes' | 'seeds';
export type LojaMoveisTab =
  | 'expansion'
  | 'floors'
  | 'furniture'
  | 'bathroom'
  | 'minigames'
  | 'instruments'
  | 'books'
  | 'tools_yard'
  | 'accessories'
  | 'special';

export type ShopTab = MercadoTab | LojaMoveisTab;

const MERCADO_TABS: ReadonlyArray<{ id: MercadoTab; label: string }> = [
  { id: 'food', label: '🍎 Comidas Prontas' },
  { id: 'recipes', label: '📖 Ingredientes & Receitas' },
  { id: 'seeds', label: '🌱 Sementes' },
];

const LOJA_MOVEIS_TABS: ReadonlyArray<{ id: LojaMoveisTab; label: string }> = [
  { id: 'expansion', label: '📐 Ampliação' },
  { id: 'floors', label: '🎨 Pisos' },
  { id: 'furniture', label: '🛋️ Móveis' },
  { id: 'bathroom', label: '🛁 Banheiro' },
  { id: 'minigames', label: '🎮 Lazer' },
  { id: 'instruments', label: '🎸 Instrumentos' },
  { id: 'books', label: '📚 Livros' },
  { id: 'tools_yard', label: '🌱 Kits & Quintal' },
  { id: 'accessories', label: '🎀 Acessórios' },
  { id: 'special', label: '✨ Especiais' },
];

interface ShopModalProps {
  isOpen: boolean;
  storeVenue: StoreVenue;
  initialTab?: ShopTab;
  inCity?: boolean;
  isWorking?: boolean;
  onClose: () => void;
  coins: number;
  careerLevel: number;
  houseTier: HouseTier;
  roomFloors: HouseFloorMap;
  hasFridge: boolean;
  fridgeInventory: FridgeInventory;
  hasGardeningKit: boolean;
  hasFishingKit: boolean;
  hasToolkit: boolean;
  seedInventory: Record<SeedType, number>;
  starterSeeds: { carrot: number; tomato: number };
  pantry: PantryInventory;
  knownRecipes: RecipeId[];
  cookingLevel: number;
  bookProgress?: Record<string, BookProgressEntry>;
  hasBookshelf?: boolean;
  unlockedAccessories: AccessoryStyle[];
  equippedAccessory: AccessoryStyle;
  socialBattery: number;
  socialBatteryMax: number;
  espressoCooldownEndTime: number;
  onBuyFurniture: (type: FurnitureType) => void;
  onBuyFoodItem: (foodId: FoodItemId) => void;
  onBuyIngredient: (ingredientId: IngredientId) => void;
  onBuyRecipeBook: (recipeId: RecipeId) => void;
  onBuyBook?: (bookId: string) => void;
  onBuyTreat: () => void;
  onBuySeed: (seed: SeedType) => void;
  onBuyGardeningKit: () => void;
  onBuyFishingKit: () => void;
  onBuyToolkit: () => void;
  onBuyAccessory: (acc: Exclude<AccessoryStyle, 'none'>) => void;
  onEquipAccessory: (acc: AccessoryStyle) => void;
  onBuyEspresso: () => void;
  onUpgradeHouse: (targetTier: HouseTier) => void;
  onApplyRoomFloor: (roomId: HouseRoomId, config: RoomFloorConfig, cost: number) => void;
  onBuyFloorPack?: (config: RoomFloorConfig, price: number) => void;
  onEnterArrangeMode?: () => void;
  instrumentMasteryXp?: Partial<Record<InstrumentFamily, number>>;
  cafeteriaAttendants?: CafeteriaAttendantSlot[];
  residents?: CityResident[];
  onBuyCafeteriaItem?: (item: CafeteriaMenuItem) => void;
  onOpenCareerFromShop?: (context: 'loja_instrumentos') => void;
}

const MINIGAMES_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'ball', Icon: CircleDot },
  { type: 'basketball_hoop', Icon: Trophy },
  { type: 'arcade_cabinet', Icon: Gamepad2 },
];

const INSTRUMENTS_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'acoustic_guitar', Icon: Music },
  { type: 'guitar_electric', Icon: Music },
  { type: 'guitar_pro', Icon: Music },
  { type: 'keyboard_basic', Icon: Music },
  { type: 'piano_upright', Icon: Music },
  { type: 'piano_grand', Icon: Music },
  { type: 'drums_basic', Icon: Music },
  { type: 'drums_rock', Icon: Music },
  { type: 'drums_pro', Icon: Music },
];

const FRIDGE_ITEMS_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'fridge', Icon: Refrigerator },
  { type: 'fridge_duplex', Icon: Refrigerator },
  { type: 'fridge_frostfree', Icon: Refrigerator },
  { type: 'fridge_smart_luxury', Icon: Refrigerator },
];

const STOVE_ITEMS_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'kitchen_stove', Icon: Flame },
  { type: 'kitchen_stove_inox', Icon: Flame },
  { type: 'stove_cooktop', Icon: Flame },
  { type: 'stove_chef_luxury', Icon: Flame },
];

const TV_ITEMS_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'tv', Icon: Tv },
  { type: 'tv_led', Icon: Tv },
  { type: 'tv_4k', Icon: Tv },
  { type: 'tv_oled_luxury', Icon: Tv },
];

const PC_ITEMS_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'computer', Icon: Monitor },
  { type: 'pc_mid', Icon: Monitor },
  { type: 'pc_gamer', Icon: Monitor },
  { type: 'pc_ultra_luxury', Icon: Monitor },
];

const BED_ITEMS_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'mat', Icon: Bed },
  { type: 'bed', Icon: BedDouble },
  { type: 'bed_box', Icon: BedDouble },
  { type: 'bed_comfy', Icon: BedDouble },
  { type: 'bed_luxury', Icon: BedDouble },
];

const SUPPORT_DECOR_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'side_table', Icon: Coffee },
  { type: 'phone_classic', Icon: Phone },
  { type: 'sofa', Icon: Armchair },
  { type: 'armchair', Icon: Armchair },
  { type: 'dining_table', Icon: UtensilsCrossed },
  { type: 'rug_living', Icon: Layers },
  { type: 'rug_bedroom', Icon: Layers },
  { type: 'nightstand_lamp', Icon: LampDesk },
  { type: 'floor_lamp', Icon: LampFloor },
  { type: 'indoor_pot', Icon: Sprout },
  { type: 'kitchen_sink', Icon: Droplets },
  { type: 'kitchen_counter', Icon: Square },
  { type: 'table', Icon: Coffee },
  { type: 'bookshelf', Icon: BookOpen },
  { type: 'bookshelf_classic', Icon: BookOpen },
  { type: 'bookshelf_luxury', Icon: BookOpen },
  { type: 'diary', Icon: BookLock },
  { type: 'easel', Icon: Brush },
  { type: 'mini_lab', Icon: FlaskConical },
];

const BATHROOM_FURNITURE_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'shower_basic', Icon: Droplets },
  { type: 'bathtub', Icon: Bath },
  { type: 'bathtub_hydro', Icon: Bath },
  { type: 'ofuro', Icon: Waves },
  { type: 'toilet_basic', Icon: Droplets },
  { type: 'toilet_modern', Icon: Sparkles },
  { type: 'rug_bathroom', Icon: Layers },
];

const YARD_DECOR_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'grass_tuft', Icon: Leaf },
  { type: 'pebble_stone', Icon: Mountain },
  { type: 'wildflower', Icon: Flower2 },
  { type: 'bush', Icon: Trees },
];

const FLOOR_STYLE_ORDER: FloorStyleId[] = [
  'taco',
  'porcelanato',
  'marmore',
  'xadrez',
  'cimento',
  'carpete',
];

function resolveMercadoTab(tab?: ShopTab): MercadoTab {
  if (tab === 'recipes' || tab === 'seeds' || tab === 'food') return tab;
  return 'food';
}

function resolveLojaMoveisTab(tab?: ShopTab): LojaMoveisTab {
  if (
    tab === 'expansion' ||
    tab === 'floors' ||
    tab === 'furniture' ||
    tab === 'bathroom' ||
    tab === 'minigames' ||
    tab === 'instruments' ||
    tab === 'books' ||
    tab === 'tools_yard' ||
    tab === 'accessories' ||
    tab === 'special'
  ) {
    return tab;
  }
  return 'furniture';
}

function format24hCooldown(remainingMs: number): string {
  const totalMin = Math.max(1, Math.ceil(remainingMs / 60000));
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hours <= 0) return `${mins}min`;
  return `${hours}h ${mins.toString().padStart(2, '0')}min`;
}

function getFloorPreviewStyle(style: FloorStyleId, color: string): React.CSSProperties {
  if (style === 'taco') {
    return {
      backgroundColor: color,
      backgroundImage:
        'repeating-linear-gradient(0deg, rgba(60,34,14,0.14) 0px, rgba(60,34,14,0.14) 1px, transparent 1px, transparent 10px), repeating-linear-gradient(90deg, rgba(60,34,14,0.09) 0px, rgba(60,34,14,0.09) 1px, transparent 1px, transparent 22px)',
    };
  }
  if (style === 'porcelanato') {
    return {
      backgroundColor: color,
      backgroundImage:
        'linear-gradient(to right, rgba(90,82,72,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(90,82,72,0.16) 1px, transparent 1px)',
      backgroundSize: '18px 18px',
    };
  }
  if (style === 'marmore') {
    return {
      backgroundColor: color,
      backgroundImage:
        'linear-gradient(125deg, transparent 36%, rgba(120,115,108,0.18) 42%, transparent 48%), linear-gradient(35deg, transparent 60%, rgba(255,255,255,0.4) 68%, transparent 74%)',
    };
  }
  if (style === 'xadrez') {
    return {
      backgroundColor: '#FAF5EC',
      backgroundImage: `linear-gradient(45deg, ${color} 25%, transparent 25%), linear-gradient(-45deg, ${color} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${color} 75%), linear-gradient(-45deg, transparent 75%, ${color} 75%)`,
      backgroundSize: '18px 18px',
      backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0px',
    };
  }
  if (style === 'cimento') {
    return {
      backgroundColor: color,
      backgroundImage:
        'radial-gradient(circle at 24% 30%, rgba(255,255,255,0.22), transparent 52%), radial-gradient(circle at 75% 70%, rgba(45,42,38,0.14), transparent 50%)',
    };
  }
  return {
    backgroundColor: color,
    backgroundImage:
      'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px), radial-gradient(rgba(40,32,24,0.09) 1px, transparent 1px)',
    backgroundSize: '8px 8px',
    backgroundPosition: '0 0, 4px 4px',
  };
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  storeVenue,
  initialTab,
  inCity = false,
  isWorking = false,
  onClose,
  coins,
  careerLevel,
  houseTier,
  roomFloors,
  hasFridge,
  fridgeInventory,
  hasGardeningKit,
  hasFishingKit,
  hasToolkit,
  seedInventory,
  starterSeeds,
  pantry,
  knownRecipes,
  cookingLevel,
  bookProgress = {},
  hasBookshelf = false,
  unlockedAccessories,
  equippedAccessory,
  socialBattery,
  socialBatteryMax,
  espressoCooldownEndTime,
  onBuyFurniture,
  onBuyFoodItem,
  onBuyIngredient,
  onBuyRecipeBook,
  onBuyBook,
  onBuyTreat,
  onBuySeed,
  onBuyGardeningKit,
  onBuyFishingKit,
  onBuyToolkit,
  onBuyAccessory,
  onEquipAccessory,
  onBuyEspresso,
  onUpgradeHouse,
  onApplyRoomFloor,
  onBuyFloorPack,
  onEnterArrangeMode,
  instrumentMasteryXp = {},
  cafeteriaAttendants = [],
  residents = [],
  onBuyCafeteriaItem,
  onOpenCareerFromShop,
}) => {
  const [mercadoTab, setMercadoTab] = useState<MercadoTab>(() => resolveMercadoTab(initialTab));
  const [lojaTab, setLojaTab] = useState<LojaMoveisTab>(() => resolveLojaMoveisTab(initialTab));
  const [selectedRoomId, setSelectedRoomId] = useState<HouseRoomId>('main');
  const [draftStyle, setDraftStyle] = useState<FloorStyleId>(roomFloors.main.style);
  const [draftColor, setDraftColor] = useState<string>(roomFloors.main.color);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [workPurchaseFlash, setWorkPurchaseFlash] = useState(false);
  const { guard } = useMenuOpenGuard(isOpen, 750, `${storeVenue}:${mercadoTab}:${lojaTab}`);

  useEffect(() => {
    if (!isOpen) {
      setWorkPurchaseFlash(false);
      return;
    }
    if (storeVenue === 'mercado') {
      setMercadoTab(resolveMercadoTab(initialTab));
    } else if (storeVenue === 'loja_moveis') {
      setLojaTab(resolveLojaMoveisTab(initialTab));
    }
  }, [isOpen, storeVenue, initialTab]);

  useEffect(() => {
    if (!workPurchaseFlash) return;
    const t = window.setTimeout(() => setWorkPurchaseFlash(false), 2600);
    return () => window.clearTimeout(t);
  }, [workPurchaseFlash]);

  const attemptPurchase = (action: () => void) => {
    if (isWorking) {
      setWorkPurchaseFlash(true);
      return;
    }
    action();
  };

  useEffect(() => {
    if (!isOpen) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  useEffect(() => {
    const unlocked = HOUSE_TIERS[houseTier].unlockedRooms;
    const validRoom = unlocked.includes(selectedRoomId) ? selectedRoomId : 'main';
    if (validRoom !== selectedRoomId) {
      setSelectedRoomId(validRoom);
    }
  }, [houseTier, selectedRoomId]);

  useEffect(() => {
    const cfg = roomFloors[selectedRoomId];
    if (cfg) {
      setDraftStyle(cfg.style);
      setDraftColor(cfg.color);
    }
  }, [selectedRoomId, roomFloors]);

  if (!isOpen) return null;

  const isMercado = storeVenue === 'mercado';
  const isInstrumentStore = storeVenue === 'loja_instrumentos';
  const isCafeteria = storeVenue === 'cafeteria';
  const isLojaMoveis = storeVenue === 'loja_moveis';
  const cafeteriaEventOpen = isCafeteriaEventOpen(nowMs);
  const storeTitle = isMercado
    ? 'Mercadinho do Bairro'
    : isInstrumentStore
      ? 'Loja de Instrumentos & Música'
      : isCafeteria
        ? 'Cafeteria da Esquina'
        : 'Loja de Móveis & Ferramentas';

  const espressoRemainingMs = Math.max(0, espressoCooldownEndTime - nowMs);
  const espressoOnCooldown = espressoRemainingMs > 0;
  const batteryFull = socialBattery >= socialBatteryMax;
  const currentPeriod = getCurrentMealPeriod(new Date(nowMs));
  const periodLabel = getMealPeriodLabel(currentPeriod);
  const unlockedRooms = HOUSE_TIERS[houseTier].unlockedRooms;
  const roomLabels = ROOM_LABELS_BY_TIER[houseTier];
  const totalComfort = getRoomComfortBonus(houseTier, roomFloors);
  const selectedFloorInfo = FLOOR_STYLE_CATALOG[draftStyle];
  const currentAppliedFloor = roomFloors[selectedRoomId];
  const floorUnchanged =
    currentAppliedFloor?.style === draftStyle &&
    currentAppliedFloor?.color.toLowerCase() === draftColor.toLowerCase();

  const renderFurnitureGrid = (
    items: Array<{ type: FurnitureType; Icon: React.FC<{ className?: string }> }>
  ) => (
    <div className="grid grid-cols-2 gap-2.5">
      {items.map(({ type, Icon }) => {
        const info = FURNITURE_CATALOG[type];
        const canAfford = coins >= info.price;
        const sellValue = getFurnitureSellPrice(type);
        return (
          <div
            key={type}
            className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex flex-col justify-between gap-2.5"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#F3ECE1] text-[#2B2520] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] text-[#8A7C6E] font-medium tabular-nums">
                  Revenda +{sellValue}
                </span>
              </div>
              <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                {info.name}
              </h3>
              <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                {info.description}
              </p>
            </div>

            <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[#F0E9DE]">
              <span className="text-xs font-bold text-amber-800 tabular-nums">
                {info.price.toLocaleString('pt-BR')}🪙
              </span>
              <button
                type="button"
                disabled={!isWorking && !canAfford}
                aria-disabled={isWorking || !canAfford}
                title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                onClick={guard(() => attemptPurchase(() => onBuyFurniture(type)))}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                  isWorking
                    ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                    : 'bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                }`}
              >
                {isWorking ? '🔒 Turno' : 'Comprar'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 bg-[#1B1612]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={storeTitle}
      onClick={guard((e) => {
        if (e.target === e.currentTarget) onClose();
      })}
    >
      <div className="w-full max-w-2xl max-h-[88dvh] bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Store-Specific Single-Line Header */}
        <div
          className={`px-4 py-3 border-b border-[#E5DDD0] flex items-center justify-between gap-2 shrink-0 ${
            isMercado
              ? 'bg-emerald-50/85'
              : isInstrumentStore
                ? 'bg-orange-50/85'
                : isCafeteria
                  ? 'bg-amber-50/90'
                  : 'bg-[#F5EFE6]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                isMercado
                  ? 'bg-emerald-700 text-white'
                  : isInstrumentStore
                    ? 'bg-orange-600 text-white'
                    : isCafeteria
                      ? 'bg-amber-800 text-white'
                      : 'bg-amber-600 text-white'
              }`}
            >
              {isMercado ? (
                <ShoppingCart className="w-4 h-4" />
              ) : isInstrumentStore ? (
                <Music className="w-4 h-4" />
              ) : isCafeteria ? (
                <Coffee className="w-4 h-4" />
              ) : (
                <Sofa className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg text-[#2B2520] truncate leading-tight">
                {storeTitle}
              </h2>
              <p className="text-[10.5px] text-[#6C6054] truncate">
                {isMercado
                  ? 'Compras vão direto para seu Inventário / Geladeira'
                  : isInstrumentStore
                    ? 'Instrumentos vão para o Inventário e desenvolvem seu Domínio Musical'
                    : isCafeteria
                      ? cafeteriaEventOpen
                        ? '☕ Janela especial das 18h aberta neste momento!'
                        : 'Cardápio de bebidas/lanches · Janela especial diária às 18:00'
                      : 'Móveis, reformas, mini laboratório e livros vão para o Inventário'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-100/90 border border-amber-300/80 text-xs font-bold text-amber-950 tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-600" />
              {coins}
            </span>
            {inCity && (
              <button
                type="button"
                onClick={guard(onClose)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] text-xs font-bold hover:bg-[#3D352E] transition-colors cursor-pointer whitespace-nowrap"
              >
                🏙️ Voltar à Cidade
              </button>
            )}
            <button
              type="button"
              onClick={guard(onClose)}
              aria-label={`Fechar ${storeTitle}`}
              className="p-1.5 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/70 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Venue-Scoped Tabs Only (2-Column Category Grid) */}
        {(isMercado || isLojaMoveis) && (
        <div className="px-4 py-2.5 border-b border-[#E5DDD0] bg-[#FAF7F2] shrink-0">
          {isMercado ? (
            <div className="grid grid-cols-2 gap-1.5">
              {MERCADO_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={guard(() => setMercadoTab(tab.id))}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold text-center transition-colors cursor-pointer leading-tight ${
                    mercadoTab === tab.id
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-[#EFE8DC] text-[#4F443A] hover:bg-[#E5DDD0] hover:text-[#2B2520]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {LOJA_MOVEIS_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={guard(() => setLojaTab(tab.id))}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-center transition-colors cursor-pointer leading-tight ${
                    lojaTab === tab.id
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-[#EFE8DC] text-[#5C5044] hover:bg-[#E5DDD0] hover:text-[#2B2520]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
        )}

        {isWorking && (
          <div
            role="alert"
            className={`mx-4 mt-2.5 rounded-2xl border px-3.5 py-2.5 flex items-center gap-2.5 text-xs transition-colors shrink-0 ${
              workPurchaseFlash
                ? 'bg-rose-100 border-rose-400 text-rose-950 shadow-sm'
                : 'bg-amber-100/95 border-amber-400 text-amber-950'
            }`}
          >
            <Lock className={`w-4 h-4 shrink-0 ${workPurchaseFlash ? 'text-rose-700' : 'text-amber-700'}`} />
            <span className="leading-snug">
              <strong>Não é possível concluir compras durante o expediente/turno.</strong>{' '}
              Você pode consultar itens, estoques e preços normalmente.
            </span>
          </div>
        )}

        {/* Store Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4">
          {/* ================= MERCADINHO DO BAIRRO ================= */}
          {isMercado && mercadoTab === 'food' && (
            <div className="space-y-3">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-xl px-3 py-2 text-[11px] text-[#4A4036] flex items-center justify-between gap-2 flex-wrap">
                <span>
                  Horário: <strong>{periodLabel}</strong> (bônus ao servir da Geladeira)
                </span>
                {!hasFridge && (
                  <span className="text-rose-700 font-bold">
                    Sem geladeira em casa (compre na Loja de Móveis)!
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {FOOD_ITEMS.filter((item) => !item.isFishingDrop).map((item) => {
                  const canAfford = coins >= item.price;
                  const isIdeal = item.period === currentPeriod;
                  const owned = fridgeInventory[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                        isIdeal
                          ? 'bg-amber-50/55 border-amber-300'
                          : 'bg-white border-[#E5DDD0]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xl leading-none" aria-hidden="true">
                            {item.emoji}
                          </span>
                          <span className="text-[10px] font-bold text-[#7A6E61] tabular-nums">
                            Est: x{owned}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 flex-wrap">
                          <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                            {item.name}
                          </h3>
                          {isIdeal && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white text-[9px] font-bold">
                              Ideal
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                          +{item.baseHunger} Fome · {item.bonusLabel}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                        <span className="text-xs font-bold text-amber-800 tabular-nums">
                          {item.price}🪙
                        </span>
                        <button
                          type="button"
                          disabled={!isWorking && (!canAfford || !hasFridge)}
                          aria-disabled={isWorking || !canAfford || !hasFridge}
                          title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                          onClick={guard(() => attemptPurchase(() => onBuyFoodItem(item.id)))}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                            isWorking
                              ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                              : 'bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                          }`}
                        >
                          {isWorking ? '🔒 Turno' : hasFridge ? 'Guardar' : 'Sem Gelad.'}
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Cookie className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                      Petisco Saudável
                    </h3>
                    <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                      Na hora: +25 Fome, +10 Saúde e +4 Afinidade!
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                    <span className="text-xs font-bold text-amber-800 tabular-nums">10🪙</span>
                    <button
                      type="button"
                      disabled={!isWorking && coins < 10}
                      aria-disabled={isWorking || coins < 10}
                      title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                      onClick={guard(() => attemptPurchase(onBuyTreat))}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                        isWorking
                          ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                          : 'bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                      }`}
                    >
                      {isWorking ? '🔒 Turno' : 'Dar Agora'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {isMercado && mercadoTab === 'recipes' && (
            <div className="space-y-4">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-xl px-3 py-2 text-[11px] text-[#4A4036] flex items-center justify-between gap-2 flex-wrap">
                <span>Ingredientes vão para a despensa e receitas para o Fogão de casa.</span>
                <span className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-900 font-bold tabular-nums">
                  Culinária Nv. {cookingLevel}
                </span>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  Ingredientes Básicos
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {INGREDIENT_ITEMS.filter((ing) => ing.shopBuyable).map((ing) => {
                    const count = pantry[ing.id] || 0;
                    const canAfford = coins >= ing.price;
                    return (
                      <div
                        key={ing.id}
                        className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xl leading-none" aria-hidden="true">
                              {ing.emoji}
                            </span>
                            <span className="text-[10px] font-bold text-[#7A6E61] tabular-nums">
                              Despensa: x{count}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                            {ing.name}
                          </h4>
                          <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                            {ing.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                          <span className="text-xs font-bold text-amber-800 tabular-nums">
                            {ing.price}🪙
                          </span>
                          <button
                            type="button"
                            disabled={!isWorking && !canAfford}
                            aria-disabled={isWorking || !canAfford}
                            title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                            onClick={guard(() => attemptPurchase(() => onBuyIngredient(ing.id)))}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                              isWorking
                                ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                                : 'bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                            }`}
                          >
                            {isWorking ? '🔒 Turno' : 'Comprar +1'}
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="bg-[#FAF5EB] border border-dashed border-[#D6CBB8] rounded-2xl p-3 flex flex-col justify-center gap-1 text-[11px] text-[#5C5044]">
                    <p className="font-display font-bold text-xs text-[#2B2520]">
                      🥕 Horta &amp; 🐟 Lago
                    </p>
                    <p className="leading-snug">
                      Legumes (<strong>x{pantry.garden_veggie}</strong>) vêm da horta e Peixes vêm
                      da pesca!
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  📖 Livros de Receitas
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {RECIPE_ITEMS.filter((r) => !r.knownByDefault).map((recipe) => {
                    const owned = knownRecipes.includes(recipe.id);
                    const canAfford = coins >= recipe.bookPrice;
                    const levelMet = cookingLevel >= recipe.requiredCookingLevel;
                    return (
                      <div
                        key={recipe.id}
                        className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                          owned
                            ? 'bg-emerald-50/55 border-emerald-200'
                            : 'bg-white border-[#E5DDD0]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xl leading-none" aria-hidden="true">
                              {recipe.emoji}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                levelMet
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              Nv.{recipe.requiredCookingLevel}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                            {recipe.bookTitle}
                          </h4>
                          <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                            {recipe.rewardSummary} · {recipe.ingredientsSummary}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                          <span className="text-xs font-bold text-amber-800 tabular-nums">
                            {recipe.bookPrice}🪙
                          </span>
                          {owned ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-700 text-white text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              Aprendida
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={!isWorking && !canAfford}
                              aria-disabled={isWorking || !canAfford}
                              title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                              onClick={guard(() => attemptPurchase(() => onBuyRecipeBook(recipe.id)))}
                              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                                isWorking
                                  ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                                  : 'bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                              }`}
                            >
                              {isWorking ? '🔒 Turno' : 'Comprar'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {isMercado && mercadoTab === 'seeds' && (
            <div className="space-y-3">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-xl px-3 py-2 text-[11px] text-[#4A4036] flex items-center justify-between gap-2 flex-wrap">
                <span>
                  As sementes compradas ficam na mochila para você plantar nos canteiros de casa.
                </span>
                {!hasGardeningKit && (
                  <span className="text-amber-900 font-bold">
                    🔒 Requer Kit de Jardinagem (Loja de Móveis &amp; Ferramentas)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {(['carrot', 'tomato', 'sunflower', 'golden'] as const).map((seedKey) => {
                  const info = SEED_CATALOG[seedKey];
                  const canAfford = coins >= info.price;
                  const isGolden = seedKey === 'golden';
                  const starterBonus =
                    seedKey === 'carrot'
                      ? starterSeeds.carrot
                      : seedKey === 'tomato'
                        ? starterSeeds.tomato
                        : 0;
                  const ownedCount = (seedInventory[seedKey] || 0) + starterBonus;
                  return (
                    <div
                      key={seedKey}
                      className={`bg-white border rounded-2xl p-3 flex flex-col justify-between gap-2 ${
                        !hasGardeningKit
                          ? 'opacity-75 border-[#E5DDD0]'
                          : isGolden
                            ? 'border-amber-300 bg-amber-50/35'
                            : 'border-[#E5DDD0]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                              isGolden
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-lime-50 text-lime-700'
                            }`}
                          >
                            {isGolden ? (
                              <Sparkles className="w-4 h-4" />
                            ) : (
                              <Sprout className="w-4 h-4" />
                            )}
                          </div>
                          <span className="text-[10px] font-bold text-[#7A6E61] tabular-nums">
                            Mochila: x{ownedCount}
                          </span>
                        </div>
                        <h4 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                          {info.name}
                        </h4>
                        <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                          {info.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                        <span className="text-xs font-bold text-amber-800 tabular-nums">
                          {info.price}🪙
                        </span>
                        <button
                          type="button"
                          disabled={!isWorking && (!canAfford || !hasGardeningKit)}
                          aria-disabled={isWorking || !canAfford || !hasGardeningKit}
                          title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                          onClick={guard(() => attemptPurchase(() => onBuySeed(seedKey)))}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                            isWorking
                              ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                              : isGolden
                                ? 'bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                                : 'bg-lime-700 text-white hover:bg-lime-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                          }`}
                        >
                          {isWorking ? '🔒 Turno' : hasGardeningKit ? 'Comprar +1' : 'Bloqueado'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= LOJA DE MÓVEIS & FERRAMENTAS ================= */}
          {isLojaMoveis && lojaTab === 'expansion' && (
            <div className="space-y-3">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-2xl p-3 flex items-center justify-between gap-2 flex-wrap">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Home className="w-4 h-4 text-amber-800 shrink-0" />
                    <div className="text-xs text-[#2B2520]">
                      Planta atual: <strong>{HOUSE_TIERS[houseTier].name}</strong>{' '}
                      <span className="text-[#6C6054]">({HOUSE_TIERS[houseTier].areaLabel})</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#6C6054]">
                    Carreira <strong>Nível {careerLevel}</strong> · Liberação da planta: Nv.1 Kitnet · Nv.2 +1 · Nv.3 +1 · Nv.4+ 3 finais (completa).
                  </p>
                </div>
                {onEnterArrangeMode && (
                  <button
                    type="button"
                    onClick={onEnterArrangeMode}
                    className="px-2.5 py-1 rounded-lg bg-[#2B2520] text-[#FAF7F2] text-[11px] font-semibold hover:bg-[#3E352D] cursor-pointer"
                  >
                    🛠️ Organizar Móveis
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {([0, 1, 2, 3] as HouseTier[]).map((tier) => {
                  const info = HOUSE_TIERS[tier];
                  const reqLevel = HOUSE_TIER_REQUIRED_LEVEL[tier];
                  const maxTierAllowed = getMaxHouseTierForLevel(careerLevel);
                  const levelMet = careerLevel >= reqLevel && tier <= maxTierAllowed;
                  const blueprintPieces = HOUSE_TIER_BLUEPRINT_PIECES[tier];
                  const isCurrent = houseTier === tier;
                  const isBuilt = houseTier >= tier;
                  const isNext = tier === houseTier + 1;
                  const canAfford = coins >= info.price;

                  return (
                    <div
                      key={tier}
                      className={`rounded-2xl p-3.5 border flex flex-col justify-between gap-2.5 ${
                        isCurrent
                          ? 'bg-emerald-50/75 border-emerald-400'
                          : isBuilt
                            ? 'bg-[#F8F4EC] border-[#DFD5C5]'
                            : isNext && levelMet
                              ? 'bg-white border-amber-300 shadow-xs'
                              : 'bg-white/75 border-[#E5DDD0] opacity-85'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6E61]">
                            {info.areaLabel}
                          </span>
                          <div className="flex items-center gap-1">
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                                levelMet
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-stone-200 text-stone-700'
                              }`}
                            >
                              Nv. {reqLevel}+
                            </span>
                            {isCurrent ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-700 text-white text-[10px] font-bold">
                                Atual ✓
                              </span>
                            ) : isBuilt ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                                Construída ✓
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <h3 className="font-display font-bold text-sm text-[#2B2520]">
                          {info.name}
                        </h3>
                        <p className="text-[11px] text-[#6C6054] leading-snug">
                          {info.description}
                        </p>

                        {blueprintPieces.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {blueprintPieces.map((piece) => (
                              <span
                                key={piece}
                                className="px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-semibold"
                              >
                                {piece}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {info.unlockedRooms.map((rId) => (
                            <span
                              key={rId}
                              className="px-1.5 py-0.5 rounded-md bg-[#EFE8DC] text-[#4A4036] text-[10px] font-semibold"
                            >
                              {ROOM_LABELS_BY_TIER[tier][rId]}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EAE2D6]">
                        <span className="text-xs font-bold text-amber-800 tabular-nums">
                          {info.price === 0 ? 'Inicial (Grátis)' : `${info.price.toLocaleString('pt-BR')}🪙`}
                        </span>
                        {isBuilt ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Liberada
                          </span>
                        ) : !levelMet ? (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#7A6E61]">
                            <Lock className="w-3 h-3" />
                            Requer Nível {reqLevel}
                          </span>
                        ) : isNext ? (
                          <button
                            type="button"
                            disabled={!isWorking && !canAfford}
                            aria-disabled={isWorking || !canAfford}
                            title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                            onClick={guard(() => attemptPurchase(() => onUpgradeHouse(tier)))}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                              isWorking
                                ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                                : 'bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1">
                              <Hammer className="w-3 h-3" />
                              {isWorking ? '🔒 Turno' : 'Ampliar'}
                            </span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#7A6E61]">
                            <Lock className="w-3 h-3" />
                            Etapa anterior
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {isLojaMoveis && lojaTab === 'floors' && (
            <div className="space-y-3">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-2xl p-3 flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs text-[#2B2520]">
                  🛋️ Conforto da Casa:{' '}
                  <strong className="text-emerald-800">+{totalComfort}</strong>{' '}
                  <span className="text-[#6C6054]">(melhora sono &amp; lazer)</span>
                </div>
                {onEnterArrangeMode && (
                  <button
                    type="button"
                    onClick={guard(onEnterArrangeMode)}
                    className="px-2.5 py-1 rounded-lg bg-[#2B2520] text-[#FAF7F2] text-[11px] font-semibold hover:bg-[#3E352D] cursor-pointer"
                  >
                    🛠️ Organizar Móveis
                  </button>
                )}
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-1.5">
                  1. Escolha o Cômodo Construído
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {unlockedRooms.map((rId) => {
                    const active = selectedRoomId === rId;
                    const applied = roomFloors[rId];
                    return (
                      <button
                        key={rId}
                        type="button"
                        onClick={() => setSelectedRoomId(rId)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2B2520] text-[#FAF7F2]'
                            : 'bg-white border border-[#E5DDD0] text-[#4A4036] hover:bg-[#F3ECE1]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-sm border border-black/20 shrink-0"
                          style={{ backgroundColor: applied?.color ?? '#D9B689' }}
                        />
                        <span>{roomLabels[rId]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-1.5">
                  2. Material do Piso (60–110🪙)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {FLOOR_STYLE_ORDER.map((styleId) => {
                    const info = FLOOR_STYLE_CATALOG[styleId];
                    const isSelected = draftStyle === styleId;
                    return (
                      <button
                        key={styleId}
                        type="button"
                        onClick={() => {
                          setDraftStyle(styleId);
                          setDraftColor(info.defaultColor);
                        }}
                        className={`rounded-2xl p-2.5 border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                          isSelected
                            ? 'bg-amber-50 border-amber-500 ring-1 ring-amber-400'
                            : 'bg-white border-[#E5DDD0] hover:bg-[#FAF5EB]'
                        }`}
                      >
                        <div
                          className="w-9 h-9 rounded-xl border border-black/15 shrink-0"
                          style={getFloorPreviewStyle(
                            styleId,
                            isSelected ? draftColor : info.defaultColor
                          )}
                        />
                        <div className="min-w-0">
                          <p className="font-display font-bold text-xs text-[#2B2520] truncate">
                            {info.name}
                          </p>
                          <p className="text-[10.5px] text-amber-800 font-bold tabular-nums">
                            {info.price}🪙 · +{info.comfortBonus} Conforto
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-[#2B2520] flex items-center gap-1.5">
                    <PaintBucket className="w-3.5 h-3.5 text-amber-700" />
                    3. Cor &amp; Prévia em Tempo Real
                  </span>
                  <div className="flex items-center gap-1.5">
                    {selectedFloorInfo.swatches.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setDraftColor(hex)}
                        aria-label={`Selecionar cor ${hex}`}
                        className={`w-6 h-6 rounded-lg border transition-transform cursor-pointer ${
                          draftColor.toLowerCase() === hex.toLowerCase()
                            ? 'border-[#2B2520] scale-110 ring-2 ring-amber-400'
                            : 'border-black/20 hover:scale-105'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <label className="relative inline-flex items-center justify-center w-7 h-6 rounded-lg border border-[#D6CBB8] bg-[#FAF7F2] cursor-pointer text-[10px] font-bold text-[#4A4036]">
                      <span>🎨</span>
                      <input
                        type="color"
                        value={draftColor}
                        onChange={(e) => setDraftColor(e.target.value)}
                        aria-label="Escolher cor personalizada do piso"
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-16 h-12 rounded-xl border border-black/20 shadow-inner shrink-0"
                      style={getFloorPreviewStyle(draftStyle, draftColor)}
                    />
                    <div className="min-w-0">
                      <p className="font-display font-bold text-xs text-[#2B2520] truncate">
                        {roomLabels[selectedRoomId]} · {selectedFloorInfo.name}
                      </p>
                      <p className="text-[10.5px] text-[#6C6054]">
                        Conforto +{selectedFloorInfo.comfortBonus} · Cor {draftColor.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  {onBuyFloorPack ? (
                    <button
                      type="button"
                      disabled={!isWorking && coins < selectedFloorInfo.price}
                      aria-disabled={isWorking || coins < selectedFloorInfo.price}
                      title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                      onClick={guard(() =>
                        attemptPurchase(() =>
                          onBuyFloorPack(
                            { style: draftStyle, color: draftColor },
                            selectedFloorInfo.price
                          )
                        )
                      )}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 tabular-nums ${
                        isWorking
                          ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                          : 'bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                      }`}
                    >
                      {isWorking
                        ? `🔒 Turno (${selectedFloorInfo.price}🪙)`
                        : `Comprar Piso → Inventário (${selectedFloorInfo.price}🪙)`}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!isWorking && (coins < selectedFloorInfo.price || floorUnchanged)}
                      aria-disabled={isWorking || coins < selectedFloorInfo.price || floorUnchanged}
                      title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                      onClick={guard(() =>
                        attemptPurchase(() =>
                          onApplyRoomFloor(
                            selectedRoomId,
                            { style: draftStyle, color: draftColor },
                            selectedFloorInfo.price
                          )
                        )
                      )}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 tabular-nums ${
                        isWorking
                          ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                          : 'bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                      }`}
                    >
                      {isWorking
                        ? '🔒 Turno'
                        : floorUnchanged
                          ? 'Aplicado ✓'
                          : `Aplicar (${selectedFloorInfo.price}🪙)`}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {isLojaMoveis && lojaTab === 'furniture' && (
            <div className="space-y-4">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-xl px-3 py-2 text-[11px] text-[#4A4036]">
                🛠️ Modelos superiores e de luxo duram bem mais e sofrem menos desgaste. Confira o <strong>Kit de Reparo de Móveis</strong> na aba <strong>Kits &amp; Quintal</strong>!
              </div>
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  🧊 Geladeiras
                </h3>
                {renderFurnitureGrid(FRIDGE_ITEMS_FOR_SALE)}
              </div>
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  🔥 Fogões &amp; Cozinha
                </h3>
                {renderFurnitureGrid(STOVE_ITEMS_FOR_SALE)}
              </div>
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  📺 TVs da Sala
                </h3>
                {renderFurnitureGrid(TV_ITEMS_FOR_SALE)}
              </div>
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  💻 Computadores
                </h3>
                {renderFurnitureGrid(PC_ITEMS_FOR_SALE)}
              </div>
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  🛏️ Camas &amp; Descanso
                </h3>
                {renderFurnitureGrid(BED_ITEMS_FOR_SALE)}
              </div>
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  🛋️ Móveis de Apoio &amp; Decoração
                </h3>
                {renderFurnitureGrid(SUPPORT_DECOR_FOR_SALE)}
              </div>
            </div>
          )}

          {isLojaMoveis && lojaTab === 'bathroom' && renderFurnitureGrid(BATHROOM_FURNITURE_FOR_SALE)}

          {isLojaMoveis && lojaTab === 'minigames' && renderFurnitureGrid(MINIGAMES_FOR_SALE)}

          {isLojaMoveis && lojaTab === 'instruments' && (
            <div className="space-y-3">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-xl px-3 py-2 text-[11px] text-[#4A4036]">
                🎸 Instrumentos comprados vão para o <strong>Inventário</strong>! Posicione em casa para tocar sozinho ou no minigame rítmico.
              </div>
              {renderFurnitureGrid(INSTRUMENTS_FOR_SALE)}
            </div>
          )}

          {isLojaMoveis && lojaTab === 'books' && (
            <div className="space-y-3">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-xl px-3 py-2 text-[11px] text-[#4A4036] flex items-center justify-between gap-2 flex-wrap">
                <span>📚 10 títulos com 5 capítulos cada (cooldown de 30min entre capítulos).</span>
                {!hasBookshelf && (
                  <span className="text-amber-900 font-bold">
                    Posicione uma Estante de Livros em casa para ler!
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {BOOK_CATALOG.map((book) => {
                  const prog = bookProgress[book.id];
                  const owned = Boolean(prog?.owned);
                  const completed = Boolean(prog?.completedAt || (prog?.chaptersRead ?? 0) >= 5);
                  const canAfford = coins >= book.price;
                  const meta = SKILL_META.find((m) => m.key === book.skillKey);
                  const skillLabel = meta
                    ? `${meta.emoji} ${meta.label}`
                    : book.categoryLabel;

                  return (
                    <div
                      key={book.id}
                      className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                        completed
                          ? 'bg-emerald-50/60 border-emerald-300'
                          : owned
                            ? 'bg-amber-50/45 border-amber-300'
                            : 'bg-white border-[#E5DDD0]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-lg leading-none" aria-hidden="true">
                            {book.emoji}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#EFE8DC] text-[#4A4036] text-[9.5px] font-bold">
                            {skillLabel}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                          {book.title}
                        </h3>
                        <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                          {book.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                        <span className="text-xs font-bold text-amber-800 tabular-nums">
                          {book.price}🪙
                        </span>
                        {completed ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-700 text-white text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            Concluído ✓
                          </span>
                        ) : owned ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-100 text-amber-900 text-[10px] font-bold">
                            Na Estante ({prog?.chaptersRead ?? 0}/5)
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!isWorking && (!canAfford || !onBuyBook)}
                            aria-disabled={isWorking || !canAfford || !onBuyBook}
                            title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                            onClick={guard(() => attemptPurchase(() => onBuyBook?.(book.id)))}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                              isWorking
                                ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                                : 'bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                            }`}
                          >
                            {isWorking ? '🔒 Turno' : 'Comprar'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {isLojaMoveis && lojaTab === 'tools_yard' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                    hasGardeningKit
                      ? 'bg-emerald-50/65 border-emerald-300'
                      : 'bg-lime-50/75 border-lime-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="w-8 h-8 rounded-xl bg-lime-100 text-lime-800 flex items-center justify-center">
                      <Sprout className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                      🌱 Kit de Jardinagem
                    </h3>
                    <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                      Libera os canteiros + 2 Cenouras e 1 Tomate grátis! Compre mais sementes no Mercadinho.
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1 pt-2 border-t border-lime-200/70">
                    <span className="text-xs font-bold text-amber-800 tabular-nums">
                      {GARDENING_KIT_PRICE}🪙
                    </span>
                    {hasGardeningKit ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-700 text-white text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Adquirido
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!isWorking && coins < GARDENING_KIT_PRICE}
                        aria-disabled={isWorking || coins < GARDENING_KIT_PRICE}
                        title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                        onClick={guard(() => attemptPurchase(onBuyGardeningKit))}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
                          isWorking
                            ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                            : 'bg-lime-700 text-white hover:bg-lime-800 disabled:opacity-45 cursor-pointer'
                        }`}
                      >
                        {isWorking ? '🔒 Turno' : 'Comprar'}
                      </button>
                    )}
                  </div>
                </div>

                <div
                  className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                    hasFishingKit
                      ? 'bg-emerald-50/65 border-emerald-300'
                      : 'bg-sky-50/75 border-sky-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center">
                      <Fish className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                      🎣 Kit de Pesca
                    </h3>
                    <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                      Vara e iscas p/ pescar no lago do quintal e parque!
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1 pt-2 border-t border-sky-200/70">
                    <span className="text-xs font-bold text-amber-800 tabular-nums">
                      {FISHING_KIT_PRICE}🪙
                    </span>
                    {hasFishingKit ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-700 text-white text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Adquirido
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!isWorking && coins < FISHING_KIT_PRICE}
                        aria-disabled={isWorking || coins < FISHING_KIT_PRICE}
                        title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                        onClick={guard(() => attemptPurchase(onBuyFishingKit))}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
                          isWorking
                            ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                            : 'bg-sky-700 text-white hover:bg-sky-800 disabled:opacity-45 cursor-pointer'
                        }`}
                      >
                        {isWorking ? '🔒 Turno' : 'Comprar'}
                      </button>
                    )}
                  </div>
                </div>

                <div
                  className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 col-span-2 ${
                    hasToolkit
                      ? 'bg-emerald-50/65 border-emerald-300'
                      : 'bg-amber-50/75 border-amber-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center">
                      <Wrench className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                      🛠️ Kit de Reparo de Móveis
                    </h3>
                    <p className="text-[11px] text-[#6C6054] leading-snug">
                      Reduz o desgaste de móveis e eletrodomésticos, facilita o minigame de conserto (+XP de Mecânica) e reduz o custo do reparo imediato para 50🪙!
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1 pt-2 border-t border-amber-200/70">
                    <span className="text-xs font-bold text-amber-800 tabular-nums">
                      {TOOLKIT_SHOP_PRICE}🪙
                    </span>
                    {hasToolkit ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-700 text-white text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Adquirido
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!isWorking && coins < TOOLKIT_SHOP_PRICE}
                        aria-disabled={isWorking || coins < TOOLKIT_SHOP_PRICE}
                        title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                        onClick={guard(() => attemptPurchase(onBuyToolkit))}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
                          isWorking
                            ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                            : 'bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-45 cursor-pointer'
                        }`}
                      >
                        {isWorking ? '🔒 Turno' : 'Comprar'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  Equipamento de Pesca &amp; Quintal
                </h3>
                {renderFurnitureGrid([
                  { type: 'fishing_rod', Icon: Fish },
                  ...YARD_DECOR_FOR_SALE,
                ])}
              </div>
            </div>
          )}

          {isLojaMoveis && lojaTab === 'accessories' && (
            <div className="grid grid-cols-2 gap-2.5">
              {ACCESSORY_SHOP_ITEMS.map((item) => {
                const isOwned = unlockedAccessories.includes(item.id);
                const isEquipped = equippedAccessory === item.id;
                const price = item.price ?? 120;
                const canAfford = coins >= price;
                const Icon =
                  item.id === 'cap'
                    ? HardHat
                    : item.id === 'sunglasses'
                      ? Glasses
                      : Headphones;

                return (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="w-8 h-8 rounded-xl bg-[#F3ECE1] text-[#2B2520] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                        {item.name}
                      </h3>
                      <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                      <span className="text-xs font-bold text-amber-800 tabular-nums">
                        {isOwned ? 'Seu' : `${price}🪙`}
                      </span>
                      {isOwned ? (
                        <button
                          type="button"
                          disabled={isEquipped}
                          onClick={guard(() => onEquipAccessory(item.id))}
                          className="px-2.5 py-1.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] text-[11px] font-bold hover:bg-[#3E362F] disabled:opacity-55 disabled:cursor-default cursor-pointer"
                        >
                          {isEquipped ? 'Equipado ✓' : 'Equipar'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!isWorking && !canAfford}
                          aria-disabled={isWorking || !canAfford}
                          title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                          onClick={guard(() => attemptPurchase(() => onBuyAccessory(item.id)))}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
                            isWorking
                              ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                              : 'bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                          }`}
                        >
                          {isWorking ? '🔒 Turno' : 'Comprar'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {isLojaMoveis && lojaTab === 'special' && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white border border-amber-300 rounded-2xl p-3 flex flex-col justify-between gap-2 col-span-2 sm:col-span-1">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                      <Zap className="w-4 h-4" />
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-bold">
                      24h
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                    ☕ Café Expresso Social
                  </h3>
                  <p className="text-[11px] text-[#6C6054] leading-snug">
                    Restaura +2 ⚡ na Bateria Social ({socialBattery}/{socialBatteryMax}).
                    {espressoOnCooldown ? ` (${format24hCooldown(espressoRemainingMs)})` : ''}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                  <span className="text-xs font-bold text-amber-800 tabular-nums">350🪙</span>
                  <button
                    type="button"
                    disabled={!isWorking && (coins < 350 || espressoOnCooldown || batteryFull)}
                    aria-disabled={isWorking || coins < 350 || espressoOnCooldown || batteryFull}
                    title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                    onClick={guard(() => attemptPurchase(onBuyEspresso))}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
                      isWorking
                        ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                        : 'bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                    }`}
                  >
                    {isWorking
                      ? '🔒 Turno'
                      : espressoOnCooldown
                        ? 'Recarga'
                        : batteryFull
                          ? 'Cheia'
                          : 'Comprar +2 ⚡'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {isInstrumentStore && (
            <div className="space-y-4">
              <div className="bg-orange-50/90 border border-orange-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-bold text-orange-950">
                    🎸 Catálogo Dedicado de Instrumentos
                  </p>
                  <p className="text-[11px] text-orange-900">
                    Pratique em casa para subir de nível nos instrumentos e liberar promoções na Carreira Musical.
                  </p>
                </div>
                {onOpenCareerFromShop && (
                  <button
                    type="button"
                    onClick={guard(() => onOpenCareerFromShop('loja_instrumentos'))}
                    className="px-3 py-1.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    💼 Carreira Musical
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {INSTRUMENT_LINE_REGISTRY.map((line) => {
                  const prog = getInstrumentMasteryProgress(instrumentMasteryXp[line.family] ?? 0);
                  return (
                    <div
                      key={line.family}
                      title={line.futureExpansionHint}
                      className="bg-white border border-[#E5DDD0] rounded-xl p-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-[#2B2520]">
                        <span>
                          {line.emoji} {INSTRUMENT_FAMILY_LABELS[line.family].name.split(' ')[0]}
                        </span>
                        <span className="tabular-nums text-orange-700">Nv.{prog.level}</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#EFE8DC] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full"
                          style={{ width: `${prog.pct}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-[#7A6E61] truncate">{line.label}</p>
                    </div>
                  );
                })}
              </div>

              {INSTRUMENT_LINE_REGISTRY.map((line) => (
                <div key={line.family} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054]">
                      {line.emoji} {line.label}
                    </h3>
                    <span className="text-[10px] text-[#8A7C6E]">{line.futureExpansionHint}</span>
                  </div>
                  {renderFurnitureGrid(
                    line.items.map((type) => ({ type, Icon: Music }))
                  )}
                </div>
              ))}
            </div>
          )}

          {isCafeteria && (
            <div className="space-y-4">
              <div
                className={`rounded-2xl p-3 border text-xs ${
                  cafeteriaEventOpen
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-[#F3ECE1] border-[#E5DDD0] text-[#4A4036]'
                }`}
              >
                <p className="font-bold">
                  {cafeteriaEventOpen
                    ? '☕ Janela Especial das 18:00 Aberta'
                    : '☕ Cafeteria da Esquina'}
                </p>
                <p className="text-[11px] mt-0.5 leading-snug">
                  {cafeteriaEventOpen
                    ? 'O movimento especial de fim de tarde está ativo! Bebidas e lanches dão energia e bom humor ao pet.'
                    : 'Cardápio disponível para pedidos; a janela especial da cafeteria abre diariamente às 18:00.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CAFETERIA_MENU_ITEMS.map((item) => {
                  const canAfford = coins >= item.price;
                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex flex-col justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xl leading-none" aria-hidden="true">
                            {item.emoji}
                          </span>
                          {cafeteriaEventOpen && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9.5px] font-bold">
                              Janela 18h (+25%)
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520]">
                          {item.name}
                        </h3>
                        <p className="text-[11px] text-[#6C6054] leading-snug">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[#F0E9DE]">
                        <span className="text-xs font-bold text-amber-800 tabular-nums">
                          {item.price}🪙
                        </span>
                        <button
                          type="button"
                          disabled={!isWorking && (!canAfford || !onBuyCafeteriaItem)}
                          aria-disabled={isWorking || !canAfford || !onBuyCafeteriaItem}
                          title={isWorking ? 'Não é possível concluir compras durante o expediente/turno' : undefined}
                          onClick={guard(() => attemptPurchase(() => onBuyCafeteriaItem?.(item)))}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                            isWorking
                              ? 'bg-stone-200 text-stone-600 border border-stone-300 cursor-not-allowed'
                              : 'bg-amber-800 text-white hover:bg-amber-900 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                          }`}
                        >
                          {isWorking ? '🔒 Turno' : 'Pedir Agora'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-[#2B2520]">
                    Escala da Cafeteria (3 Atendentes em Rodízio)
                  </h3>
                  <span className="text-[10.5px] text-[#7A6E61]">Inclui abertura das 18h</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(cafeteriaAttendants.length > 0
                    ? cafeteriaAttendants
                    : [
                        { slotIndex: 1 as const, residentId: null, residentName: null, shiftLabel: 'Turno A · Abertura 18h' },
                        { slotIndex: 2 as const, residentId: null, residentName: null, shiftLabel: 'Turno B · Barista Convidado' },
                        { slotIndex: 3 as const, residentId: null, residentName: null, shiftLabel: 'Turno C · Rodízio Noturno' },
                      ]
                  ).map((slot) => {
                    const matchedRes = slot.residentId
                      ? residents.find((r) => r.id === slot.residentId) ?? null
                      : null;
                    const nowDate = new Date();
                    const onDuty = matchedRes
                      ? isResidentOnWorkSchedule(matchedRes, nowDate)
                      : false;
                    const isDayOff = matchedRes
                      ? nowDate.getDay() === matchedRes.dayOffWeekday
                      : false;
                    return (
                      <div
                        key={slot.slotIndex}
                        className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] px-2.5 py-2 text-[11px] flex items-center gap-2"
                      >
                        {matchedRes && (
                          <div className="w-9 h-9 rounded-lg bg-white border border-[#DFD5C5] flex items-center justify-center shrink-0">
                            <ResidentPortrait
                              resident={matchedRes}
                              isVendorOnDuty={false}
                              size={34}
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-[#2B2520] truncate">
                            Vaga #{slot.slotIndex} ·{' '}
                            {matchedRes ? (matchedRes.hasMet ? matchedRes.name : '?????') : 'Aberta'}
                          </div>
                          <div className="text-[#6C6054] text-[10px] truncate">
                            {matchedRes?.hasMet
                              ? `${slot.shiftLabel} · Folga ${WEEKDAY_SHORT_PT[matchedRes.dayOffWeekday]}`
                              : matchedRes
                                ? 'Você ainda não conheceu este pet.'
                                : slot.shiftLabel}
                          </div>
                          {matchedRes && (
                            <div
                              className={`text-[10px] font-semibold ${
                                onDuty
                                  ? 'text-emerald-700'
                                  : isDayOff
                                    ? 'text-amber-700'
                                    : 'text-[#7A6E61]'
                              }`}
                            >
                              {!matchedRes.hasMet
                                ? onDuty
                                  ? '☕ Em atendimento (???)'
                                  : '🔒 Escala oculta (???)'
                                : onDuty
                                  ? '☕ No balcão agora'
                                  : isDayOff
                                    ? '🏖️ Folga hoje'
                                    : '🏠 Fora do turno'}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
