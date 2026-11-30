import type {
  DailyWish,
  DailyWishKind,
  FoodItemId,
  FoodSlotPeriod,
  FridgeInventory,
  FurnitureType,
  HappinessRewardId,
  HouseBill,
  HouseBillState,
  HouseTier,
  MailboxLetter,
  MailboxState,
  PetState,
  PetTraits,
  PlacedFurniture,
} from '../types/game';

export const BILL_CYCLE_MS = 48 * 60 * 60 * 1000; // 2 dias reais (48h)
export const BILL_GRACE_MS = 24 * 60 * 60 * 1000; // 24h reais para pagar
export const BILL_DUE_SOON_MS = 6 * 60 * 60 * 1000; // Aviso leve 6h antes de vencer
export const MAILBOX_LETTER_INTERVAL_MS = 45 * 60 * 1000; // Nova cartinha/mimo a cada 45 min reais
export const TECHNICIAN_REPAIR_COST = 80;
export const TOOLKIT_REPAIR_COST = 50;
export const TOOLKIT_SHOP_PRICE = 45;
export const GARDENING_KIT_PRICE = 85;
export const FISHING_KIT_PRICE = 95;
export const REPAIR_XP_REWARD = 18;
export const REPAIR_TRY_XP_REWARD = 3;

export function getInstantRepairCost(hasToolkit = false): number {
  return hasToolkit ? TOOLKIT_REPAIR_COST : TECHNICIAN_REPAIR_COST;
}

export interface FoodCatalogItem {
  id: FoodItemId;
  name: string;
  emoji: string;
  price: number;
  period: FoodSlotPeriod;
  baseHunger: number;
  baseHealth: number;
  baseEnergy: number;
  baseMental: number;
  baseInspiration?: number;
  isFishingDrop?: boolean;
  isRawIngredientOnly?: boolean;
  bonusLabel: string;
  description: string;
}

export const FOOD_ITEMS: FoodCatalogItem[] = [
  {
    id: 'coffee',
    name: 'Café Quentinho',
    emoji: '☕',
    price: 10,
    period: 'morning',
    baseHunger: 40,
    baseHealth: 2,
    baseEnergy: 12,
    baseMental: 8,
    bonusLabel: '+15 Energia extra (06h–11h)',
    description: 'Desperta o pet pela manhã com energia extra.',
  },
  {
    id: 'toast',
    name: 'Pão na Chapa',
    emoji: '🍞',
    price: 12,
    period: 'morning',
    baseHunger: 46,
    baseHealth: 4,
    baseEnergy: 6,
    baseMental: 2,
    bonusLabel: '+14 Energia extra (06h–11h)',
    description: 'Crocante e amanteigado, clássico do café da manhã.',
  },
  {
    id: 'fruits',
    name: 'Salada de Frutas',
    emoji: '🍓',
    price: 15,
    period: 'morning',
    baseHunger: 44,
    baseHealth: 10,
    baseEnergy: 8,
    baseMental: 4,
    bonusLabel: '+12 Energia e +6 Saúde (06h–11h)',
    description: 'Fresca, leve e cheia de vitaminas matinais.',
  },
  {
    id: 'pf',
    name: 'Prato Feito',
    emoji: '🍛',
    price: 22,
    period: 'meal',
    baseHunger: 60,
    baseHealth: 8,
    baseEnergy: 4,
    baseMental: 3,
    bonusLabel: '+10 Saúde e bônus de sabor (Almoço/Jantar)',
    description: 'Refeição pronta e caprichada para matar a fome.',
  },
  {
    id: 'soup',
    name: 'Sopa Caseira',
    emoji: '🍲',
    price: 18,
    period: 'meal',
    baseHunger: 52,
    baseHealth: 12,
    baseEnergy: 4,
    baseMental: 6,
    bonusLabel: '+12 Saúde extra (Almoço/Jantar)',
    description: 'Quentinha e nutritiva para o almoço ou jantar.',
  },
  {
    id: 'roasted_fish',
    name: 'Peixe Assado',
    emoji: '🐟',
    price: 25,
    period: 'meal',
    baseHunger: 56,
    baseHealth: 14,
    baseEnergy: 5,
    baseMental: 6,
    bonusLabel: '+14 Saúde extra (Almoço/Jantar)',
    description: 'Rico em ômega, ótimo para saúde e saciedade.',
  },
  {
    id: 'cake',
    name: 'Fatia de Bolo',
    emoji: '🍰',
    price: 16,
    period: 'snack',
    baseHunger: 42,
    baseHealth: 0,
    baseEnergy: 6,
    baseMental: 10,
    bonusLabel: '+10 Diversão e +8 Inspiração (Lanche/Madrugada)',
    description: 'Doce aconchegante para tardes e madrugadas.',
  },
  {
    id: 'snack',
    name: 'Lanche Rápido',
    emoji: '🥪',
    price: 14,
    period: 'snack',
    baseHunger: 48,
    baseHealth: 2,
    baseEnergy: 4,
    baseMental: 6,
    bonusLabel: '+8 Diversão e +6 Fome (Lanche/Madrugada)',
    description: 'Sanduíche prático para qualquer lanche ou madrugada.',
  },
  {
    id: 'fish_lambari',
    name: 'Lambari / Tilápia (Cru)',
    emoji: '🐟',
    price: 0,
    period: 'meal',
    baseHunger: 24,
    baseHealth: 5,
    baseEnergy: 2,
    baseMental: 0,
    baseInspiration: 0,
    isFishingDrop: true,
    isRawIngredientOnly: true,
    bonusLabel: 'Peixe Cru · Use no Fogão',
    description: 'Ingrediente cru pescado no lago. Prepare no Fogão com a receita de Peixe Grelhado!',
  },
  {
    id: 'fish_carpa',
    name: 'Carpa / Tucunaré (Cru)',
    emoji: '🐠',
    price: 0,
    period: 'meal',
    baseHunger: 26,
    baseHealth: 10,
    baseEnergy: 3,
    baseMental: 2,
    baseInspiration: 0,
    isFishingDrop: true,
    isRawIngredientOnly: true,
    bonusLabel: 'Peixe Cru · Use no Fogão',
    description: 'Ingrediente cru fresco. Cozinhe no Fogão usando a receita de Peixe Grelhado!',
  },
  {
    id: 'fish_salmao',
    name: 'Salmão Prateado (Cru)',
    emoji: '🍣',
    price: 0,
    period: 'meal',
    baseHunger: 28,
    baseHealth: 10,
    baseEnergy: 4,
    baseMental: 15,
    baseInspiration: 4,
    isFishingDrop: true,
    isRawIngredientOnly: true,
    bonusLabel: 'Peixe Cru · Use no Fogão',
    description: 'Corte cru nobre pescado no lago. Prepare no Fogão ou Banquete Gourmet!',
  },
  {
    id: 'fish_robalo',
    name: 'Robalo Real (Cru)',
    emoji: '🐡',
    price: 0,
    period: 'meal',
    baseHunger: 29,
    baseHealth: 12,
    baseEnergy: 5,
    baseMental: 12,
    baseInspiration: 15,
    isFishingDrop: true,
    isRawIngredientOnly: true,
    bonusLabel: 'Peixe Cru · Use no Fogão',
    description: 'Filé cru épico do lago. Exige preparo no Fogão com minigame culinário!',
  },
  {
    id: 'fish_dragao',
    name: 'Peixe-Dragão Dourado (Cru)',
    emoji: '🐉',
    price: 0,
    period: 'meal',
    baseHunger: 30,
    baseHealth: 18,
    baseEnergy: 8,
    baseMental: 20,
    baseInspiration: 30,
    isFishingDrop: true,
    isRawIngredientOnly: true,
    bonusLabel: 'Peixe Cru Lendário · Use no Fogão',
    description: 'Iguaria crua lendária pescada no lago! Prepare no Fogão para servir ao pet.',
  },
];

export const FOOD_CATALOG: Record<FoodItemId, FoodCatalogItem> = FOOD_ITEMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FoodItemId, FoodCatalogItem>
);

export type DeliveryItemId = 'delivery_snack' | 'delivery_pizza' | 'delivery_marmita';

export interface DeliveryCatalogItem {
  id: DeliveryItemId;
  name: string;
  emoji: string;
  price: number;
  hungerGain: number;
  healthGain: number;
  energyGain: number;
  mentalGain: number;
  affinityGain: number;
  bathroomUrgencyDelta: number;
  description: string;
}

export const DELIVERY_ITEMS: DeliveryCatalogItem[] = [
  {
    id: 'delivery_snack',
    name: 'Combo Lanche Express',
    emoji: '🍔',
    price: 38,
    hungerGain: 24,
    healthGain: -1,
    energyGain: 3,
    mentalGain: 5,
    affinityGain: 1,
    bathroomUrgencyDelta: 8,
    description:
      'Entrega imediata pela geladeira, porém mais cara e sustenta bem menos que um lanche normal.',
  },
  {
    id: 'delivery_pizza',
    name: 'Pizza de Caixa Express',
    emoji: '🍕',
    price: 46,
    hungerGain: 30,
    healthGain: -2,
    energyGain: 4,
    mentalGain: 7,
    affinityGain: 2,
    bathroomUrgencyDelta: 10,
    description:
      'Prática para emergências sem ir ao Mercadinho, mas pesa no bolso e mata menos fome.',
  },
  {
    id: 'delivery_marmita',
    name: 'Marmita Delivery',
    emoji: '🥡',
    price: 58,
    hungerGain: 36,
    healthGain: 1,
    energyGain: 5,
    mentalGain: 4,
    affinityGain: 2,
    bathroomUrgencyDelta: 11,
    description:
      'Refeição pronta por aplicativo: custa mais caro que a loja e rende menos que um Prato Feito.',
  },
];

export const DELIVERY_CATALOG: Record<DeliveryItemId, DeliveryCatalogItem> = DELIVERY_ITEMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<DeliveryItemId, DeliveryCatalogItem>
);

export const DEFAULT_FRIDGE_INVENTORY: FridgeInventory = {
  coffee: 1,
  toast: 1,
  fruits: 1,
  pf: 1,
  soup: 0,
  roasted_fish: 0,
  cake: 0,
  snack: 1,
  fish_lambari: 0,
  fish_carpa: 0,
  fish_salmao: 0,
  fish_robalo: 0,
  fish_dragao: 0,
};

export function createEmptyFridgeInventory(): FridgeInventory {
  return {
    coffee: 0,
    toast: 0,
    fruits: 0,
    pf: 0,
    soup: 0,
    roasted_fish: 0,
    cake: 0,
    snack: 0,
    fish_lambari: 0,
    fish_carpa: 0,
    fish_salmao: 0,
    fish_robalo: 0,
    fish_dragao: 0,
  };
}

export function getTotalFridgeItems(inv: FridgeInventory): number {
  return (Object.keys(inv) as FoodItemId[]).reduce((sum, key) => sum + Math.max(0, inv[key] || 0), 0);
}

export function getCurrentMealPeriod(date: Date = new Date()): FoodSlotPeriod {
  const hour = date.getHours();
  if (hour >= 6 && hour < 11) return 'morning';
  if ((hour >= 11 && hour < 14) || (hour >= 18 && hour < 22)) return 'meal';
  return 'snack';
}

export function getMealPeriodLabel(period: FoodSlotPeriod): string {
  if (period === 'morning') return 'Manhã (06h–11h)';
  if (period === 'meal') return 'Almoço / Jantar (11h–14h e 18h–22h)';
  return 'Lanche / Madrugada';
}

export function computeFoodEffects(
  foodId: FoodItemId,
  date: Date = new Date()
): {
  hungerGain: number;
  healthGain: number;
  energyGain: number;
  mentalGain: number;
  inspirationGain: number;
  affinityGain: number;
  bathroomUrgencyDelta: number;
  isRecommendedHour: boolean;
} {
  const item = FOOD_CATALOG[foodId];
  const currentPeriod = getCurrentMealPeriod(date);
  const isRecommendedHour = item.period === currentPeriod;

  let hungerGain = item.baseHunger;
  let healthGain = item.baseHealth;
  let energyGain = item.baseEnergy;
  let mentalGain = item.baseMental;
  let inspirationGain = item.baseInspiration ?? 2;
  let affinityGain = item.isFishingDrop ? 4 : 3;
  const bathroomUrgencyDelta =
    foodId === 'coffee'
      ? 16
      : foodId === 'soup' || foodId === 'fruits' || foodId === 'cake'
        ? 11
        : 8;

  if (isRecommendedHour && !item.isFishingDrop) {
    affinityGain += 1;
    if (currentPeriod === 'morning') {
      energyGain += foodId === 'coffee' ? 15 : foodId === 'toast' ? 14 : 12;
      if (foodId === 'fruits') healthGain += 6;
    } else if (currentPeriod === 'meal') {
      hungerGain = Math.min(60, hungerGain + (foodId === 'pf' ? 0 : 4));
      healthGain += foodId === 'roasted_fish' ? 14 : foodId === 'soup' ? 12 : 10;
      mentalGain += 4;
    } else {
      mentalGain += foodId === 'cake' ? 10 : 8;
      if (foodId === 'cake') inspirationGain += 8;
      if (foodId === 'snack') hungerGain = Math.min(60, hungerGain + 6);
    }
  }

  return {
    hungerGain,
    healthGain,
    energyGain,
    mentalGain,
    inspirationGain,
    affinityGain,
    bathroomUrgencyDelta,
    isRecommendedHour,
  };
}

export function pickFirstAvailableFoodId(
  inv: FridgeInventory,
  date: Date = new Date()
): FoodItemId | null {
  const period = getCurrentMealPeriod(date);
  const preferred = FOOD_ITEMS.filter(
    (f) => !f.isRawIngredientOnly && f.period === period && inv[f.id] > 0
  );
  if (preferred.length > 0) return preferred[0].id;
  const any = FOOD_ITEMS.find((f) => !f.isRawIngredientOnly && inv[f.id] > 0);
  return any ? any.id : null;
}

// ============================================================================
// HAPPINESS REWARDS & DAILY WISHES
// ============================================================================

export interface HappinessRewardItem {
  id: HappinessRewardId;
  name: string;
  cost: number;
  emoji: string;
  description: string;
}

export const HAPPINESS_REWARDS: HappinessRewardItem[] = [
  {
    id: 'stainless_steel',
    name: 'Toque Cuidadoso',
    cost: 300,
    emoji: '🧤',
    description:
      'Fome e Higiene caem 25% mais devagar e o desgaste oculto dos aparelhos cai pela metade enquanto Felicidade estiver ≥ 300 pts.',
  },
  {
    id: 'fast_observer',
    name: 'Observador Rápido',
    cost: 450,
    emoji: '🔭',
    description: 'Evolução de traços e afinidade +30% mais rápida enquanto Felicidade ≥ 450 pts.',
  },
  {
    id: 'friendship_master',
    name: 'Mestre da Amizade',
    cost: 600,
    emoji: '💛',
    description: 'Bônus dobrado de afinidade ao elogiar e dar carinho enquanto Felicidade ≥ 600 pts.',
  },
];

export const HAPPINESS_BAR_MILESTONE = 300;
export const HAPPINESS_DECAY_STORAGE_KEY = 'cantinho_happiness_decay_at_v1';
export const HAPPINESS_DECAY_PER_HOUR = 7; // ~7 pts/hour real-time continuous decay
export const HAPPINESS_MAX_POINTS = 750;

export function getActiveHappinessRewards(happinessPoints: number): HappinessRewardId[] {
  const effective = Math.floor(Math.max(0, happinessPoints));
  return HAPPINESS_REWARDS.filter((r) => effective >= r.cost).map((r) => r.id);
}

export function resetHappinessDecayClock(nowMs: number = Date.now()): void {
  try {
    localStorage.setItem(HAPPINESS_DECAY_STORAGE_KEY, String(nowMs));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyRealTimeHappinessDecay(
  currentPoints: number,
  nowMs: number = Date.now()
): { nextPoints: number; decayed: number } {
  const safeCurrent =
    typeof currentPoints === 'number' && Number.isFinite(currentPoints)
      ? Math.max(0, currentPoints)
      : 0;

  let lastDecayAt = 0;
  try {
    const raw = localStorage.getItem(HAPPINESS_DECAY_STORAGE_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) {
        lastDecayAt = Math.min(nowMs, parsed);
      }
    }
  } catch {
    // Ignore storage read errors
  }

  if (lastDecayAt <= 0) {
    resetHappinessDecayClock(nowMs);
    return { nextPoints: safeCurrent, decayed: 0 };
  }

  const elapsedMs = Math.max(0, nowMs - lastDecayAt);
  if (elapsedMs < 1000) {
    return { nextPoints: safeCurrent, decayed: 0 };
  }

  const loss = (elapsedMs / (60 * 60 * 1000)) * HAPPINESS_DECAY_PER_HOUR;
  const nextPoints = Math.max(0, Number((safeCurrent - loss).toFixed(4)));
  resetHappinessDecayClock(nowMs);
  return {
    nextPoints,
    decayed: Math.max(0, safeCurrent - nextPoints),
  };
}

interface WishTemplate {
  kind: DailyWishKind;
  title: string;
  description: string;
  points: number;
  rewardCoins: number;
  rewardXp: number;
  rewardAffinity: number;
  score: (pet: PetState, ctx: WishContext) => number;
}

export interface WishContext {
  dirtyDishes: number;
  hasBrokenObject: boolean;
  hasComputer: boolean;
  hasEasel: boolean;
  hasBath: boolean;
  hasGardeningKit?: boolean;
  hasStove?: boolean;
  hasIndoorPot?: boolean;
  hasWaterableIndoorPot?: boolean;
  hasUnwateredPlot?: boolean;
  hasTv?: boolean;
  hasGuitar?: boolean;
  hasArcade?: boolean;
  hasToilet?: boolean;
  hasDiary?: boolean;
  hasBookshelf?: boolean;
  utilitiesCut?: boolean;
}

const WISH_TEMPLATES: WishTemplate[] = [
  {
    kind: 'eat_on_time',
    title: 'Comer no horário certo',
    description: 'Sirva da geladeira um alimento recomendado para o horário atual.',
    points: 16,
    rewardCoins: 0,
    rewardXp: 16,
    rewardAffinity: 3,
    score: (pet) => (pet.hunger < 72 ? 95 : 42) + pet.traits.carinhoso * 0.2,
  },
  {
    kind: 'cook_stove_meal',
    title: 'Comer comida feita no fogão',
    description: 'Prepare uma receita quentinha no Fogão para o pet saborear.',
    points: 18,
    rewardCoins: 3,
    rewardXp: 24,
    rewardAffinity: 3,
    score: (pet, ctx) =>
      ctx.hasStove && !ctx.utilitiesCut
        ? (pet.hunger < 78 ? 98 : 48) + pet.traits.carinhoso * 0.25
        : 0,
  },
  {
    kind: 'relaxing_bath',
    title: 'Tomar um banho relaxante',
    description: 'Use um chuveiro, banheira ou ofurô no Banheiro.',
    points: 16,
    rewardCoins: 0,
    rewardXp: 16,
    rewardAffinity: 3,
    score: (pet, ctx) =>
      ctx.hasBath && !ctx.utilitiesCut
        ? (pet.hygiene < 65 ? 95 : 38) + (100 - pet.hygiene) * 0.4
        : 0,
  },
  {
    kind: 'pet_affection',
    title: 'Fazer carinho',
    description: 'Dê carinho no pet pelo toque ou pelo menu radial.',
    points: 12,
    rewardCoins: 0,
    rewardXp: 12,
    rewardAffinity: 2,
    score: (pet) => 45 + pet.traits.carinhoso * 0.55 + (pet.mentalEnergy < 65 ? 20 : 0),
  },
  {
    kind: 'praise_pet',
    title: 'Elogiar o pet',
    description: 'Clique no pet e dê um elogio sincero.',
    points: 12,
    rewardCoins: 0,
    rewardXp: 12,
    rewardAffinity: 2,
    score: (pet) => 38 + pet.traits.carinhoso * 0.4 + (pet.affinity < 50 ? 25 : 0),
  },
  {
    kind: 'water_plant',
    title: 'Regar uma planta',
    description: 'Regue um vaso de planta dentro de casa ou um canteiro da horta.',
    points: 14,
    rewardCoins: 0,
    rewardXp: 15,
    rewardAffinity: 2,
    score: (pet, ctx) =>
      ctx.hasWaterableIndoorPot || ctx.hasUnwateredPlot
        ? 82 + pet.traits.carinhoso * 0.3 + pet.traits.curioso * 0.2
        : ctx.hasIndoorPot
          ? 34 + pet.traits.carinhoso * 0.2
          : 0,
  },
  {
    kind: 'watch_tv_channel',
    title: 'Assistir a um canal na TV',
    description: 'Escolha Futebol, Jornal ou Filme na TV da sala.',
    points: 14,
    rewardCoins: 0,
    rewardXp: 14,
    rewardAffinity: 2,
    score: (pet, ctx) =>
      ctx.hasTv && !ctx.utilitiesCut
        ? (pet.mentalEnergy < 70 ? 78 : 42) + pet.traits.preguicoso * 0.25
        : 0,
  },
  {
    kind: 'park_outing',
    title: 'Dar um passeio no parque',
    description: 'Vá pelo portão até a Cidade e entre no Parque.',
    points: 17,
    rewardCoins: 3,
    rewardXp: 18,
    rewardAffinity: 3,
    score: (pet) =>
      pet.energy >= 28
        ? (pet.mentalEnergy < 72 ? 84 : 46) + pet.traits.curioso * 0.35
        : 0,
  },
  {
    kind: 'use_guitar',
    title: 'Tocar uma música no violão',
    description: 'Toque no Violão Acústico para praticar ritmo juntos.',
    points: 16,
    rewardCoins: 0,
    rewardXp: 16,
    rewardAffinity: 3,
    score: (pet, ctx) =>
      ctx.hasGuitar ? 46 + pet.traits.artistico * 0.5 + (pet.inspiration < 65 ? 20 : 0) : 0,
  },
  {
    kind: 'use_arcade',
    title: 'Jogar no fliperama',
    description: 'Divirta-se em uma partida no Fliperama.',
    points: 16,
    rewardCoins: 0,
    rewardXp: 16,
    rewardAffinity: 2,
    score: (pet, ctx) =>
      ctx.hasArcade && !ctx.utilitiesCut
        ? 44 + pet.traits.competitivo * 0.45 + (pet.mentalEnergy < 65 ? 22 : 0)
        : 0,
  },
  {
    kind: 'use_toilet',
    title: 'Usar o vaso sanitário',
    description: 'Leve o pet ao banheiro para usar o vaso sanitário.',
    points: 12,
    rewardCoins: 0,
    rewardXp: 12,
    rewardAffinity: 2,
    score: (pet, ctx) =>
      ctx.hasToilet && !ctx.utilitiesCut && (pet.bathroomUrgency ?? 0) >= 35
        ? 70 + (pet.bathroomUrgency ?? 0) * 0.5
        : 0,
  },
  {
    kind: 'use_diary',
    title: 'Abrir o diário secreto',
    description: 'Confira as memórias e pensamentos do pet no Diário.',
    points: 12,
    rewardCoins: 0,
    rewardXp: 14,
    rewardAffinity: 2,
    score: (pet, ctx) =>
      ctx.hasDiary ? 34 + pet.traits.filosofo * 0.45 + (pet.pendingDiaryEntry ? 22 : 0) : 0,
  },
  {
    kind: 'pc_research',
    title: 'Pesquisar no PC',
    description: 'Sugira uma pesquisa no computador ou deixe o pet explorar.',
    points: 18,
    rewardCoins: 3,
    rewardXp: 18,
    rewardAffinity: 2,
    score: (pet, ctx) =>
      ctx.hasComputer && !ctx.utilitiesCut
        ? 30 + pet.traits.nerd * 0.55 + pet.traits.curioso * 0.45
        : 0,
  },
  {
    kind: 'wash_dishes',
    title: 'Lavar a louça',
    description: 'Mande o pet lavar os pratos sujos na Pia da Cozinha.',
    points: 14,
    rewardCoins: 0,
    rewardXp: 14,
    rewardAffinity: 2,
    score: (_pet, ctx) => (ctx.dirtyDishes > 0 ? 92 + ctx.dirtyDishes * 10 : 0),
  },
  {
    kind: 'work_shift',
    title: 'Cumprir um turno de trabalho',
    description: 'Envie o pet pelo portão até a cidade para trabalhar.',
    points: 22,
    rewardCoins: 5,
    rewardXp: 28,
    rewardAffinity: 3,
    score: (pet) => 24 + pet.traits.trabalhador * 0.65 - pet.traits.preguicoso * 0.2,
  },
  {
    kind: 'garden_care',
    title: 'Cuidar da horta',
    description: 'Plante, regue ou colha um canteiro no quintal.',
    points: 14,
    rewardCoins: 0,
    rewardXp: 16,
    rewardAffinity: 2,
    score: (pet, ctx) =>
      ctx.hasGardeningKit === false
        ? 0
        : 28 + pet.traits.curioso * 0.35 + pet.traits.trabalhador * 0.25,
  },
  {
    kind: 'sleep_rest',
    title: 'Tirar uma soneca revigorante',
    description: 'Recupere a energia dormindo em uma cama.',
    points: 14,
    rewardCoins: 0,
    rewardXp: 14,
    rewardAffinity: 2,
    score: (pet) => (pet.energy < 55 ? 85 : 20) + pet.traits.preguicoso * 0.4,
  },
  {
    kind: 'paint_art',
    title: 'Criar uma nova arte',
    description: 'Desenhe no cavalete (sozinho ou em parceria).',
    points: 18,
    rewardCoins: 0,
    rewardXp: 20,
    rewardAffinity: 3,
    score: (pet, ctx) =>
      ctx.hasEasel ? 26 + pet.traits.artistico * 0.7 + pet.traits.filosofo * 0.25 : 0,
  },
  {
    kind: 'repair_object',
    title: 'Consertar objeto quebrado',
    description: 'Conserte um aparelho quebrado com Técnico ou no minigame.',
    points: 20,
    rewardCoins: 4,
    rewardXp: 24,
    rewardAffinity: 3,
    score: (_pet, ctx) => (ctx.hasBrokenObject ? 120 : 0),
  },
  {
    kind: 'read_book',
    title: 'Ler capítulo na Estante',
    description: 'Abra a Estante de Livros e leia um capítulo de um livro comprado.',
    points: 17,
    rewardCoins: 0,
    rewardXp: 20,
    rewardAffinity: 3,
    score: (pet, ctx) =>
      ctx.hasBookshelf ? 38 + pet.traits.nerd * 0.4 + pet.traits.filosofo * 0.35 : 0,
  },
];

export function getWishTemplateRewards(kind: DailyWishKind): {
  points: number;
  rewardCoins: number;
  rewardXp: number;
  rewardAffinity: number;
} {
  const tmpl = WISH_TEMPLATES.find((t) => t.kind === kind);
  return {
    points: tmpl?.points ?? 12,
    rewardCoins: tmpl?.rewardCoins ?? 0,
    rewardXp: tmpl?.rewardXp ?? 15,
    rewardAffinity: tmpl?.rewardAffinity ?? 2,
  };
}

function getCreatorTraitWishBonus(kind: DailyWishKind, pet: PetState): number {
  const traits = pet.creatorTraits ?? [];
  if (traits.length === 0) return 0;
  let bonus = 0;
  if (traits.includes('ativo')) {
    if (kind === 'park_outing' || kind === 'garden_care' || kind === 'use_arcade') bonus += 24;
  }
  if (traits.includes('criativo')) {
    if (kind === 'paint_art' || kind === 'use_guitar' || kind === 'use_diary') bonus += 24;
  }
  if (traits.includes('sonolento') || traits.includes('preguicoso')) {
    if (kind === 'sleep_rest' || kind === 'watch_tv_channel' || kind === 'relaxing_bath') bonus += 24;
  }
  if (traits.includes('intelectual') || traits.includes('curioso')) {
    if (kind === 'read_book' || kind === 'pc_research' || kind === 'use_diary') bonus += 22;
  }
  if (traits.includes('carinhoso') || traits.includes('triste') || traits.includes('alegre') || traits.includes('feliz')) {
    if (kind === 'pet_affection' || kind === 'praise_pet' || kind === 'cook_stove_meal') bonus += 20;
  }
  if (traits.includes('corajoso') || traits.includes('rabugento')) {
    if (kind === 'work_shift' || kind === 'repair_object' || kind === 'wash_dishes') bonus += 20;
  }
  if (traits.includes('zoeiro') || traits.includes('sortudo') || traits.includes('descolado')) {
    if (kind === 'use_arcade' || kind === 'park_outing' || kind === 'use_guitar') bonus += 18;
  }
  return bonus;
}

export function generateDailyWishes(
  pet: PetState,
  ctx: WishContext,
  existing: DailyWish[] = [],
  nowMs: number = Date.now(),
  targetCount: number = 3,
  excludedKinds: DailyWishKind[] = []
): DailyWish[] {
  const cappedTarget = Math.max(2, Math.min(3, targetCount));
  const result = existing.slice(0, cappedTarget).map((wish) => {
    const tmpl = WISH_TEMPLATES.find((t) => t.kind === wish.kind);
    return tmpl
      ? {
          ...wish,
          points: tmpl.points,
          rewardCoins: Math.min(wish.rewardCoins ?? tmpl.rewardCoins, tmpl.rewardCoins),
          rewardXp: wish.rewardXp ?? tmpl.rewardXp,
          rewardAffinity: wish.rewardAffinity ?? tmpl.rewardAffinity,
        }
      : wish;
  });
  const usedKinds = new Set<DailyWishKind>(result.map((w) => w.kind));
  const excludedSet = new Set<DailyWishKind>(excludedKinds);

  while (result.length < cappedTarget) {
    let candidates = WISH_TEMPLATES.filter(
      (t) => !usedKinds.has(t.kind) && !excludedSet.has(t.kind)
    )
      .map((t) => {
        const baseScore = t.score(pet, ctx);
        return {
          template: t,
          weight:
            baseScore > 0
              ? Math.max(0, baseScore + getCreatorTraitWishBonus(t.kind, pet) + Math.random() * 18)
              : 0,
        };
      })
      .filter((c) => c.weight > 0);

    if (candidates.length === 0) {
      candidates = WISH_TEMPLATES.filter((t) => !usedKinds.has(t.kind))
        .map((t) => {
          const baseScore = t.score(pet, ctx);
          return {
            template: t,
            weight:
              baseScore > 0
                ? Math.max(0, baseScore + getCreatorTraitWishBonus(t.kind, pet) + Math.random() * 18)
                : 0,
          };
        })
        .filter((c) => c.weight > 0);
    }

    if (candidates.length === 0) break;

    candidates.sort((a, b) => b.weight - a.weight);
    const poolTop = candidates.slice(0, Math.min(5, candidates.length));
    const chosen = poolTop[Math.floor(Math.random() * poolTop.length)].template;

    usedKinds.add(chosen.kind);
    result.push({
      id: `wish-${chosen.kind}-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
      kind: chosen.kind,
      title: chosen.title,
      description: chosen.description,
      points: chosen.points,
      rewardCoins: chosen.rewardCoins,
      rewardXp: chosen.rewardXp,
      rewardAffinity: chosen.rewardAffinity,
      createdAt: nowMs,
    });
  }

  return result;
}

// ============================================================================
// CAREER PROGRESSION (LEVELS 1..5)
// ============================================================================

export interface CareerLevelInfo {
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  minXp: number;
  nextXp: number | null;
  payMultiplier: number;
}

export const CAREER_LEVELS: CareerLevelInfo[] = [
  { level: 1, title: 'Aprendiz', minXp: 0, nextXp: 180, payMultiplier: 1.0 },
  { level: 2, title: 'Assistente', minXp: 180, nextXp: 480, payMultiplier: 1.2 },
  { level: 3, title: 'Especialista', minXp: 480, nextXp: 920, payMultiplier: 1.45 },
  { level: 4, title: 'Gerente', minXp: 920, nextXp: 1550, payMultiplier: 1.75 },
  { level: 5, title: 'Diretor', minXp: 1550, nextXp: null, payMultiplier: 2.0 },
];

export function getCareerLevelInfo(careerXp: number): CareerLevelInfo {
  let current = CAREER_LEVELS[0];
  for (const lvl of CAREER_LEVELS) {
    if (careerXp >= lvl.minXp) {
      current = lvl;
    }
  }
  return current;
}

export function getScaledWorkReward(baseCoins: number, careerXp: number): number {
  const info = getCareerLevelInfo(careerXp);
  return Math.round(baseCoins * info.payMultiplier);
}

/**
 * Computes drastically scaled affinity gain with higher difficulty when the pet
 * is resentful (affinity <= 0), angry (grumpyTimer > 0 or affinity < 20), or sulky (< 40).
 */
export function computeScaledAffinityGain(
  pet: {
    affinity: number;
    grumpyTimer?: number;
    unlockedHappinessRewards?: string[];
  },
  baseDelta: number,
  isPetOrPraise = false
): number {
  if (!Number.isFinite(baseDelta) || baseDelta <= 0) return 0;

  let mult = 0.32;
  if (pet.unlockedHappinessRewards?.includes('fast_observer')) {
    mult *= 1.15;
  }
  if (isPetOrPraise && pet.unlockedHappinessRewards?.includes('friendship_master')) {
    mult *= 1.35;
  }

  // Harder recovery when the pet is angry, sulky, or resentful
  if (pet.affinity <= 0) {
    mult *= 0.25;
  } else if ((pet.grumpyTimer ?? 0) > 0 || pet.affinity < 20) {
    mult *= 0.4;
  } else if (pet.affinity < 40) {
    mult *= 0.6;
  }

  const scaled = Math.max(0.1, Number((baseDelta * mult).toFixed(2)));
  return scaled;
}

// ============================================================================
// UTILITY BILLS (3-DAY REAL CYCLE, 24H GRACE PERIOD)
// ============================================================================

const HOUSE_TIER_BILL_META: Record<HouseTier, { name: string; baseFee: number }> = {
  0: { name: 'Kitnet', baseFee: 24 },
  1: { name: '1 Quarto', baseFee: 32 },
  2: { name: 'Cozinha Separada', baseFee: 40 },
  3: { name: 'Casa Grande', baseFee: 50 },
};

export function calculateHouseBill(
  furniture: PlacedFurniture[],
  houseTier: HouseTier = 0
): {
  amount: number;
  breakdown: string;
} {
  let electricCount = 0;
  let waterCount = 0;
  let houseCount = 0;

  for (const item of furniture) {
    const t = item.type;
    if (
      t === 'computer' ||
      t === 'pc_mid' ||
      t === 'pc_gamer' ||
      t === 'pc_ultra_luxury' ||
      t === 'tv' ||
      t === 'tv_led' ||
      t === 'tv_4k' ||
      t === 'tv_oled_luxury' ||
      t === 'fridge' ||
      t === 'fridge_duplex' ||
      t === 'fridge_frostfree' ||
      t === 'fridge_smart_luxury' ||
      t === 'arcade_cabinet' ||
      t === 'nightstand_lamp' ||
      t === 'floor_lamp' ||
      t === 'kitchen_stove' ||
      t === 'kitchen_stove_inox' ||
      t === 'stove_cooktop' ||
      t === 'stove_chef_luxury'
    ) {
      electricCount += 1;
    } else if (
      t === 'shower_basic' ||
      t === 'shower_electric' ||
      t === 'bathtub' ||
      t === 'bathtub_hydro' ||
      t === 'ofuro' ||
      t === 'toilet_basic' ||
      t === 'toilet_modern' ||
      t === 'kitchen_sink'
    ) {
      waterCount += 1;
      if (t === 'shower_electric' || t === 'bathtub_hydro' || t === 'ofuro') {
        electricCount += 1;
      }
    } else if (
      t !== 'grass_tuft' &&
      t !== 'pebble_stone' &&
      t !== 'wildflower' &&
      t !== 'bush'
    ) {
      houseCount += 1;
    }
  }

  const tierInfo = HOUSE_TIER_BILL_META[houseTier] ?? HOUSE_TIER_BILL_META[0];
  const raw = tierInfo.baseFee + electricCount * 6 + waterCount * 5 + houseCount * 2;
  const amount = Math.max(36, Math.min(165, Math.round(raw)));
  const breakdown = `${tierInfo.name} · ${electricCount} elétricos · ${waterCount} hidráulicos · ${houseCount} móveis`;
  return { amount, breakdown };
}

export function isBillDueSoon(
  bill: HouseBill | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!bill || bill.paid) return false;
  const remaining = bill.dueAt - nowMs;
  return remaining > 0 && remaining <= BILL_DUE_SOON_MS;
}

export function createInitialHouseBillState(nowMs: number = Date.now()): HouseBillState {
  return {
    cycleStartAt: nowMs,
    currentBill: null,
    powerWaterCut: false,
  };
}

export function evaluateHouseBillState(
  prev: HouseBillState,
  furniture: PlacedFurniture[],
  nowMs: number = Date.now(),
  houseTier: HouseTier = 0
): {
  nextState: HouseBillState;
  billJustArrived: boolean;
  billDueSoon: boolean;
  utilitiesJustCut: boolean;
} {
  const next: HouseBillState = {
    cycleStartAt: prev.cycleStartAt || nowMs,
    currentBill: prev.currentBill ? { ...prev.currentBill } : null,
    powerWaterCut: Boolean(prev.powerWaterCut),
  };
  let billJustArrived = false;
  let billDueSoon = false;
  let utilitiesJustCut = false;

  if (!next.currentBill && nowMs - next.cycleStartAt >= BILL_CYCLE_MS) {
    const calc = calculateHouseBill(furniture, houseTier);
    const createdAt = next.cycleStartAt + BILL_CYCLE_MS;
    next.currentBill = {
      id: `bill-${createdAt}`,
      amount: calc.amount,
      createdAt,
      dueAt: createdAt + BILL_GRACE_MS,
      paid: false,
      breakdown: calc.breakdown,
      dueSoonNotified: false,
      hasPaymentMinigame: Math.random() < 0.45,
    };
    billJustArrived = true;
  }

  if (next.currentBill && !next.currentBill.paid) {
    const overdue = nowMs >= next.currentBill.dueAt;
    if (!overdue && isBillDueSoon(next.currentBill, nowMs) && !next.currentBill.dueSoonNotified) {
      next.currentBill.dueSoonNotified = true;
      billDueSoon = true;
    }
    if (overdue && !next.powerWaterCut) {
      utilitiesJustCut = true;
    }
    next.powerWaterCut = overdue;
  } else {
    next.powerWaterCut = false;
  }

  return { nextState: next, billJustArrived, billDueSoon, utilitiesJustCut };
}

// ============================================================================
// MAILBOX LETTERS, INVITATIONS, GIFTS & COUPONS
// ============================================================================

interface MailboxTemplate {
  key: string;
  category: MailboxLetter['category'];
  sender: string;
  buildTitle: (petName: string) => string;
  buildBody: (petName: string, houseTier: HouseTier) => string;
  inviteHint?: string;
  reward?: MailboxLetter['reward'];
}

const MAILBOX_LETTER_TEMPLATES: MailboxTemplate[] = [
  {
    key: 'neighbor_seeds',
    category: 'gift',
    sender: 'Vizinha Dona Clara',
    buildTitle: () => 'Mimo da horta da vizinha 🌱',
    buildBody: (petName) =>
      `Oi vizinho! Vi ${petName} passeando pelo quintal hoje e separei umas sementinhas extras e uma florzinha para deixar o seu jardim ainda mais bonito.`,
    reward: { seeds: { tomato: 2, sunflower: 1 }, furnitureType: 'wildflower', furnitureQty: 1 },
  },
  {
    key: 'park_invite',
    category: 'invitation',
    sender: 'Clube do Parque Verde',
    buildTitle: (petName) => `Convite: Tarde no Parque para ${petName} 🌳`,
    buildBody: (petName) =>
      `Os moradores do bairro estão elogiando as trilhas do Parque esta semana! Que tal levar ${petName} pelo portão para caminhar na trilha? Separamos um lanche caprichado na geladeira para o passeio!`,
    inviteHint: 'Vá pelo portão do quintal até a Cidade e entre no Parque.',
    reward: { foodId: 'snack', foodQty: 1 },
  },
  {
    key: 'bakery_coupon',
    category: 'coupon',
    sender: 'Padaria & Café da Vila',
    buildTitle: () => 'Cupom Vale-Lanche da Padaria 🍰',
    buildBody: (petName) =>
      `Cupom especial de cliente amigo! Resgate abaixo uma fatia de bolo fresquinha na geladeira e pão com ovos extras na despensa para alegrar ${petName}.`,
    reward: { foodId: 'cake', foodQty: 1, ingredientId: 'eggs_bread', ingredientQty: 1 },
  },
  {
    key: 'postman_note',
    category: 'neighborhood',
    sender: 'Carteiro Bento',
    buildTitle: () => 'Recado do Carteiro Bento 📮',
    buildBody: (petName, houseTier) =>
      houseTier >= 2
        ? `Cada vez que passo por aqui a casa está mais bonita! ${petName} sempre me recebe na janela. Deixei um vaso de planta na sua mochila para decorar o cantinho.`
        : `Passando para desejar uma ótima semana no Cantinho! ${petName} parece super esperto. Segue um vaso de planta como brinde do bairro para enfeitar a casa.`,
    reward: { furnitureType: 'indoor_pot', furnitureQty: 1 },
  },
  {
    key: 'market_coupon',
    category: 'coupon',
    sender: 'Empório Central do Bairro',
    buildTitle: () => 'Vale-Mimo de Fidelidade 🏷️',
    buildBody: (petName) =>
      `Preparamos um vale de cliente amigo! Resgate abaixo uma Sopa Caseira na geladeira e temperos extras para a despensa para mimar ${petName} no cantinho.`,
    reward: { foodId: 'soup', foodQty: 1, ingredientId: 'seasoning_noodles', ingredientQty: 1 },
  },
  {
    key: 'lake_invite',
    category: 'invitation',
    sender: 'Associação dos Pescadores',
    buildTitle: () => 'Convite: Brisa do Lago & Pescaria 🎣',
    buildBody: (petName) =>
      `As águas do lago estão calminhas hoje! Se tiver uma vara de pesca ou quiser só refrescar, ${petName} vai adorar dar um pulo no lago. Mandamos um café quentinho e um arbusto para a beira do quintal!`,
    inviteHint: 'Clique no lago do quintal ou na vara de pesca para se divertir.',
    reward: { foodId: 'coffee', foodQty: 1, furnitureType: 'bush', furnitureQty: 1 },
  },
  {
    key: 'art_invite',
    category: 'neighborhood',
    sender: 'Ateliê Comunitário',
    buildTitle: (petName) => `Inspiração para ${petName} 🎨`,
    buildBody: (petName) =>
      `Adoramos saber que há artistas por perto! Mandamos frutinhas frescas e sementes de girassol para despertar novas ideias em ${petName}.`,
    inviteHint: 'Incentive uma pintura no Cavalete ou toque violão juntos.',
    reward: { foodId: 'fruits', foodQty: 1, seeds: { sunflower: 2 } },
  },
];

export function createInitialMailboxState(
  petName: string,
  nowMs: number = Date.now()
): MailboxState {
  const safeName = petName.trim() || 'seu pet';
  const welcomeLetter: MailboxLetter = {
    id: `mail-welcome-${nowMs}`,
    category: 'neighborhood',
    sender: 'Vizinha Dona Clara',
    title: `Boas-vindas ao bairro, ${safeName}! 🏡`,
    body: `Seja muito bem-vindo ao nosso cantinho! Sempre que precisar, passe no Parque ou dê uma olhada no Correio: mandamos cartinhas, convites e mimos em itens para ajudar no dia a dia.`,
    createdAt: nowMs,
    read: false,
    claimed: false,
    reward: {
      foodId: 'toast',
      foodQty: 1,
      seeds: { carrot: 2 },
    },
    inviteHint: 'Resgate o mimo abaixo para receber um Pão na Chapa e sementes de cenoura para a horta!',
  };
  return {
    letters: [welcomeLetter],
    lastLetterAt: nowMs,
    totalReceived: 1,
  };
}

export function evaluateMailboxState(
  prev: MailboxState,
  petName: string,
  houseTier: HouseTier = 0,
  nowMs: number = Date.now()
): {
  nextState: MailboxState;
  letterJustArrived: boolean;
  newLetter: MailboxLetter | null;
} {
  const lastAt = prev.lastLetterAt || nowMs;
  if (nowMs - lastAt < MAILBOX_LETTER_INTERVAL_MS) {
    return { nextState: prev, letterJustArrived: false, newLetter: null };
  }

  const safeName = petName.trim() || 'seu pet';
  const recentSenders = new Set(prev.letters.slice(0, 2).map((l) => l.sender));
  const candidates = MAILBOX_LETTER_TEMPLATES.filter((t) => !recentSenders.has(t.sender));
  const pool = candidates.length > 0 ? candidates : MAILBOX_LETTER_TEMPLATES;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  const newLetter: MailboxLetter = {
    id: `mail-${chosen.key}-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    category: chosen.category,
    sender: chosen.sender,
    title: chosen.buildTitle(safeName),
    body: chosen.buildBody(safeName, houseTier),
    createdAt: nowMs,
    read: false,
    claimed: !chosen.reward,
    reward: chosen.reward,
    inviteHint: chosen.inviteHint,
  };

  // Keep up to 8 letters, prioritizing unread/unclaimed ones
  const combined = [newLetter, ...prev.letters];
  const kept =
    combined.length <= 8
      ? combined
      : [
          ...combined.filter((l) => !l.read || !l.claimed),
          ...combined.filter((l) => l.read && l.claimed),
        ].slice(0, 8);

  return {
    nextState: {
      letters: kept,
      lastLetterAt: nowMs,
      totalReceived: (prev.totalReceived ?? prev.letters.length) + 1,
    },
    letterJustArrived: true,
    newLetter,
  };
}

export function formatRemainingDuration(ms: number): string {
  const safeMs = Math.max(0, ms);
  const totalMinutes = Math.ceil(safeMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${mins.toString().padStart(2, '0')}m`;
  }
  return `${mins}min`;
}

// ============================================================================
// BREAKABLE APPLIANCES / FIXTURES & REPAIR
// ============================================================================

export type RepairMinigameCategory = 'plumbing' | 'thermal' | 'electronics' | 'furniture';

export function isBreakableFurniture(type: FurnitureType): boolean {
  return (
    type === 'computer' ||
    type === 'pc_mid' ||
    type === 'pc_gamer' ||
    type === 'pc_ultra_luxury' ||
    type === 'tv' ||
    type === 'tv_led' ||
    type === 'tv_4k' ||
    type === 'tv_oled_luxury' ||
    type === 'shower_basic' ||
    type === 'shower_electric' ||
    type === 'bathtub' ||
    type === 'bathtub_hydro' ||
    type === 'ofuro' ||
    type === 'toilet_basic' ||
    type === 'toilet_modern' ||
    type === 'fridge' ||
    type === 'fridge_duplex' ||
    type === 'fridge_frostfree' ||
    type === 'fridge_smart_luxury' ||
    type === 'kitchen_sink' ||
    type === 'kitchen_stove' ||
    type === 'kitchen_stove_inox' ||
    type === 'stove_cooktop' ||
    type === 'stove_chef_luxury' ||
    type === 'arcade_cabinet' ||
    type === 'mat' ||
    type === 'bed' ||
    type === 'bed_box' ||
    type === 'bed_comfy' ||
    type === 'bed_luxury' ||
    type === 'sofa' ||
    type === 'armchair' ||
    type === 'table' ||
    type === 'side_table' ||
    type === 'dining_table' ||
    type === 'kitchen_counter' ||
    type === 'bookshelf' ||
    type === 'bookshelf_classic' ||
    type === 'bookshelf_luxury' ||
    type === 'easel' ||
    type === 'acoustic_guitar' ||
    type === 'guitar_electric' ||
    type === 'guitar_pro' ||
    type === 'keyboard_basic' ||
    type === 'piano_upright' ||
    type === 'piano_grand' ||
    type === 'drums_basic' ||
    type === 'drums_rock' ||
    type === 'drums_pro' ||
    type === 'nightstand_lamp' ||
    type === 'floor_lamp' ||
    type === 'phone_classic' ||
    type === 'ball' ||
    type === 'basketball_hoop' ||
    type === 'fishing_rod' ||
    type === 'mini_lab'
  );
}

export function getRepairMinigameCategory(type: FurnitureType): RepairMinigameCategory {
  if (
    type === 'shower_basic' ||
    type === 'shower_electric' ||
    type === 'kitchen_sink' ||
    type === 'bathtub' ||
    type === 'bathtub_hydro' ||
    type === 'ofuro' ||
    type === 'toilet_basic' ||
    type === 'toilet_modern'
  ) {
    return 'plumbing';
  }
  if (
    type === 'fridge' ||
    type === 'fridge_duplex' ||
    type === 'fridge_frostfree' ||
    type === 'fridge_smart_luxury' ||
    type === 'kitchen_stove' ||
    type === 'kitchen_stove_inox' ||
    type === 'stove_cooktop' ||
    type === 'stove_chef_luxury'
  ) {
    return 'thermal';
  }
  if (
    type === 'computer' ||
    type === 'pc_mid' ||
    type === 'pc_gamer' ||
    type === 'pc_ultra_luxury' ||
    type === 'tv' ||
    type === 'tv_led' ||
    type === 'tv_4k' ||
    type === 'tv_oled_luxury' ||
    type === 'arcade_cabinet' ||
    type === 'nightstand_lamp' ||
    type === 'floor_lamp' ||
    type === 'phone_classic' ||
    type === 'guitar_electric' ||
    type === 'guitar_pro' ||
    type === 'mini_lab'
  ) {
    return 'electronics';
  }
  return 'furniture';
}

export function isElectricBrokenStyle(type: FurnitureType): boolean {
  return (
    type === 'computer' ||
    type === 'pc_mid' ||
    type === 'pc_gamer' ||
    type === 'pc_ultra_luxury' ||
    type === 'tv' ||
    type === 'tv_led' ||
    type === 'tv_4k' ||
    type === 'tv_oled_luxury' ||
    type === 'arcade_cabinet' ||
    type === 'fridge' ||
    type === 'fridge_duplex' ||
    type === 'fridge_frostfree' ||
    type === 'fridge_smart_luxury' ||
    type === 'kitchen_stove' ||
    type === 'kitchen_stove_inox' ||
    type === 'stove_cooktop' ||
    type === 'stove_chef_luxury' ||
    type === 'shower_electric' ||
    type === 'bathtub_hydro' ||
    type === 'ofuro' ||
    type === 'nightstand_lamp' ||
    type === 'floor_lamp' ||
    type === 'phone_classic' ||
    type === 'guitar_electric' ||
    type === 'guitar_pro' ||
    type === 'mini_lab'
  );
}

export function isWaterBrokenStyle(type: FurnitureType): boolean {
  return (
    type === 'shower_basic' ||
    type === 'shower_electric' ||
    type === 'bathtub' ||
    type === 'bathtub_hydro' ||
    type === 'ofuro' ||
    type === 'toilet_basic' ||
    type === 'toilet_modern' ||
    type === 'kitchen_sink'
  );
}

export function isBlockedByUtilityCut(type: FurnitureType): boolean {
  return (
    type === 'computer' ||
    type === 'pc_mid' ||
    type === 'pc_gamer' ||
    type === 'pc_ultra_luxury' ||
    type === 'tv' ||
    type === 'tv_led' ||
    type === 'tv_4k' ||
    type === 'tv_oled_luxury' ||
    type === 'arcade_cabinet' ||
    type === 'shower_electric' ||
    type === 'bathtub' ||
    type === 'bathtub_hydro' ||
    type === 'ofuro' ||
    type === 'kitchen_stove_inox' ||
    type === 'stove_cooktop' ||
    type === 'stove_chef_luxury' ||
    type === 'floor_lamp' ||
    type === 'mini_lab'
  );
}

/**
 * Hidden durability profiles scaled by item tier:
 * - Starter / Basic: max 70, 1.0x wear
 * - Mid-tier: max 170, 0.78x wear
 * - High-tier: max 340, 0.58x wear
 * - Luxury: max 620, 0.35x wear
 */
export function getFurnitureDurabilityProfile(type?: FurnitureType): {
  maxDurability: number;
  wearMultiplier: number;
} {
  switch (type) {
    // Starter / Basic models
    case 'fridge':
    case 'kitchen_stove':
    case 'kitchen_sink':
    case 'shower_basic':
    case 'tv':
    case 'computer':
    case 'toilet_basic':
    case 'mat':
    case 'bed':
    case 'sofa':
    case 'armchair':
    case 'table':
    case 'side_table':
    case 'kitchen_counter':
    case 'bookshelf':
    case 'easel':
    case 'acoustic_guitar':
    case 'keyboard_basic':
    case 'drums_basic':
    case 'nightstand_lamp':
    case 'ball':
      return { maxDurability: 70, wearMultiplier: 1.0 };

    // Mid-tier models
    case 'fridge_duplex':
    case 'kitchen_stove_inox':
    case 'bathtub':
    case 'shower_electric':
    case 'tv_led':
    case 'pc_mid':
    case 'toilet_modern':
    case 'bed_box':
    case 'bookshelf_classic':
    case 'guitar_electric':
    case 'piano_upright':
    case 'drums_rock':
    case 'floor_lamp':
    case 'phone_classic':
    case 'arcade_cabinet':
    case 'fishing_rod':
    case 'basketball_hoop':
    case 'mini_lab':
      return { maxDurability: 170, wearMultiplier: 0.78 };

    // High-tier models
    case 'fridge_frostfree':
    case 'stove_cooktop':
    case 'bathtub_hydro':
    case 'tv_4k':
    case 'pc_gamer':
    case 'bed_comfy':
    case 'bookshelf_luxury':
    case 'guitar_pro':
    case 'piano_grand':
    case 'drums_pro':
    case 'dining_table':
      return { maxDurability: 340, wearMultiplier: 0.58 };

    // Luxury top-tier models
    case 'fridge_smart_luxury':
    case 'stove_chef_luxury':
    case 'ofuro':
    case 'tv_oled_luxury':
    case 'pc_ultra_luxury':
    case 'bed_luxury':
      return { maxDurability: 620, wearMultiplier: 0.35 };

    default:
      return { maxDurability: 100, wearMultiplier: 0.9 };
  }
}

export function getApplianceWearProfile(type?: FurnitureType): {
  damageMultiplier: number;
  maxDurability: number;
} {
  const profile = getFurnitureDurabilityProfile(type);
  return {
    damageMultiplier: profile.wearMultiplier,
    maxDurability: profile.maxDurability,
  };
}

export function normalizeFurnitureDurabilityState(item: PlacedFurniture): {
  durability: number;
  maxDurability: number;
  damage: number;
  wearCount: number;
  isBroken: boolean;
} {
  const { maxDurability } = getFurnitureDurabilityProfile(item.type);
  if (item.isBroken) {
    return {
      durability: 0,
      maxDurability,
      damage: 100,
      wearCount: 100,
      isBroken: true,
    };
  }
  if (typeof item.durability === 'number' && Number.isFinite(item.durability)) {
    const clamped = Math.max(0, Math.min(maxDurability, Math.round(item.durability)));
    const pctDamage = Math.min(100, Math.max(0, Math.round(((maxDurability - clamped) / maxDurability) * 100)));
    return {
      durability: clamped,
      maxDurability,
      damage: pctDamage,
      wearCount: pctDamage,
      isBroken: clamped <= 0,
    };
  }
  const legacyDamage =
    typeof item.damage === 'number' && Number.isFinite(item.damage)
      ? Math.max(0, Math.min(100, item.damage))
      : 0;
  const migratedDurability = Math.max(1, Math.round(maxDurability * (1 - legacyDamage / 100)));
  return {
    durability: migratedDurability,
    maxDurability,
    damage: legacyDamage,
    wearCount: legacyDamage,
    isBroken: false,
  };
}

/**
 * Hidden durability system for all breakable furniture & appliances:
 * - Always rolls damage between 5 and 15 on every interaction/use.
 * - Tier wearMultiplier + Careful Touch + Repair Kit reduce wear.
 * - When durability reaches 0, breaks with 100% certainty.
 */
export function applyHiddenFurnitureDamage(
  itemOrDamage: PlacedFurniture | number,
  hasCarefulTouch: boolean,
  type?: FurnitureType,
  hasToolkit = false
): {
  nextDurability: number;
  maxDurability: number;
  nextDamage: number;
  added: number;
  broke: boolean;
} {
  const resolvedType = typeof itemOrDamage === 'number' ? type : itemOrDamage.type;
  const profile = getFurnitureDurabilityProfile(resolvedType);
  const maxDurability =
    typeof itemOrDamage !== 'number' &&
    typeof itemOrDamage.maxDurability === 'number' &&
    Number.isFinite(itemOrDamage.maxDurability) &&
    itemOrDamage.maxDurability > 0
      ? itemOrDamage.maxDurability
      : profile.maxDurability;

  let currentDurability: number;
  if (typeof itemOrDamage === 'number') {
    const safePct = Math.max(0, Math.min(100, Number.isFinite(itemOrDamage) ? itemOrDamage : 0));
    currentDurability = Math.round(maxDurability * (1 - safePct / 100));
  } else if (typeof itemOrDamage.durability === 'number' && Number.isFinite(itemOrDamage.durability)) {
    currentDurability = Math.max(0, Math.min(maxDurability, itemOrDamage.durability));
  } else {
    const safePct =
      typeof itemOrDamage.damage === 'number' && Number.isFinite(itemOrDamage.damage)
        ? Math.max(0, Math.min(100, itemOrDamage.damage))
        : 0;
    currentDurability = Math.round(maxDurability * (1 - safePct / 100));
  }

  const rawRoll = 5 + Math.floor(Math.random() * 11); // 5..15
  const scaled =
    rawRoll *
    profile.wearMultiplier *
    (hasCarefulTouch ? 0.65 : 1) *
    (hasToolkit ? 0.78 : 1);
  const appliedDamage = Math.max(1, Math.round(scaled));
  const nextDurability = Math.max(0, currentDurability - appliedDamage);
  const broke = nextDurability <= 0;
  const nextDamage = broke
    ? 100
    : Math.min(99, Math.max(0, Math.round(((maxDurability - nextDurability) / maxDurability) * 100)));

  return {
    nextDurability,
    maxDurability,
    nextDamage,
    added: appliedDamage,
    broke,
  };
}

export function shouldBreakAfterUse(type: FurnitureType, nextWearCount: number): boolean {
  if (!isBreakableFurniture(type)) return false;
  return nextWearCount >= 100;
}

export function getToolkitRepairChance(traits: PetTraits, mecanicaLevel = 1): number {
  const skillScore = traits.nerd * 0.24 + traits.trabalhador * 0.24;
  const mecanicaBonus = Math.max(0, mecanicaLevel - 1) * 0.065;
  return Math.max(0.55, Math.min(0.97, 0.52 + skillScore / 100 + mecanicaBonus));
}

// ============================================================================
// HIDDEN DIRTINESS COUNTER (0..100) & BATH VARIATION STATS
// ============================================================================

export function isSoilableFurniture(type: FurnitureType): boolean {
  return (
    type === 'shower_basic' ||
    type === 'shower_electric' ||
    type === 'bathtub' ||
    type === 'bathtub_hydro' ||
    type === 'ofuro' ||
    type === 'toilet_basic' ||
    type === 'toilet_modern'
  );
}

export function normalizeFurnitureDirtinessState(item: PlacedFurniture): {
  dirtiness?: number;
  isDirty?: boolean;
} {
  if (!isSoilableFurniture(item.type)) {
    return { dirtiness: undefined, isDirty: undefined };
  }
  if (item.isDirty) {
    return { dirtiness: 100, isDirty: true };
  }
  const raw =
    typeof item.dirtiness === 'number' && Number.isFinite(item.dirtiness)
      ? Math.max(0, Math.min(100, Math.round(item.dirtiness)))
      : 0;
  return {
    dirtiness: raw,
    isDirty: raw >= 100,
  };
}

/**
 * Hidden dirtiness accumulation (0..100, never exposed numerically in UI):
 * - Rolls a random base increment between 5 and 15 on each use.
 * - Scaled by the furniture tier resistance (better models resist dirt longer).
 * - Marks isDirty = true when reaching 100.
 */
export function applyHiddenFurnitureDirtiness(
  item: PlacedFurniture,
  hasCarefulTouch = false
): {
  nextDirtiness: number;
  added: number;
  becameDirty: boolean;
} {
  if (!isSoilableFurniture(item.type)) {
    return { nextDirtiness: 0, added: 0, becameDirty: false };
  }
  const current =
    item.isDirty
      ? 100
      : typeof item.dirtiness === 'number' && Number.isFinite(item.dirtiness)
        ? Math.max(0, Math.min(100, Math.round(item.dirtiness)))
        : 0;

  if (current >= 100) {
    return { nextDirtiness: 100, added: 0, becameDirty: true };
  }

  const profile = getFurnitureDurabilityProfile(item.type);
  const rawRoll = 5 + Math.floor(Math.random() * 11); // 5..15
  const scaled = rawRoll * profile.wearMultiplier * (hasCarefulTouch ? 0.8 : 1);
  const added = Math.max(1, Math.round(scaled));
  const nextDirtiness = Math.min(100, current + added);
  return {
    nextDirtiness,
    added,
    becameDirty: nextDirtiness >= 100,
  };
}

export type BathMode = 'quick' | 'relax' | 'tub';

export interface BathVariationStats {
  mode: BathMode;
  label: string;
  hygieneGain: number;
  funGain: number;
  happinessGain: number;
  energyGain: number;
  affinityGain: number;
  durationSec: number;
}

export function getBathVariationStats(
  type: FurnitureType,
  requestedMode?: BathMode
): BathVariationStats {
  if (type === 'bathtub') {
    return {
      mode: 'tub',
      label: 'Banho Completo na Banheira',
      hygieneGain: 100,
      funGain: 24,
      happinessGain: 16,
      energyGain: 8,
      affinityGain: 2,
      durationSec: 8.0,
    };
  }
  if (type === 'bathtub_hydro') {
    return {
      mode: 'tub',
      label: 'Banho Completo na Hidromassagem',
      hygieneGain: 100,
      funGain: 30,
      happinessGain: 22,
      energyGain: 12,
      affinityGain: 2.5,
      durationSec: 8.5,
    };
  }
  if (type === 'ofuro') {
    return {
      mode: 'tub',
      label: 'Banho Completo no Spa de Luxo',
      hygieneGain: 100,
      funGain: 36,
      happinessGain: 28,
      energyGain: 16,
      affinityGain: 3,
      durationSec: 9.0,
    };
  }
  if (type === 'shower_electric') {
    if (requestedMode === 'quick') {
      return {
        mode: 'quick',
        label: 'Ducha Rápida',
        hygieneGain: 45,
        funGain: 0,
        happinessGain: 0,
        energyGain: 0,
        affinityGain: 0,
        durationSec: 2.2,
      };
    }
    return {
      mode: 'relax',
      label: 'Banho Relaxante',
      hygieneGain: 80,
      funGain: 18,
      happinessGain: 12,
      energyGain: 0,
      affinityGain: 1.5,
      durationSec: 6.5,
    };
  }
  // Default: shower_basic
  if (requestedMode === 'quick') {
    return {
      mode: 'quick',
      label: 'Ducha Rápida',
      hygieneGain: 30,
      funGain: 0,
      happinessGain: 0,
      energyGain: 0,
      affinityGain: 0,
      durationSec: 2.2,
    };
  }
  return {
    mode: 'relax',
    label: 'Banho Relaxante',
    hygieneGain: 55,
    funGain: 12,
    happinessGain: 8,
    energyGain: 0,
    affinityGain: 1,
    durationSec: 6.5,
  };
}

export const DIARY_LOCKPICK_COOLDOWN_MS = 30 * 60 * 1000;
export const DIARY_LOCKPICK_FAIL_CHANCE = 0.42;

export function rollDiaryLockpickBreakthrough(
  failChance: number = DIARY_LOCKPICK_FAIL_CHANCE
): boolean {
  const clamped = Math.max(0, Math.min(1, failChance));
  return Math.random() >= clamped;
}

export function formatLockpickCooldownRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}


