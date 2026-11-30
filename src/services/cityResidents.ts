import type {
  ActiveParkOuting,
  CafeteriaAttendantSlot,
  CityHouseholdInfo,
  CityResident,
  CityResidentAppearance,
  CityResidentCohabitationMeta,
  CityResidentHouseholdBond,
  CityResidentInteractionRecord,
  CityResidentParkRoll,
  CityResidentSocialActionId,
  CityResidentSocialStats,
  CityResidentSocialTone,
  CityResidentWorkSchedule,
  CityResidentsSaveState,
  CityWorkplaceVenueId,
  ComplementaryBondBadge,
  FriendshipStageId,
  HostilityStageId,
  HouseTier,
  HouseholdBondType,
  IceCreamMenuItem,
  IceCreamMenuItemId,
  ParkOutingActivityId,
  ParkOutingMode,
  PetResidentAccessory,
  PetResidentCatalogEntry,
  PetResidentEarTrait,
  PetResidentSpecies,
  ResidentGender,
  ResidentLocationStatus,
  ResidentRole,
  RomanceStageId,
  WeekdayIndex,
  WorkGig,
} from '../types/game';
import { CITY_HOUSES } from '../world/cityData';
import { isCafeteriaEventOpen } from './careers';

export const TARGET_CITY_RESIDENTS_COUNT = 10;
export const RESIDENT_PARK_WINDOW_MS = 30 * 60 * 1000; // 30 minutos reais fixos (anti-exploit)
export const RESIDENT_PARK_SPAWN_CHANCE = 0.1; // 10% de chance por janela de 30 minutos
export const ICE_CREAM_CART_OPEN_HOUR = 9; // 09:00
export const ICE_CREAM_CART_CLOSE_HOUR = 18; // 18:00 (atende 09:00..17:59)

export const WEEKDAY_NAMES_PT: Record<WeekdayIndex, string> = {
  0: 'Domingo',
  1: 'Segunda-feira',
  2: 'Terça-feira',
  3: 'Quarta-feira',
  4: 'Quinta-feira',
  5: 'Sexta-feira',
  6: 'Sábado',
};

export const WEEKDAY_SHORT_PT: Record<WeekdayIndex, string> = {
  0: 'Dom',
  1: 'Seg',
  2: 'Ter',
  3: 'Qua',
  4: 'Qui',
  5: 'Sex',
  6: 'Sáb',
};

export const ICE_CREAM_CART_META = {
  id: 'ice_cream_cart',
  title: 'Carrinho de Sorvetes do Parque',
  openHoursLabel: '09:00 às 18:00 (exceto folga do sorveteiro)',
  requiredFriendshipForWork: 50,
  futureGigReady: {
    gigId: 'park_ice_cream_helper',
    title: 'Ajudante de Sorveteria do Parque',
    availableInFuturePhase: false,
  },
} as const;

export const ICE_CREAM_GIG_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutos reais
export const ICE_CREAM_GIG_COOLDOWN_STORAGE_KEY = 'cantinho_ice_cream_gig_cooldown_v1';

export const ICE_CREAM_WORK_GIGS: WorkGig[] = [
  {
    id: 'ice_cream_2h',
    title: 'Sorveteria: Ajudante de Balcão (2h)',
    shiftHours: 2,
    durationSec: 2 * 3600,
    rewardCoins: 75,
    xpReward: 45,
    energyCost: 15,
    mentalCost: 7,
    healthDelta: 4,
    traitBoost: 'carinhoso',
  },
  {
    id: 'ice_cream_4h',
    title: 'Sorveteria: Meio Período (4h)',
    shiftHours: 4,
    durationSec: 4 * 3600,
    rewardCoins: 160,
    xpReward: 95,
    energyCost: 22,
    mentalCost: 11,
    healthDelta: 2,
    traitBoost: 'carinhoso',
  },
  {
    id: 'ice_cream_6h',
    title: 'Sorveteria: Turno Completo (6h)',
    shiftHours: 6,
    durationSec: 6 * 3600,
    rewardCoins: 245,
    xpReward: 145,
    energyCost: 29,
    mentalCost: 16,
    healthDelta: 0,
    traitBoost: 'trabalhador',
  },
];

export function readIceCreamGigCooldown(nowMs: number = Date.now()): {
  lastPlayedAt: number;
  nextAvailableAt: number;
  remainingMs: number;
} {
  let lastPlayedAt = 0;
  try {
    const raw = localStorage.getItem(ICE_CREAM_GIG_COOLDOWN_STORAGE_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) {
        lastPlayedAt = Math.min(nowMs, parsed);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  const nextAvailableAt = lastPlayedAt > 0 ? lastPlayedAt + ICE_CREAM_GIG_COOLDOWN_MS : 0;
  const remainingMs = nextAvailableAt > nowMs ? nextAvailableAt - nowMs : 0;
  return { lastPlayedAt, nextAvailableAt, remainingMs };
}

export function recordIceCreamGigPlayed(nowMs: number = Date.now()): {
  lastPlayedAt: number;
  nextAvailableAt: number;
  remainingMs: number;
} {
  try {
    localStorage.setItem(ICE_CREAM_GIG_COOLDOWN_STORAGE_KEY, String(nowMs));
  } catch {
    // Ignore storage write errors
  }
  return {
    lastPlayedAt: nowMs,
    nextAvailableAt: nowMs + ICE_CREAM_GIG_COOLDOWN_MS,
    remainingMs: ICE_CREAM_GIG_COOLDOWN_MS,
  };
}

export function resetIceCreamGigCooldown(): void {
  try {
    localStorage.removeItem(ICE_CREAM_GIG_COOLDOWN_STORAGE_KEY);
  } catch {
    // Ignore storage delete errors
  }
}

export function formatIceCreamGigCooldown(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m > 0) {
    return `${m}m ${s.toString().padStart(2, '0')}s`;
  }
  return `${s}s`;
}

export function canWorkWithIceCreamVendor(resident: CityResident): {
  unlocked: boolean;
  friendship: number;
  requiredFriendship: number;
  reason?: string;
} {
  const requiredFriendship = ICE_CREAM_CART_META.requiredFriendshipForWork;
  const friendship = resident.relationship.friendship;
  if (resident.role !== 'sorveteiro') {
    return {
      unlocked: false,
      friendship,
      requiredFriendship,
      reason: 'Apenas o(a) Sorveteiro(a) oferece trabalho na sorveteria.',
    };
  }
  if (!resident.hasMet) {
    return {
      unlocked: false,
      friendship,
      requiredFriendship,
      reason: 'Você ainda não conheceu este pet.',
    };
  }
  if (friendship < requiredFriendship) {
    return {
      unlocked: false,
      friendship,
      requiredFriendship,
      reason: `Alcance o nível Amigo (Amizade ≥ ${requiredFriendship}) com ${resident.name} para liberar bicos e turnos na sorveteria.`,
    };
  }
  return {
    unlocked: true,
    friendship,
    requiredFriendship,
  };
}

export const ICE_CREAM_MENU: IceCreamMenuItem[] = [
  {
    id: 'popsicle_fruit',
    name: 'Picolé de Frutas',
    emoji: '🍧',
    price: 9,
    hungerGain: 12,
    mentalGain: 14,
    happinessGain: 10,
    inspirationGain: 4,
    affinityGain: 1.5,
    description: 'Refrescante e levinho para passeios ensolarados no parque.',
  },
  {
    id: 'cone_vanilla',
    name: 'Casquinha Cremosa',
    emoji: '🍦',
    price: 14,
    hungerGain: 18,
    mentalGain: 18,
    happinessGain: 14,
    inspirationGain: 6,
    affinityGain: 2,
    description: 'Casquinha crocante com sorvete artesanal de baunilha e morango.',
  },
  {
    id: 'double_scoop',
    name: 'Sorvete Duplo',
    emoji: '🍨',
    price: 20,
    hungerGain: 24,
    mentalGain: 24,
    happinessGain: 18,
    inspirationGain: 8,
    affinityGain: 2.5,
    description: 'Duas bolas generosas com cobertura de chocolate e castanhas.',
  },
  {
    id: 'park_sundae',
    name: 'Sundae Especial do Parque',
    emoji: '🧁',
    price: 28,
    hungerGain: 30,
    mentalGain: 30,
    happinessGain: 25,
    inspirationGain: 12,
    affinityGain: 3.5,
    description: 'Taça caprichada do sorveteiro com frutas frescas e calda especial.',
  },
];

export const ICE_CREAM_CATALOG: Record<IceCreamMenuItemId, IceCreamMenuItem> =
  ICE_CREAM_MENU.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<IceCreamMenuItemId, IceCreamMenuItem>
  );

// ============================================================================
// CATÁLOGO DE 50 VARIAÇÕES DE ANIMAIS & SERES PETS (ZERO HUMANOS)
// ============================================================================

export const PET_SPECIES_LABELS: Record<PetResidentSpecies, string> = {
  dog_floppy: 'Cãozinho Orelha Caída',
  dog_perky: 'Cãozinho Orelha em Pé',
  cat: 'Gatinho',
  rabbit: 'Coelhinho',
  fox: 'Raposinha',
  bear: 'Ursinho',
  panda: 'Pandinha',
  hamster: 'Hamster',
  raccoon: 'Guaxinim',
  capybara: 'Capivara',
  owl: 'Corujinha',
  duck_bird: 'Passarinho',
  turtle: 'Tartaruguita',
  axolotl: 'Axolote',
  mini_dragon: 'Mini Dragão',
  magic_creature: 'Ser Mágico',
};

const VALID_PET_SPECIES = new Set<PetResidentSpecies>(
  Object.keys(PET_SPECIES_LABELS) as PetResidentSpecies[]
);
const VALID_EAR_TRAITS = new Set<PetResidentEarTrait>([
  'default',
  'spotted',
  'striped',
  'tufted',
  'starry',
  'fluffy',
]);
const VALID_ACCESSORIES = new Set<PetResidentAccessory>([
  'none',
  'apron',
  'glasses',
  'bow',
  'cap',
  'scarf',
  'ribbon',
]);

export const PET_RESIDENT_CATALOG: PetResidentCatalogEntry[] = [
  // 1..5 Cães Orelha Caída
  { id: 'pet_01', name: 'Biscoito', gender: 'masculino', species: 'dog_floppy', speciesLabel: 'Cãozinho Caramelo', primaryColor: '#D99B52', secondaryColor: '#FDE6C4', accentColor: '#92400E', eyeColor: '#1E140E', earTrait: 'default', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_02', name: 'Paçoca', gender: 'masculino', species: 'dog_floppy', speciesLabel: 'Beagle Pintado', primaryColor: '#F5EFE6', secondaryColor: '#B45309', accentColor: '#78350F', eyeColor: '#291D16', earTrait: 'spotted', accessory: 'cap', apronColor: '#E0F2FE' },
  { id: 'pet_03', name: 'Cacau', gender: 'feminino', species: 'dog_floppy', speciesLabel: 'Poodle Chocolate', primaryColor: '#8D5524', secondaryColor: '#EAD2B5', accentColor: '#F472B6', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_04', name: 'Toby', gender: 'masculino', species: 'dog_floppy', speciesLabel: 'Spaniel Dourado', primaryColor: '#EAB308', secondaryColor: '#FEF9C3', accentColor: '#CA8A04', eyeColor: '#241911', earTrait: 'fluffy', accessory: 'glasses', apronColor: '#FEF3C7' },

  // 5..8 Cães Orelha em Pé
  { id: 'pet_05', name: 'Zeca', gender: 'masculino', species: 'dog_perky', speciesLabel: 'Shiba Alegre', primaryColor: '#EA8C3A', secondaryColor: '#FFF7ED', accentColor: '#DC2626', eyeColor: '#1E140E', earTrait: 'default', accessory: 'scarf', apronColor: '#E0F2FE' },
  { id: 'pet_06', name: 'Apollo', gender: 'masculino', species: 'dog_perky', speciesLabel: 'Husky Polar', primaryColor: '#94A3B8', secondaryColor: '#F8FAFC', accentColor: '#38BDF8', eyeColor: '#0284C7', earTrait: 'striped', accessory: 'none', apronColor: '#FEF3C7' },
  { id: 'pet_07', name: 'Amora', gender: 'feminino', species: 'dog_perky', speciesLabel: 'Corgi Fofa', primaryColor: '#F59E0B', secondaryColor: '#FFFBEB', accentColor: '#EC4899', eyeColor: '#1E140E', earTrait: 'default', accessory: 'ribbon', apronColor: '#FCE7F3' },
  { id: 'pet_08', name: 'Rexy', gender: 'masculino', species: 'dog_perky', speciesLabel: 'Pastor Dourado', primaryColor: '#C28246', secondaryColor: '#F5DEC0', accentColor: '#475569', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'cap', apronColor: '#E0F2FE' },

  // 9..13 Gatos
  { id: 'pet_09', name: 'Mingau', gender: 'masculino', species: 'cat', speciesLabel: 'Gatinho Listrado', primaryColor: '#CBD5E1', secondaryColor: '#F8FAFC', accentColor: '#64748B', eyeColor: '#047857', earTrait: 'striped', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_10', name: 'Laranja', gender: 'masculino', species: 'cat', speciesLabel: 'Gatinho Tigrado', primaryColor: '#FB923C', secondaryColor: '#FFEDD5', accentColor: '#C2410C', eyeColor: '#1E140E', earTrait: 'striped', accessory: 'scarf', apronColor: '#E0F2FE' },
  { id: 'pet_11', name: 'Mia', gender: 'feminino', species: 'cat', speciesLabel: 'Gatinha Siamês', primaryColor: '#F5E6D3', secondaryColor: '#785A46', accentColor: '#F472B6', eyeColor: '#0369A1', earTrait: 'default', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_12', name: 'Fumaça', gender: 'masculino', species: 'cat', speciesLabel: 'Gatinho Cinza', primaryColor: '#64748B', secondaryColor: '#E2E8F0', accentColor: '#FBBF24', eyeColor: '#D97706', earTrait: 'tufted', accessory: 'apron', apronColor: '#FEF3C7' },
  { id: 'pet_13', name: 'Mel', gender: 'feminino', species: 'cat', speciesLabel: 'Gatinha Tricolor', primaryColor: '#FEF3C7', secondaryColor: '#F59E0B', accentColor: '#334155', eyeColor: '#15803D', earTrait: 'spotted', accessory: 'ribbon', apronColor: '#FCE7F3' },

  // 14..17 Coelhos
  { id: 'pet_14', name: 'Algodão', gender: 'masculino', species: 'rabbit', speciesLabel: 'Coelhinho Branco', primaryColor: '#F8FAFC', secondaryColor: '#FDE8EF', accentColor: '#F472B6', eyeColor: '#BE185D', earTrait: 'fluffy', accessory: 'scarf', apronColor: '#E0F2FE' },
  { id: 'pet_15', name: 'Cenourinha', gender: 'feminino', species: 'rabbit', speciesLabel: 'Coelhinha Canela', primaryColor: '#D49A6A', secondaryColor: '#FFF5EB', accentColor: '#FB923C', eyeColor: '#1E140E', earTrait: 'default', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_16', name: 'Pompão', gender: 'masculino', species: 'rabbit', speciesLabel: 'Coelhinho Cinza', primaryColor: '#9CA3AF', secondaryColor: '#F3F4F6', accentColor: '#60A5FA', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_17', name: 'Jujuba', gender: 'feminino', species: 'rabbit', speciesLabel: 'Coelhinha Lavanda', primaryColor: '#DDD6FE', secondaryColor: '#F5F3FF', accentColor: '#A855F7', eyeColor: '#4C1D95', earTrait: 'fluffy', accessory: 'ribbon', apronColor: '#FCE7F3' },

  // 18..20 Raposas
  { id: 'pet_18', name: 'Foxy', gender: 'masculino', species: 'fox', speciesLabel: 'Raposinha Ruiva', primaryColor: '#EA580C', secondaryColor: '#FFF7ED', accentColor: '#292524', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_19', name: 'Rubi', gender: 'feminino', species: 'fox', speciesLabel: 'Raposinha Ártica', primaryColor: '#E2E8F0', secondaryColor: '#FFFFFF', accentColor: '#FB7185', eyeColor: '#0F172A', earTrait: 'fluffy', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_20', name: 'Canela', gender: 'masculino', species: 'fox', speciesLabel: 'Raposinha Dourada', primaryColor: '#D97706', secondaryColor: '#FEF3C7', accentColor: '#451A03', eyeColor: '#1E140E', earTrait: 'default', accessory: 'cap', apronColor: '#E0F2FE' },

  // 21..23 Ursos
  { id: 'pet_21', name: 'Barnabé', gender: 'masculino', species: 'bear', speciesLabel: 'Ursinho Pardo', primaryColor: '#9A6338', secondaryColor: '#E6C29F', accentColor: '#B45309', eyeColor: '#1E140E', earTrait: 'default', accessory: 'apron', apronColor: '#FEF3C7' },
  { id: 'pet_22', name: 'Pudim', gender: 'masculino', species: 'bear', speciesLabel: 'Ursinho Mel', primaryColor: '#E5A95C', secondaryColor: '#FEF3C7', accentColor: '#059669', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'scarf', apronColor: '#E0F2FE' },
  { id: 'pet_23', name: 'Nina', gender: 'feminino', species: 'bear', speciesLabel: 'Ursinha Polar', primaryColor: '#F1F5F9', secondaryColor: '#FFFFFF', accentColor: '#F43F5E', eyeColor: '#1E293B', earTrait: 'default', accessory: 'ribbon', apronColor: '#FCE7F3' },

  // 24..26 Pandas
  { id: 'pet_24', name: 'Bambu', gender: 'masculino', species: 'panda', speciesLabel: 'Pandinha Clássico', primaryColor: '#F8FAFC', secondaryColor: '#1E293B', accentColor: '#22C55E', eyeColor: '#0F172A', earTrait: 'spotted', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_25', name: 'Mochi', gender: 'feminino', species: 'panda', speciesLabel: 'Pandinha Doce', primaryColor: '#FFFDF9', secondaryColor: '#334155', accentColor: '#EC4899', eyeColor: '#1E140E', earTrait: 'spotted', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_26', name: 'Kiko', gender: 'masculino', species: 'panda', speciesLabel: 'Panda Vermelho', primaryColor: '#C2410C', secondaryColor: '#7C2D12', accentColor: '#FED7AA', eyeColor: '#1E140E', earTrait: 'striped', accessory: 'glasses', apronColor: '#E0F2FE' },

  // 27..29 Hamsters
  { id: 'pet_27', name: 'Amendoim', gender: 'masculino', species: 'hamster', speciesLabel: 'Hamster Dourado', primaryColor: '#FBBF24', secondaryColor: '#FFFBEB', accentColor: '#EA580C', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'cap', apronColor: '#FEF3C7' },
  { id: 'pet_28', name: 'Pipoca', gender: 'feminino', species: 'hamster', speciesLabel: 'Hamster Creme', primaryColor: '#FDE68A', secondaryColor: '#FFFFFF', accentColor: '#F472B6', eyeColor: '#1E140E', earTrait: 'spotted', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_29', name: 'Bolinha', gender: 'masculino', species: 'hamster', speciesLabel: 'Hamster Cinza', primaryColor: '#94A3B8', secondaryColor: '#F1F5F9', accentColor: '#2563EB', eyeColor: '#0F172A', earTrait: 'default', accessory: 'glasses', apronColor: '#E0F2FE' },

  // 30..32 Guaxinins
  { id: 'pet_30', name: 'Bandido', gender: 'masculino', species: 'raccoon', speciesLabel: 'Guaxinim Travesso', primaryColor: '#94A3B8', secondaryColor: '#E2E8F0', accentColor: '#1E293B', eyeColor: '#0F172A', earTrait: 'striped', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_31', name: 'Risca', gender: 'feminino', species: 'raccoon', speciesLabel: 'Guaxinim Prata', primaryColor: '#CBD5E1', secondaryColor: '#F8FAFC', accentColor: '#334155', eyeColor: '#1E140E', earTrait: 'striped', accessory: 'ribbon', apronColor: '#FCE7F3' },
  { id: 'pet_32', name: 'Teco', gender: 'masculino', species: 'raccoon', speciesLabel: 'Guaxinim Marrom', primaryColor: '#A88B73', secondaryColor: '#F5EBE0', accentColor: '#3E2723', eyeColor: '#1E140E', earTrait: 'striped', accessory: 'cap', apronColor: '#E0F2FE' },

  // 33..35 Capivaras
  { id: 'pet_33', name: 'Capi', gender: 'masculino', species: 'capybara', speciesLabel: 'Capivara Zen', primaryColor: '#A67B5B', secondaryColor: '#D9B99B', accentColor: '#654321', eyeColor: '#1E140E', earTrait: 'default', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_34', name: 'Tangerina', gender: 'feminino', species: 'capybara', speciesLabel: 'Capivara Laranja', primaryColor: '#B8835B', secondaryColor: '#F0D5B8', accentColor: '#F97316', eyeColor: '#1E140E', earTrait: 'default', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_35', name: 'Bento', gender: 'masculino', species: 'capybara', speciesLabel: 'Capivara Cacau', primaryColor: '#8B5E3C', secondaryColor: '#D2B48C', accentColor: '#10B981', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'scarf', apronColor: '#E0F2FE' },

  // 36..38 Corujinhas
  { id: 'pet_36', name: 'Sabino', gender: 'masculino', species: 'owl', speciesLabel: 'Corujinha Sábia', primaryColor: '#8D6E63', secondaryColor: '#EFEBE9', accentColor: '#F59E0B', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_37', name: 'Aurora', gender: 'feminino', species: 'owl', speciesLabel: 'Corujinha das Neves', primaryColor: '#E2E8F0', secondaryColor: '#FFFFFF', accentColor: '#F472B6', eyeColor: '#0369A1', earTrait: 'tufted', accessory: 'ribbon', apronColor: '#FCE7F3' },
  { id: 'pet_38', name: 'Noctis', gender: 'masculino', species: 'owl', speciesLabel: 'Corujinha Noturna', primaryColor: '#6366F1', secondaryColor: '#E0E7FF', accentColor: '#FBBF24', eyeColor: '#1E1B4B', earTrait: 'starry', accessory: 'none', apronColor: '#E0F2FE' },

  // 39..41 Passarinhos / Patinhos
  { id: 'pet_39', name: 'Piu', gender: 'masculino', species: 'duck_bird', speciesLabel: 'Patinho Sol', primaryColor: '#FACC15', secondaryColor: '#FEF9C3', accentColor: '#F97316', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'cap', apronColor: '#FEF3C7' },
  { id: 'pet_40', name: 'Celeste', gender: 'feminino', species: 'duck_bird', speciesLabel: 'Passarinha Azul', primaryColor: '#60A5FA', secondaryColor: '#EFF6FF', accentColor: '#F59E0B', eyeColor: '#0F172A', earTrait: 'tufted', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_41', name: 'Kiwi', gender: 'masculino', species: 'duck_bird', speciesLabel: 'Periquito Verde', primaryColor: '#4ADE80', secondaryColor: '#DCFCE7', accentColor: '#FBBF24', eyeColor: '#1E140E', earTrait: 'default', accessory: 'scarf', apronColor: '#E0F2FE' },

  // 42..44 Tartaruguitas
  { id: 'pet_42', name: 'Casquinho', gender: 'masculino', species: 'turtle', speciesLabel: 'Tartaruguita Verde', primaryColor: '#4ADE80', secondaryColor: '#86EFAC', accentColor: '#15803D', eyeColor: '#1E140E', earTrait: 'spotted', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_43', name: 'Coral', gender: 'feminino', species: 'turtle', speciesLabel: 'Tartaruguita Marinha', primaryColor: '#2DD4BF', secondaryColor: '#CCFBF1', accentColor: '#0F766E', eyeColor: '#0F172A', earTrait: 'starry', accessory: 'ribbon', apronColor: '#FCE7F3' },
  { id: 'pet_44', name: 'musgo', gender: 'masculino', species: 'turtle', speciesLabel: 'Tartaruguita Oliva', primaryColor: '#84CC16', secondaryColor: '#ECFCCB', accentColor: '#4D7C0F', eyeColor: '#1E140E', earTrait: 'default', accessory: 'apron', apronColor: '#E0F2FE' },

  // 45..46 Axolotes
  { id: 'pet_45', name: 'Lótus', gender: 'feminino', species: 'axolotl', speciesLabel: 'Axolote Rosa', primaryColor: '#F9A8D4', secondaryColor: '#FCE7F3', accentColor: '#DB2777', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_46', name: 'Gota', gender: 'masculino', species: 'axolotl', speciesLabel: 'Axolote Celeste', primaryColor: '#7DD3FC', secondaryColor: '#E0F2FE', accentColor: '#0284C7', eyeColor: '#0F172A', earTrait: 'fluffy', accessory: 'scarf', apronColor: '#FEF3C7' },

  // 47..48 Mini Dragões
  { id: 'pet_47', name: 'Faísca', gender: 'masculino', species: 'mini_dragon', speciesLabel: 'Mini Dragão Rubro', primaryColor: '#F87171', secondaryColor: '#FEE2E2', accentColor: '#F59E0B', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_48', name: 'Esmeralda', gender: 'feminino', species: 'mini_dragon', speciesLabel: 'Mini Dragão Jade', primaryColor: '#34D399', secondaryColor: '#D1FAE5', accentColor: '#FBBF24', eyeColor: '#064E3B', earTrait: 'starry', accessory: 'ribbon', apronColor: '#FCE7F3' },

  // 49..50 Seres Pets Mágicos
  { id: 'pet_49', name: 'Cometa', gender: 'masculino', species: 'magic_creature', speciesLabel: 'Criaturinha Estelar', primaryColor: '#A78BFA', secondaryColor: '#EDE9FE', accentColor: '#FDE047', eyeColor: '#1E1B4B', earTrait: 'starry', accessory: 'none', apronColor: '#E0F2FE' },
  { id: 'pet_50', name: 'Estrela', gender: 'feminino', species: 'magic_creature', speciesLabel: 'Fadinha Floral', primaryColor: '#F472B6', secondaryColor: '#FDF2F8', accentColor: '#FDE047', eyeColor: '#4C1D95', earTrait: 'starry', accessory: 'bow', apronColor: '#FCE7F3' },
];

// Normalize pet_44 name capitalization cleanly
PET_RESIDENT_CATALOG[43].name = 'Musgo';

const CATALOG_BY_ID = new Map<string, PetResidentCatalogEntry>(
  PET_RESIDENT_CATALOG.map((entry) => [entry.id, entry])
);

const OTHER_OCCUPATION_POOL = [
  'Atendente da Vila',
  'Jardineiro do Bairro',
  'Artista Independente',
  'Entregador Local',
  'Bibliotecário Comunitário',
  'Técnico de Manutenção',
];

const FUTURE_HOUSE_IDS = CITY_HOUSES.filter((h) => h.ownerType === 'npc').map(
  (h) => h.id
);

export const HOUSEHOLD_BOND_META: Record<
  HouseholdBondType,
  {
    id: HouseholdBondType;
    emoji: string;
    labelMale: string;
    labelFemale: string;
    labelMixed: string;
    description: string;
    cohabitationNote: string;
  }
> = {
  irmaos: {
    id: 'irmaos',
    emoji: '👯',
    labelMale: 'Irmãos',
    labelFemale: 'Irmãs',
    labelMixed: 'Irmãos',
    description: 'Cresceram juntos e dividem a mesma casa no bairro.',
    cohabitationNote:
      'Vínculo familiar entre colegas de casa (considerado ao convidar para morar junto na Fase 3).',
  },
  casal: {
    id: 'casal',
    emoji: '💑',
    labelMale: 'Casal',
    labelFemale: 'Casal',
    labelMixed: 'Casal',
    description: 'Dividem a casa como parceiros românticos da vizinhança.',
    cohabitationNote:
      'Já formam um casal nesta residência (influenciará mudanças e convites na Fase 3).',
  },
  melhores_amigos: {
    id: 'melhores_amigos',
    emoji: '🌟',
    labelMale: 'Melhores Amigos',
    labelFemale: 'Melhores Amigas',
    labelMixed: 'Melhores Amigos',
    description: 'Companheiros inseparáveis que escolheram dividir o mesmo teto.',
    cohabitationNote:
      'Dividem a casa por grande amizade (preparado para a dinâmica de residência da Fase 3).',
  },
};

export const HOUSEHOLD_BOND_TYPES: readonly HouseholdBondType[] = [
  'irmaos',
  'casal',
  'melhores_amigos',
];

export function getHouseholdBondLabel(
  bondType: HouseholdBondType,
  members: Array<Pick<CityResident, 'gender'>>
): string {
  const meta = HOUSEHOLD_BOND_META[bondType];
  if (members.length > 0 && members.every((m) => m.gender === 'feminino')) {
    return meta.labelFemale;
  }
  if (members.length > 0 && members.every((m) => m.gender === 'masculino')) {
    return meta.labelMale;
  }
  return meta.labelMixed;
}

export const CITY_WORKPLACE_VENUE_LABELS: Record<
  CityWorkplaceVenueId,
  { label: string; emoji: string }
> = {
  parque: { label: 'Parque Municipal', emoji: '🌳' },
  cafeteria: { label: 'Cafeteria da Esquina', emoji: '☕' },
  mercado: { label: 'Mercadinho do Bairro', emoji: '🛒' },
  loja_instrumentos: { label: 'Loja de Instrumentos', emoji: '🎸' },
  prefeitura: { label: 'Prefeitura Municipal', emoji: '🏛️' },
  laboratorio: { label: 'Laboratório & Área Tech', emoji: '🔬' },
};

interface WorkplaceTemplate {
  role: ResidentRole;
  venueId: CityWorkplaceVenueId;
  venueLabel: string;
  occupationLabel: string;
  workWeekdays: WeekdayIndex[];
  allowedDaysOff: WeekdayIndex[];
  startHour: number;
  endHour: number;
  scheduleSummary: string;
  cafeteriaSlotIndex?: 1 | 2 | 3;
  canOfferPartTimeGig: boolean;
  gigId?: string;
}

const VENDOR_WORKPLACE_TEMPLATE: WorkplaceTemplate = {
  role: 'sorveteiro',
  venueId: 'parque',
  venueLabel: 'Parque Municipal',
  occupationLabel: 'Sorveteiro do Parque',
  workWeekdays: [0, 1, 2, 3, 4, 5, 6],
  allowedDaysOff: [0, 1, 2, 3, 4, 5, 6],
  startHour: ICE_CREAM_CART_OPEN_HOUR,
  endHour: ICE_CREAM_CART_CLOSE_HOUR,
  scheduleSummary: '09h–18h (exceto folga)',
  canOfferPartTimeGig: true,
  gigId: ICE_CREAM_CART_META.futureGigReady.gigId,
};

const NON_VENDOR_WORKPLACE_TEMPLATES: readonly WorkplaceTemplate[] = [
  // 3 vagas intercaladas na Cafeteria (abertura 18h + turnos tarde/noite)
  {
    role: 'morador',
    venueId: 'cafeteria',
    venueLabel: 'Cafeteria da Esquina',
    occupationLabel: 'Barista da Cafeteria (Turno A)',
    workWeekdays: [1, 3, 5, 6],
    allowedDaysOff: [0, 2, 4],
    startHour: 15,
    endHour: 21,
    scheduleSummary: 'Seg/Qua/Sex/Sáb · 15h–21h (+18h)',
    cafeteriaSlotIndex: 1,
    canOfferPartTimeGig: false,
  },
  {
    role: 'morador',
    venueId: 'cafeteria',
    venueLabel: 'Cafeteria da Esquina',
    occupationLabel: 'Barista da Cafeteria (Turno B)',
    workWeekdays: [0, 2, 4, 6],
    allowedDaysOff: [1, 3, 5],
    startHour: 15,
    endHour: 21,
    scheduleSummary: 'Dom/Ter/Qui/Sáb · 15h–21h (+18h)',
    cafeteriaSlotIndex: 2,
    canOfferPartTimeGig: false,
  },
  {
    role: 'morador',
    venueId: 'cafeteria',
    venueLabel: 'Cafeteria da Esquina',
    occupationLabel: 'Atendente da Cafeteria (Turno C)',
    workWeekdays: [0, 1, 4, 5],
    allowedDaysOff: [2, 3, 6],
    startHour: 16,
    endHour: 22,
    scheduleSummary: 'Dom/Seg/Qui/Sex · 16h–22h (+18h)',
    cafeteriaSlotIndex: 3,
    canOfferPartTimeGig: false,
  },
  // 2 vagas no Mercadinho do Bairro
  {
    role: 'morador',
    venueId: 'mercado',
    venueLabel: 'Mercadinho do Bairro',
    occupationLabel: 'Repositor(a) do Mercadinho',
    workWeekdays: [0, 1, 2, 3, 4, 5, 6],
    allowedDaysOff: [0, 1, 2, 3, 4, 5, 6],
    startHour: 7,
    endHour: 14,
    scheduleSummary: '07h–14h (exceto folga)',
    canOfferPartTimeGig: false,
  },
  {
    role: 'morador',
    venueId: 'mercado',
    venueLabel: 'Mercadinho do Bairro',
    occupationLabel: 'Caixa & Rotisseria do Mercado',
    workWeekdays: [0, 1, 2, 3, 4, 5, 6],
    allowedDaysOff: [0, 1, 2, 3, 4, 5, 6],
    startHour: 13,
    endHour: 20,
    scheduleSummary: '13h–20h (exceto folga)',
    canOfferPartTimeGig: false,
  },
  // 1 vaga na Loja de Instrumentos
  {
    role: 'morador',
    venueId: 'loja_instrumentos',
    venueLabel: 'Loja de Instrumentos',
    occupationLabel: 'Luthier & Consultor Musical',
    workWeekdays: [0, 1, 2, 3, 4, 5, 6],
    allowedDaysOff: [0, 1, 2, 3, 4, 5, 6],
    startHour: 10,
    endHour: 19,
    scheduleSummary: '10h–19h (exceto folga)',
    canOfferPartTimeGig: false,
  },
  // 1 vaga na Prefeitura Municipal
  {
    role: 'morador',
    venueId: 'prefeitura',
    venueLabel: 'Prefeitura Municipal',
    occupationLabel: 'Analista da Prefeitura',
    workWeekdays: [1, 2, 3, 4, 5],
    allowedDaysOff: [0, 6],
    startHour: 8,
    endHour: 17,
    scheduleSummary: 'Seg–Sex · 08h–17h',
    canOfferPartTimeGig: false,
  },
  // 2 vagas no Laboratório & Área Tech
  {
    role: 'morador',
    venueId: 'laboratorio',
    venueLabel: 'Laboratório & Área Tech',
    occupationLabel: 'Pesquisador(a) Científico(a)',
    workWeekdays: [1, 2, 3, 4, 5, 6],
    allowedDaysOff: [0],
    startHour: 9,
    endHour: 18,
    scheduleSummary: 'Seg–Sáb · 09h–18h',
    canOfferPartTimeGig: false,
  },
  {
    role: 'morador',
    venueId: 'laboratorio',
    venueLabel: 'Laboratório & Área Tech',
    occupationLabel: 'Especialista em Área Tech',
    workWeekdays: [0, 1, 2, 3, 4, 5, 6],
    allowedDaysOff: [0, 1, 2, 3, 4, 5, 6],
    startHour: 11,
    endHour: 20,
    scheduleSummary: '11h–20h (exceto folga)',
    canOfferPartTimeGig: false,
  },
];

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickDistinct<T>(arr: readonly T[], count: number): T[] {
  const pool = [...arr];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, count);
}

function templateToWorkSchedule(tpl: WorkplaceTemplate): CityResidentWorkSchedule {
  return {
    venueId: tpl.venueId,
    venueLabel: tpl.venueLabel,
    occupationLabel: tpl.occupationLabel,
    workWeekdays: [...tpl.workWeekdays],
    startHour: tpl.startHour,
    endHour: tpl.endHour,
    scheduleSummary: tpl.scheduleSummary,
    ...(tpl.cafeteriaSlotIndex ? { cafeteriaSlotIndex: tpl.cafeteriaSlotIndex } : {}),
  };
}

function allocateNeighborhoodLots(
  targetCount: number = TARGET_CITY_RESIDENTS_COUNT
): string[] {
  const npcHouses = CITY_HOUSES.filter((h) => h.ownerType === 'npc');
  const cap3Houses = pickDistinct(
    npcHouses.filter((h) => h.maxCapacity === 3),
    npcHouses.length
  );
  const cap2Houses = pickDistinct(
    npcHouses.filter((h) => h.maxCapacity === 2),
    npcHouses.length
  );

  const slots: string[] = [];
  const usedCounts = new Map<string, number>();
  const addForHouse = (houseId: string, count: number) => {
    const prev = usedCounts.get(houseId) ?? 0;
    usedCounts.set(houseId, prev + count);
    for (let i = 0; i < count; i++) {
      slots.push(houseId);
    }
  };

  // Guarantee at least one 3-pet mansion and one 2-pet sobrado per save
  if (cap3Houses[0] && slots.length + 3 <= targetCount) {
    addForHouse(cap3Houses[0].id, 3);
  }
  if (cap2Houses[0] && slots.length + 2 <= targetCount) {
    addForHouse(cap2Houses[0].id, 2);
  }

  // Distribute remaining slots across remaining NPC houses respecting maxCapacity
  const remainingPool = pickDistinct(
    npcHouses.filter((h) => (usedCounts.get(h.id) ?? 0) === 0),
    npcHouses.length
  );
  for (const house of remainingPool) {
    const needed = targetCount - slots.length;
    if (needed <= 0) break;
    const maxHere = Math.min(house.maxCapacity, needed);
    const desired =
      maxHere === 1
        ? 1
        : Math.max(1, Math.min(maxHere, Math.floor(Math.random() * maxHere) + 1));
    addForHouse(house.id, desired);
  }

  // Safety top-up if random picks left fewer than targetCount
  if (slots.length < targetCount) {
    for (const house of remainingPool) {
      while ((usedCounts.get(house.id) ?? 0) < house.maxCapacity && slots.length < targetCount) {
        addForHouse(house.id, 1);
      }
      if (slots.length >= targetCount) break;
    }
  }

  return pickDistinct(slots, targetCount);
}

export function buildHouseholdsMap(
  residents: CityResident[]
): Record<string, CityHouseholdInfo> {
  const byHouse = new Map<string, CityResident[]>();
  for (const r of residents) {
    const houseId = r.futureHomeHouseId;
    if (!houseId) continue;
    const arr = byHouse.get(houseId) ?? [];
    arr.push(r);
    byHouse.set(houseId, arr);
  }

  const map: Record<string, CityHouseholdInfo> = {};
  for (const house of CITY_HOUSES) {
    if (house.ownerType !== 'npc') continue;
    const members = byHouse.get(house.id) ?? [];
    if (members.length === 0) continue;

    let bondType: HouseholdBondType | null = null;
    if (members.length >= 2) {
      const existingBond = members.find((m) => m.householdBond?.bondType)?.householdBond
        ?.bondType;
      bondType = existingBond ?? pickRandom(HOUSEHOLD_BOND_TYPES);
    }

    const bondLabel = bondType ? getHouseholdBondLabel(bondType, members) : null;
    const bondDescription = bondType ? HOUSEHOLD_BOND_META[bondType].description : null;
    map[house.id] = {
      houseId: house.id,
      houseNumber: house.number,
      houseLabel: house.label,
      sizeVariant: house.sizeVariant,
      maxCapacity: house.maxCapacity,
      residentIds: members.map((m) => m.id),
      bondType,
      bondLabel,
      bondDescription,
    };
  }
  return map;
}

function attachHouseholdBondsToResidents(
  residents: CityResident[],
  households: Record<string, CityHouseholdInfo>
): CityResident[] {
  return residents.map((res) => {
    const hh = households[res.futureHomeHouseId];
    if (!hh || hh.residentIds.length < 2 || !hh.bondType) {
      return {
        ...res,
        householdBond: null,
        cohabitation: {
          ...res.cohabitation,
          householdBondContext: null,
        },
      };
    }
    const housemateIds = hh.residentIds.filter((id) => id !== res.id);
    const members = hh.residentIds
      .map((id) => residents.find((r) => r.id === id))
      .filter((r): r is CityResident => Boolean(r));
    const bondLabel = getHouseholdBondLabel(hh.bondType, members);
    return {
      ...res,
      householdBond: {
        bondType: hh.bondType,
        bondLabel,
        housemateIds,
      },
      cohabitation: {
        ...res.cohabitation,
        householdBondContext: hh.bondType,
      },
    };
  });
}

export function buildCafeteriaAttendantsFromResidents(
  residents: CityResident[]
): [CafeteriaAttendantSlot, CafeteriaAttendantSlot, CafeteriaAttendantSlot] {
  const shiftTitles: Record<1 | 2 | 3, string> = {
    1: 'Turno A · Abertura 18h',
    2: 'Turno B · Barista Convidado',
    3: 'Turno C · Rodízio Noturno',
  };

  const makeSlot = (slotIndex: 1 | 2 | 3): CafeteriaAttendantSlot => {
    const match = residents.find(
      (r) => r.workSchedule?.cafeteriaSlotIndex === slotIndex
    );
    return {
      slotIndex,
      shiftLabel: match?.workSchedule?.scheduleSummary ?? shiftTitles[slotIndex],
      residentId: match ? match.id : null,
      residentName: match ? match.name : null,
      reservedForPhase2B: false,
    };
  };

  return [makeSlot(1), makeSlot(2), makeSlot(3)];
}

export function getResidentsForVenue(
  residents: CityResident[],
  venueId: CityWorkplaceVenueId
): CityResident[] {
  return residents.filter((r) => {
    if (venueId === 'parque') return r.role === 'sorveteiro';
    return r.workSchedule?.venueId === venueId;
  });
}

export function getHouseOccupancyMap(
  residents: CityResident[]
): Record<string, CityResident[]> {
  const map: Record<string, CityResident[]> = {};
  for (const r of residents) {
    const key = r.futureHomeHouseId;
    if (!key) continue;
    if (!map[key]) map[key] = [];
    map[key].push(r);
  }
  return map;
}

export function catalogEntryToAppearance(
  entry: PetResidentCatalogEntry,
  forceVendorApron = false
): CityResidentAppearance {
  return {
    catalogId: entry.id,
    species: entry.species,
    speciesLabel: entry.speciesLabel,
    primaryColor: entry.primaryColor,
    secondaryColor: entry.secondaryColor,
    accentColor: entry.accentColor,
    eyeColor: entry.eyeColor,
    earTrait: entry.earTrait,
    accessory: forceVendorApron && entry.accessory === 'none' ? 'apron' : entry.accessory,
    apronColor: entry.apronColor ?? '#FEF3C7',
  };
}

export interface PlayerResidentExclusion {
  name?: string;
  catalogId?: string;
  species?: PetResidentSpecies;
  primaryColor?: string;
  secondaryColor?: string;
}

function normalizeExclusionText(value?: string): string {
  return (value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function isExcludedByPlayerChoice(
  entry: PetResidentCatalogEntry,
  playerExclude?: PlayerResidentExclusion
): boolean {
  if (!playerExclude) return false;
  if (playerExclude.catalogId && entry.id === playerExclude.catalogId) {
    return true;
  }
  const excludedName = normalizeExclusionText(playerExclude.name);
  if (excludedName && normalizeExclusionText(entry.name) === excludedName) {
    return true;
  }
  if (
    playerExclude.species &&
    entry.species === playerExclude.species &&
    playerExclude.primaryColor &&
    playerExclude.secondaryColor &&
    entry.primaryColor.toLowerCase() === playerExclude.primaryColor.toLowerCase() &&
    entry.secondaryColor.toLowerCase() === playerExclude.secondaryColor.toLowerCase()
  ) {
    return true;
  }
  return false;
}

/**
 * Picks distinct random pet/animal variations from the 50-entry catalog
 * (reusable for 10-neighbor generation and legacy migration top-ups).
 */
export function pickCatalogEntriesForGenders(
  genders: ResidentGender[],
  excludeCatalogIds: Set<string> = new Set(),
  playerExclude?: PlayerResidentExclusion
): PetResidentCatalogEntry[] {
  const usedIds = new Set<string>(excludeCatalogIds);
  const chosen: PetResidentCatalogEntry[] = [];

  for (const gender of genders) {
    const candidates = PET_RESIDENT_CATALOG.filter(
      (e) =>
        e.gender === gender &&
        !usedIds.has(e.id) &&
        !isExcludedByPlayerChoice(e, playerExclude)
    );
    const fallbackPool =
      candidates.length > 0
        ? candidates
        : PET_RESIDENT_CATALOG.filter(
            (e) => !usedIds.has(e.id) && !isExcludedByPlayerChoice(e, playerExclude)
          );
    const safePool =
      fallbackPool.length > 0
        ? fallbackPool
        : PET_RESIDENT_CATALOG.filter((e) => !usedIds.has(e.id));
    const entry = pickRandom(
      safePool.length > 0 ? safePool : PET_RESIDENT_CATALOG
    );
    usedIds.add(entry.id);
    chosen.push(entry);
  }

  return chosen;
}

export function getWindowIdForTime(nowMs: number = Date.now()): number {
  return Math.floor(nowMs / RESIDENT_PARK_WINDOW_MS);
}

export function getWindowEndForId(windowId: number): number {
  return (windowId + 1) * RESIDENT_PARK_WINDOW_MS;
}

export function isResidentOnWorkSchedule(
  resident: Pick<CityResident, 'role' | 'dayOffWeekday' | 'workSchedule'>,
  nowDate: Date = new Date()
): boolean {
  const weekday = nowDate.getDay() as WeekdayIndex;
  const hour = nowDate.getHours();
  if (weekday === resident.dayOffWeekday) {
    return false;
  }
  if (resident.role === 'sorveteiro') {
    return hour >= ICE_CREAM_CART_OPEN_HOUR && hour < ICE_CREAM_CART_CLOSE_HOUR;
  }
  const sched = resident.workSchedule;
  if (!sched) {
    return hour >= 9 && hour < 18;
  }
  if (sched.venueId === 'cafeteria' && isCafeteriaEventOpen(nowDate.getTime())) {
    return true;
  }
  if (!sched.workWeekdays.includes(weekday)) {
    return false;
  }
  return hour >= sched.startHour && hour < sched.endHour;
}

function computeCoherentOffParkState(
  resident: Pick<CityResident, 'role' | 'dayOffWeekday' | 'workSchedule'>,
  nowDate: Date
): 'working' | 'at_home' {
  return isResidentOnWorkSchedule(resident, nowDate) ? 'working' : 'at_home';
}

function createInitialParkRoll(
  residentMeta: Pick<CityResident, 'role' | 'dayOffWeekday' | 'workSchedule'>,
  nowMs: number
): CityResidentParkRoll {
  const windowId = getWindowIdForTime(nowMs);
  const inPark = Math.random() < RESIDENT_PARK_SPAWN_CHANCE;
  return {
    windowId,
    windowEndsAt: getWindowEndForId(windowId),
    inPark,
    offParkState: computeCoherentOffParkState(residentMeta, new Date(nowMs)),
  };
}

function createDefaultSocialStats(): CityResidentSocialStats {
  return {
    workTalkCount: 0,
    funnyCount: 0,
    deepTalkCount: 0,
    romanticCount: 0,
    conflictCount: 0,
    ignoreCount: 0,
    outingCount: 0,
    dateCount: 0,
  };
}

function createDefaultCohabitationMeta(): CityResidentCohabitationMeta {
  return {
    requiredHouseLevel: 3,
    cohabiting: false,
    futureMoveInNote:
      'Morar junto desbloqueará na Fase 3 ao atingir Cônjuge (ou Namoro avançado) e Casa Nível 3+.',
    householdBondContext: null,
  };
}

export function generateCityResidentsState(
  nowMs: number = Date.now(),
  playerExclude?: PlayerResidentExclusion
): CityResidentsSaveState {
  const genders: ResidentGender[] = pickDistinct(
    [
      'masculino',
      'masculino',
      'masculino',
      'masculino',
      'masculino',
      'feminino',
      'feminino',
      'feminino',
      'feminino',
      'feminino',
    ],
    TARGET_CITY_RESIDENTS_COUNT
  );
  const pickedEntries = pickCatalogEntriesForGenders(genders, new Set(), playerExclude);
  const houseSlots = allocateNeighborhoodLots(TARGET_CITY_RESIDENTS_COUNT);

  const vendorIndex = Math.floor(Math.random() * TARGET_CITY_RESIDENTS_COUNT);
  const nonVendorTemplates = pickDistinct(
    NON_VENDOR_WORKPLACE_TEMPLATES,
    NON_VENDOR_WORKPLACE_TEMPLATES.length
  );

  let nonVendorCursor = 0;
  const rawList = pickedEntries.map((entry, idx): CityResident => {
    const isVendor = idx === vendorIndex;
    const tpl = isVendor
      ? VENDOR_WORKPLACE_TEMPLATE
      : nonVendorTemplates[nonVendorCursor++];
    const dayOffWeekday = pickRandom(tpl.allowedDaysOff);
    const workSchedule = templateToWorkSchedule(tpl);

    return {
      id: `resident-${idx + 1}-${nowMs.toString(36)}`,
      name: entry.name,
      gender: entry.gender,
      role: tpl.role,
      dayOffWeekday,
      appearance: catalogEntryToAppearance(entry, isVendor),
      hasMet: false,
      greetCount: 0,
      iceCreamsBought: 0,
      relationship: {
        friendship: 0,
        romance: 0,
        hostility: 0,
        trust: 0,
        sympathy: 0,
      },
      socialStats: createDefaultSocialStats(),
      cohabitation: createDefaultCohabitationMeta(),
      interactionHistory: [],
      parkRoll: createInitialParkRoll(
        { role: tpl.role, dayOffWeekday, workSchedule },
        nowMs
      ),
      futureHomeHouseId: houseSlots[idx] ?? FUTURE_HOUSE_IDS[idx % FUTURE_HOUSE_IDS.length],
      householdBond: null,
      workSchedule,
      futureJobMeta: {
        occupationLabel: tpl.occupationLabel,
        canOfferPartTimeGig: tpl.canOfferPartTimeGig,
        gigId: tpl.gigId,
      },
    };
  });

  const households = buildHouseholdsMap(rawList);
  const residents = attachHouseholdBondsToResidents(rawList, households);

  return {
    version: 2,
    generatedAt: nowMs,
    residents,
    households,
  };
}

function clampAxis(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(100, Math.round(val)));
}

function isValidPetAppearance(rawApp: unknown): rawApp is CityResidentAppearance {
  if (!rawApp || typeof rawApp !== 'object') return false;
  const app = rawApp as Partial<CityResidentAppearance>;
  // Legacy human appearances had skinTone / hairStyle and no valid species
  if (
    typeof (rawApp as { skinTone?: unknown }).skinTone === 'string' ||
    typeof (rawApp as { hairStyle?: unknown }).hairStyle === 'string'
  ) {
    return false;
  }
  return (
    typeof app.species === 'string' &&
    VALID_PET_SPECIES.has(app.species) &&
    typeof app.primaryColor === 'string' &&
    typeof app.secondaryColor === 'string' &&
    typeof app.accentColor === 'string' &&
    typeof app.eyeColor === 'string'
  );
}

function sanitizeWorkSchedule(
  raw: unknown
): CityResidentWorkSchedule | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const s = raw as Partial<CityResidentWorkSchedule>;
  const validVenues = new Set<CityWorkplaceVenueId>([
    'parque',
    'cafeteria',
    'mercado',
    'loja_instrumentos',
    'prefeitura',
    'laboratorio',
  ]);
  if (
    typeof s.venueId !== 'string' ||
    !validVenues.has(s.venueId as CityWorkplaceVenueId) ||
    typeof s.venueLabel !== 'string' ||
    typeof s.occupationLabel !== 'string' ||
    typeof s.startHour !== 'number' ||
    typeof s.endHour !== 'number' ||
    !Array.isArray(s.workWeekdays)
  ) {
    return undefined;
  }
  const slotIdx =
    s.cafeteriaSlotIndex === 1 ||
    s.cafeteriaSlotIndex === 2 ||
    s.cafeteriaSlotIndex === 3
      ? s.cafeteriaSlotIndex
      : undefined;
  return {
    venueId: s.venueId as CityWorkplaceVenueId,
    venueLabel: s.venueLabel,
    occupationLabel: s.occupationLabel,
    workWeekdays: s.workWeekdays.filter(
      (d): d is WeekdayIndex =>
        typeof d === 'number' && Number.isInteger(d) && d >= 0 && d <= 6
    ),
    startHour: Math.max(0, Math.min(23, Math.floor(s.startHour))),
    endHour: Math.max(1, Math.min(24, Math.floor(s.endHour))),
    scheduleSummary:
      typeof s.scheduleSummary === 'string' && s.scheduleSummary
        ? s.scheduleSummary
        : `${String(s.startHour).padStart(2, '0')}h–${String(s.endHour).padStart(2, '0')}h`,
    ...(slotIdx ? { cafeteriaSlotIndex: slotIdx } : {}),
  };
}

function sanitizeResident(
  raw: unknown,
  fallbackIndex: number,
  nowMs: number,
  usedCatalogIds: Set<string>
): { resident: CityResident; migratedFromLegacy: boolean } | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<CityResident>;
  if (typeof obj.name !== 'string' || !obj.name.trim()) return null;

  const gender: ResidentGender =
    obj.gender === 'feminino' ? 'feminino' : 'masculino';
  const role: ResidentRole =
    obj.role === 'sorveteiro' ? 'sorveteiro' : 'morador';
  const dayOffWeekday: WeekdayIndex =
    typeof obj.dayOffWeekday === 'number' &&
    Number.isInteger(obj.dayOffWeekday) &&
    obj.dayOffWeekday >= 0 &&
    obj.dayOffWeekday <= 6
      ? (obj.dayOffWeekday as WeekdayIndex)
      : ((fallbackIndex * 2 + 1) % 7 as WeekdayIndex);

  let migratedFromLegacy = false;
  let resolvedName = obj.name.trim();
  let appearance: CityResidentAppearance;

  if (isValidPetAppearance(obj.appearance)) {
    const rawApp = obj.appearance;
    const catEntry =
      typeof rawApp.catalogId === 'string'
        ? CATALOG_BY_ID.get(rawApp.catalogId)
        : undefined;
    const catalogId = catEntry ? catEntry.id : `pet_custom_${fallbackIndex + 1}`;
    if (catEntry) usedCatalogIds.add(catEntry.id);
    appearance = {
      catalogId,
      species: rawApp.species,
      speciesLabel:
        typeof rawApp.speciesLabel === 'string' && rawApp.speciesLabel
          ? rawApp.speciesLabel
          : PET_SPECIES_LABELS[rawApp.species],
      primaryColor: rawApp.primaryColor,
      secondaryColor: rawApp.secondaryColor,
      accentColor: rawApp.accentColor,
      eyeColor: rawApp.eyeColor,
      earTrait: VALID_EAR_TRAITS.has(rawApp.earTrait) ? rawApp.earTrait : 'default',
      accessory: VALID_ACCESSORIES.has(rawApp.accessory) ? rawApp.accessory : 'none',
      apronColor:
        typeof rawApp.apronColor === 'string'
          ? rawApp.apronColor
          : '#FEF3C7',
    };
  } else {
    // Automatic migration of legacy human resident into a 50-catalog animal/pet variation
    migratedFromLegacy = true;
    const [picked] = pickCatalogEntriesForGenders([gender], usedCatalogIds);
    usedCatalogIds.add(picked.id);
    appearance = catalogEntryToAppearance(picked, role === 'sorveteiro');
    resolvedName = picked.name;
  }

  const workSchedule = sanitizeWorkSchedule(obj.workSchedule);
  const currentWindowId = getWindowIdForTime(nowMs);
  const rawRoll = obj.parkRoll;
  const parkRoll: CityResidentParkRoll =
    rawRoll &&
    typeof rawRoll === 'object' &&
    typeof rawRoll.windowId === 'number' &&
    typeof rawRoll.windowEndsAt === 'number' &&
    typeof rawRoll.inPark === 'boolean'
      ? {
          windowId: rawRoll.windowId,
          windowEndsAt: rawRoll.windowEndsAt,
          inPark: rawRoll.inPark,
          offParkState: rawRoll.offParkState === 'working' ? 'working' : 'at_home',
        }
      : {
          windowId: currentWindowId,
          windowEndsAt: getWindowEndForId(currentWindowId),
          inPark: Math.random() < RESIDENT_PARK_SPAWN_CHANCE,
          offParkState: computeCoherentOffParkState(
            { role, dayOffWeekday, workSchedule },
            new Date(nowMs)
          ),
        };

  const history: CityResidentInteractionRecord[] = Array.isArray(obj.interactionHistory)
    ? obj.interactionHistory
        .filter(
          (rec): rec is CityResidentInteractionRecord =>
            Boolean(
              rec &&
                typeof rec === 'object' &&
                typeof rec.id === 'string' &&
                typeof rec.summary === 'string' &&
                typeof rec.timestamp === 'number'
            )
        )
        .slice(0, 30)
    : [];

  const rawStats = obj.socialStats as Partial<CityResidentSocialStats> | undefined;
  const socialStats: CityResidentSocialStats = {
    workTalkCount:
      typeof rawStats?.workTalkCount === 'number' && Number.isFinite(rawStats.workTalkCount)
        ? Math.max(0, Math.floor(rawStats.workTalkCount))
        : 0,
    funnyCount:
      typeof rawStats?.funnyCount === 'number' && Number.isFinite(rawStats.funnyCount)
        ? Math.max(0, Math.floor(rawStats.funnyCount))
        : 0,
    deepTalkCount:
      typeof rawStats?.deepTalkCount === 'number' && Number.isFinite(rawStats.deepTalkCount)
        ? Math.max(0, Math.floor(rawStats.deepTalkCount))
        : 0,
    romanticCount:
      typeof rawStats?.romanticCount === 'number' && Number.isFinite(rawStats.romanticCount)
        ? Math.max(0, Math.floor(rawStats.romanticCount))
        : 0,
    conflictCount:
      typeof rawStats?.conflictCount === 'number' && Number.isFinite(rawStats.conflictCount)
        ? Math.max(0, Math.floor(rawStats.conflictCount))
        : 0,
    ignoreCount:
      typeof rawStats?.ignoreCount === 'number' && Number.isFinite(rawStats.ignoreCount)
        ? Math.max(0, Math.floor(rawStats.ignoreCount))
        : 0,
    outingCount:
      typeof rawStats?.outingCount === 'number' && Number.isFinite(rawStats.outingCount)
        ? Math.max(0, Math.floor(rawStats.outingCount))
        : 0,
    dateCount:
      typeof rawStats?.dateCount === 'number' && Number.isFinite(rawStats.dateCount)
        ? Math.max(0, Math.floor(rawStats.dateCount))
        : 0,
    lastInteractionAt:
      typeof rawStats?.lastInteractionAt === 'number' && Number.isFinite(rawStats.lastInteractionAt)
        ? rawStats.lastInteractionAt
        : undefined,
  };

  const rawCohab = obj.cohabitation as Partial<CityResidentCohabitationMeta> | undefined;
  const cohabitation: CityResidentCohabitationMeta = {
    requiredHouseLevel: 3,
    cohabiting: Boolean(rawCohab?.cohabiting),
    futureMoveInNote:
      typeof rawCohab?.futureMoveInNote === 'string' && rawCohab.futureMoveInNote
        ? rawCohab.futureMoveInNote
        : createDefaultCohabitationMeta().futureMoveInNote,
    householdBondContext:
      rawCohab?.householdBondContext === 'irmaos' ||
      rawCohab?.householdBondContext === 'casal' ||
      rawCohab?.householdBondContext === 'melhores_amigos'
        ? rawCohab.householdBondContext
        : null,
  };

  const rawBond = obj.householdBond as Partial<CityResidentHouseholdBond> | null | undefined;
  const householdBond: CityResidentHouseholdBond | null =
    rawBond &&
    typeof rawBond === 'object' &&
    (rawBond.bondType === 'irmaos' ||
      rawBond.bondType === 'casal' ||
      rawBond.bondType === 'melhores_amigos') &&
    Array.isArray(rawBond.housemateIds)
      ? {
          bondType: rawBond.bondType,
          bondLabel:
            typeof rawBond.bondLabel === 'string' && rawBond.bondLabel
              ? rawBond.bondLabel
              : HOUSEHOLD_BOND_META[rawBond.bondType].labelMixed,
          housemateIds: rawBond.housemateIds.filter((id): id is string => typeof id === 'string'),
        }
      : null;

  return {
    migratedFromLegacy,
    resident: {
      id:
        typeof obj.id === 'string' && obj.id
          ? obj.id
          : `resident-${fallbackIndex + 1}-${nowMs.toString(36)}`,
      name: resolvedName,
      gender,
      role,
      dayOffWeekday,
      appearance,
      hasMet: Boolean(obj.hasMet),
      firstMetAt:
        typeof obj.firstMetAt === 'number' && Number.isFinite(obj.firstMetAt)
          ? obj.firstMetAt
          : undefined,
      lastGreetedAt:
        typeof obj.lastGreetedAt === 'number' && Number.isFinite(obj.lastGreetedAt)
          ? obj.lastGreetedAt
          : undefined,
      greetCount:
        typeof obj.greetCount === 'number' && Number.isFinite(obj.greetCount)
          ? Math.max(0, Math.floor(obj.greetCount))
          : 0,
      iceCreamsBought:
        typeof obj.iceCreamsBought === 'number' && Number.isFinite(obj.iceCreamsBought)
          ? Math.max(0, Math.floor(obj.iceCreamsBought))
          : 0,
      relationship: {
        friendship: clampAxis(obj.relationship?.friendship),
        romance: clampAxis(obj.relationship?.romance),
        hostility: clampAxis(obj.relationship?.hostility),
        trust: clampAxis(obj.relationship?.trust),
        sympathy: clampAxis(obj.relationship?.sympathy),
      },
      socialStats,
      cohabitation,
      interactionHistory: history,
      parkRoll,
      futureHomeHouseId:
        typeof obj.futureHomeHouseId === 'string' &&
        (FUTURE_HOUSE_IDS.includes(obj.futureHomeHouseId) ||
          (obj.futureHomeHouseId === 'house-1' && Boolean(cohabitation?.cohabiting)))
          ? obj.futureHomeHouseId
          : FUTURE_HOUSE_IDS[fallbackIndex % FUTURE_HOUSE_IDS.length],
      householdBond,
      workSchedule,
      futureJobMeta:
        obj.futureJobMeta && typeof obj.futureJobMeta === 'object'
          ? {
              occupationLabel:
                typeof obj.futureJobMeta.occupationLabel === 'string' &&
                obj.futureJobMeta.occupationLabel
                  ? obj.futureJobMeta.occupationLabel
                  : role === 'sorveteiro'
                    ? 'Sorveteiro do Parque'
                    : 'Morador do Bairro',
              canOfferPartTimeGig: Boolean(obj.futureJobMeta.canOfferPartTimeGig),
              gigId:
                typeof obj.futureJobMeta.gigId === 'string'
                  ? obj.futureJobMeta.gigId
                  : undefined,
            }
          : {
              occupationLabel:
                role === 'sorveteiro' ? 'Sorveteiro do Parque' : 'Morador do Bairro',
              canOfferPartTimeGig: role === 'sorveteiro',
              gigId: role === 'sorveteiro' ? ICE_CREAM_CART_META.futureGigReady.gigId : undefined,
            },
    },
  };
}

function repairWorkplaceSchedules(residents: CityResident[]): {
  repaired: CityResident[];
  changed: boolean;
} {
  let changed = false;
  let vendorFound = false;
  const nonVendorTpls = pickDistinct(
    NON_VENDOR_WORKPLACE_TEMPLATES,
    NON_VENDOR_WORKPLACE_TEMPLATES.length
  );
  // Filter out templates already validly assigned so we only fill missing roles
  const usedSlots = new Set<string>();
  const templateKey = (s: {
    venueId: CityWorkplaceVenueId;
    startHour: number;
    cafeteriaSlotIndex?: number;
  }) => `${s.venueId}:${s.cafeteriaSlotIndex ?? s.startHour}`;

  for (const r of residents) {
    if (r.role === 'sorveteiro') {
      if (!vendorFound) {
        vendorFound = true;
      }
      continue;
    }
    if (r.workSchedule && r.workSchedule.venueId !== 'parque') {
      usedSlots.add(templateKey(r.workSchedule));
    }
  }

  const remainingTpls = nonVendorTpls.filter(
    (tpl) => !usedSlots.has(templateKey(tpl))
  );
  let fallbackTplCursor = 0;

  const repaired = residents.map((res, idx) => {
    if (res.role === 'sorveteiro') {
      if (res.workSchedule?.venueId === 'parque') {
        return res;
      }
      changed = true;
      return {
        ...res,
        workSchedule: templateToWorkSchedule(VENDOR_WORKPLACE_TEMPLATE),
        futureJobMeta: {
          occupationLabel: VENDOR_WORKPLACE_TEMPLATE.occupationLabel,
          canOfferPartTimeGig: true,
          gigId: ICE_CREAM_CART_META.futureGigReady.gigId,
        },
      };
    }

    if (res.workSchedule && res.workSchedule.venueId !== 'parque') {
      return res;
    }

    changed = true;
    const tpl =
      remainingTpls[fallbackTplCursor++] ??
      nonVendorTpls[idx % nonVendorTpls.length];
    const dayOffWeekday = tpl.allowedDaysOff.includes(res.dayOffWeekday)
      ? res.dayOffWeekday
      : pickRandom(tpl.allowedDaysOff);
    return {
      ...res,
      dayOffWeekday,
      workSchedule: templateToWorkSchedule(tpl),
      futureJobMeta: {
        occupationLabel: tpl.occupationLabel,
        canOfferPartTimeGig: tpl.canOfferPartTimeGig,
        gigId: tpl.gigId,
      },
    };
  });

  return { repaired, changed };
}

function upgradeLegacyResidentsToPhase2B(
  existingThree: CityResident[],
  usedCatalogIds: Set<string>,
  nowMs: number
): CityResidentsSaveState {
  const needed = Math.max(0, TARGET_CITY_RESIDENTS_COUNT - existingThree.length);
  const existingFemales = existingThree.filter((r) => r.gender === 'feminino').length;
  const targetFemales = 5;
  const extraFemalesNeeded = Math.max(0, Math.min(needed, targetFemales - existingFemales));
  const extraGenders: ResidentGender[] = [];
  for (let i = 0; i < needed; i++) {
    extraGenders.push(i < extraFemalesNeeded ? 'feminino' : 'masculino');
  }

  const extraEntries = pickCatalogEntriesForGenders(
    pickDistinct(extraGenders, extraGenders.length),
    usedCatalogIds
  );
  const houseSlots = allocateNeighborhoodLots(TARGET_CITY_RESIDENTS_COUNT);
  const nonVendorTemplates = pickDistinct(
    NON_VENDOR_WORKPLACE_TEMPLATES,
    NON_VENDOR_WORKPLACE_TEMPLATES.length
  );

  // Preserve sorveteiro role on existing vendor; assign remaining templates across others
  let hasVendor = existingThree.some((r) => r.role === 'sorveteiro');
  let nonVendorCursor = 0;

  const updatedExisting = existingThree.map((res, idx) => {
    const isVendor = res.role === 'sorveteiro';
    const tpl = isVendor
      ? VENDOR_WORKPLACE_TEMPLATE
      : nonVendorTemplates[nonVendorCursor++];
    const dayOffWeekday = tpl.allowedDaysOff.includes(res.dayOffWeekday)
      ? res.dayOffWeekday
      : pickRandom(tpl.allowedDaysOff);
    const workSchedule = templateToWorkSchedule(tpl);
    return {
      ...res,
      futureHomeHouseId: houseSlots[idx] ?? res.futureHomeHouseId,
      workSchedule,
      futureJobMeta: {
        occupationLabel: tpl.occupationLabel,
        canOfferPartTimeGig: tpl.canOfferPartTimeGig,
        gigId: tpl.gigId,
      },
    };
  });

  const extraResidents = extraEntries.map((entry, offset): CityResident => {
    const idx = existingThree.length + offset;
    const isVendor = !hasVendor && offset === 0;
    if (isVendor) hasVendor = true;
    const tpl = isVendor
      ? VENDOR_WORKPLACE_TEMPLATE
      : nonVendorTemplates[nonVendorCursor++] ??
        NON_VENDOR_WORKPLACE_TEMPLATES[offset % NON_VENDOR_WORKPLACE_TEMPLATES.length];
    const dayOffWeekday = pickRandom(tpl.allowedDaysOff);
    const workSchedule = templateToWorkSchedule(tpl);
    return {
      id: `resident-${idx + 1}-${nowMs.toString(36)}`,
      name: entry.name,
      gender: entry.gender,
      role: tpl.role,
      dayOffWeekday,
      appearance: catalogEntryToAppearance(entry, isVendor),
      hasMet: false,
      greetCount: 0,
      iceCreamsBought: 0,
      relationship: {
        friendship: 0,
        romance: 0,
        hostility: 0,
        trust: 0,
        sympathy: 0,
      },
      socialStats: createDefaultSocialStats(),
      cohabitation: createDefaultCohabitationMeta(),
      interactionHistory: [],
      parkRoll: createInitialParkRoll(
        { role: tpl.role, dayOffWeekday, workSchedule },
        nowMs
      ),
      futureHomeHouseId: houseSlots[idx] ?? FUTURE_HOUSE_IDS[idx % FUTURE_HOUSE_IDS.length],
      householdBond: null,
      workSchedule,
      futureJobMeta: {
        occupationLabel: tpl.occupationLabel,
        canOfferPartTimeGig: tpl.canOfferPartTimeGig,
        gigId: tpl.gigId,
      },
    };
  });

  const combined = [...updatedExisting, ...extraResidents];
  const households = buildHouseholdsMap(combined);
  const residents = attachHouseholdBondsToResidents(combined, households);
  return {
    version: 2,
    generatedAt: nowMs,
    residents,
    households,
  };
}

export function sanitizeCityResidentsState(
  raw: unknown,
  nowMs: number = Date.now()
): { state: CityResidentsSaveState; needsPersist: boolean } {
  if (!raw || typeof raw !== 'object') {
    return { state: generateCityResidentsState(nowMs), needsPersist: true };
  }
  const obj = raw as Partial<CityResidentsSaveState>;
  if (!Array.isArray(obj.residents) || obj.residents.length < 3) {
    return { state: generateCityResidentsState(nowMs), needsPersist: true };
  }

  const usedCatalogIds = new Set<string>();
  let anyMigrated = false;

  const parsedResults = obj.residents
    .map((item, idx) => sanitizeResident(item, idx, nowMs, usedCatalogIds))
    .filter(
      (
        res
      ): res is { resident: CityResident; migratedFromLegacy: boolean } =>
        Boolean(res)
    );

  if (parsedResults.length < 3) {
    return { state: generateCityResidentsState(nowMs), needsPersist: true };
  }

  const parsed = parsedResults.map((r) => {
    if (r.migratedFromLegacy) anyMigrated = true;
    return r.resident;
  });

  // Legacy 3-resident save -> preserve all 3 and expand seamlessly to 10 residents
  if (parsed.length === 3) {
    const upgraded = upgradeLegacyResidentsToPhase2B(parsed, usedCatalogIds, nowMs);
    const synced = syncCityResidentsWindows(upgraded, nowMs);
    return {
      state: synced.nextState,
      needsPersist: true,
    };
  }

  const vendorCount = parsed.filter((r) => r.role === 'sorveteiro').length;
  if (vendorCount !== 1) {
    return { state: generateCityResidentsState(nowMs), needsPersist: true };
  }

  const { repaired: withSchedules, changed: schedulesRepaired } =
    repairWorkplaceSchedules(parsed);
  const households = buildHouseholdsMap(withSchedules);
  const withBonds = attachHouseholdBondsToResidents(withSchedules, households);

  const base: CityResidentsSaveState = {
    version: 2,
    generatedAt:
      typeof obj.generatedAt === 'number' && Number.isFinite(obj.generatedAt)
        ? obj.generatedAt
        : nowMs,
    residents: withBonds,
    households,
  };

  const synced = syncCityResidentsWindows(base, nowMs);
  return {
    state: synced.nextState,
    needsPersist:
      anyMigrated || schedulesRepaired || obj.version !== 2 || synced.changed,
  };
}

/**
 * Anti-exploit 30-minute real-time window evaluator.
 * Never re-rolls a resident's park presence inside the same 30-minute window.
 */
export function syncCityResidentsWindows(
  state: CityResidentsSaveState,
  nowMs: number = Date.now()
): { nextState: CityResidentsSaveState; changed: boolean } {
  const currentWindowId = getWindowIdForTime(nowMs);
  const currentWindowEndsAt = getWindowEndForId(currentWindowId);
  const nowDate = new Date(nowMs);
  let changed = false;

  const updated = state.residents.map((resident) => {
    const roll = resident.parkRoll;
    if (
      roll &&
      roll.windowId === currentWindowId &&
      nowMs < roll.windowEndsAt
    ) {
      return resident;
    }

    changed = true;
    const nextInPark = Math.random() < RESIDENT_PARK_SPAWN_CHANCE;
    const nextOffParkState = computeCoherentOffParkState(resident, nowDate);
    return {
      ...resident,
      parkRoll: {
        windowId: currentWindowId,
        windowEndsAt: currentWindowEndsAt,
        inPark: nextInPark,
        offParkState: nextOffParkState,
      },
    };
  });

  if (!changed) {
    return { nextState: state, changed: false };
  }

  return {
    nextState: {
      ...state,
      residents: updated,
    },
    changed: true,
  };
}

export function isVendorOnCartSchedule(
  resident: Pick<CityResident, 'role' | 'dayOffWeekday'>,
  nowDate: Date = new Date()
): boolean {
  if (resident.role !== 'sorveteiro') return false;
  const weekday = nowDate.getDay() as WeekdayIndex;
  const hour = nowDate.getHours();
  if (weekday === resident.dayOffWeekday) return false;
  return hour >= ICE_CREAM_CART_OPEN_HOUR && hour < ICE_CREAM_CART_CLOSE_HOUR;
}

export function getResidentParkStatus(
  resident: CityResident,
  nowDate: Date = new Date()
): ResidentLocationStatus {
  if (isVendorOnCartSchedule(resident, nowDate)) {
    return 'at_cart';
  }
  if (isResidentOnWorkSchedule(resident, nowDate)) {
    return 'working';
  }
  if (resident.parkRoll?.inPark) {
    return 'strolling_park';
  }
  return 'at_home';
}

export function getResidentStatusLabel(
  resident: CityResident,
  status: ResidentLocationStatus
): string {
  if (status === 'at_cart') {
    return '🍦 Atendendo no Carrinho de Sorvetes (09h–18h)';
  }
  if (status === 'strolling_park') {
    if (resident.role === 'sorveteiro') {
      return '🌳 Passeando no parque (fora do expediente do carrinho)';
    }
    return '🐾 Passeando pelo Parque Municipal';
  }
  if (status === 'working') {
    const venue = resident.workSchedule?.venueLabel;
    const role = resident.workSchedule?.occupationLabel ?? resident.futureJobMeta.occupationLabel;
    return venue ? `💼 Em turno · ${venue} (${role})` : `💼 Em turno (${role})`;
  }
  const today = new Date().getDay() as WeekdayIndex;
  if (today === resident.dayOffWeekday) {
    return '🏠 De folga descansando em casa';
  }
  return '🏠 Descansando em casa';
}

// ============================================================================
// FASE 1B: EIXOS DE RELACIONAMENTO, VÍNCULOS DINÂMICOS & CONVITES
// ============================================================================

export function getFriendshipStage(resident: CityResident): {
  id: FriendshipStageId;
  label: string;
  emoji: string;
  nextThreshold: number | null;
} {
  const val = resident.relationship.friendship;
  if (!resident.hasMet && val < 5) {
    return { id: 'desconhecido', label: 'Desconhecido', emoji: '🌱', nextThreshold: 5 };
  }
  if (val >= 80) {
    return {
      id: 'melhor_amigo',
      label: resident.gender === 'feminino' ? 'Melhor Amiga' : 'Melhor Amigo',
      emoji: '🌟',
      nextThreshold: null,
    };
  }
  if (val >= 50) {
    return {
      id: 'amigo',
      label: resident.gender === 'feminino' ? 'Amiga' : 'Amigo',
      emoji: '💛',
      nextThreshold: 80,
    };
  }
  if (val >= 25) {
    return { id: 'colega', label: 'Colega', emoji: '🤝', nextThreshold: 50 };
  }
  return {
    id: 'conhecido',
    label: resident.gender === 'feminino' ? 'Conhecida' : 'Conhecido',
    emoji: '👋',
    nextThreshold: 25,
  };
}

export function getRomanceStage(resident: CityResident): {
  id: RomanceStageId;
  label: string;
  emoji: string;
  nextThreshold: number | null;
} {
  const val = resident.relationship.romance;
  if (val >= 90) {
    return { id: 'conjuge', label: 'Cônjuge', emoji: '💍', nextThreshold: null };
  }
  if (val >= 70) {
    return {
      id: 'namorado',
      label: resident.gender === 'feminino' ? 'Namorada' : 'Namorado',
      emoji: '💑',
      nextThreshold: 90,
    };
  }
  if (val >= 45) {
    return { id: 'ficante', label: 'Ficante', emoji: '💘', nextThreshold: 70 };
  }
  if (val >= 25) {
    return {
      id: 'interesse_romantico',
      label: 'Interesse Romântico',
      emoji: '💕',
      nextThreshold: 45,
    };
  }
  if (val >= 10) {
    return { id: 'paquera', label: 'Paquera', emoji: '✨', nextThreshold: 25 };
  }
  return { id: 'sem_interesse', label: 'Sem Interesse', emoji: '🤍', nextThreshold: 10 };
}

export function getHostilityStage(resident: CityResident): {
  id: HostilityStageId;
  label: string;
  emoji: string;
  nextThreshold: number | null;
} {
  const val = resident.relationship.hostility;
  if (val >= 65) {
    return {
      id: 'inimigo',
      label: resident.gender === 'feminino' ? 'Inimiga' : 'Inimigo',
      emoji: '💢',
      nextThreshold: null,
    };
  }
  if (val >= 35) {
    return { id: 'desafeto', label: 'Desafeto', emoji: '😒', nextThreshold: 65 };
  }
  if (val >= 15) {
    return { id: 'desgosto', label: 'Atrito Leve', emoji: '🤨', nextThreshold: 35 };
  }
  return { id: 'sem_atrito', label: 'Sem Atrito', emoji: '🕊️', nextThreshold: 15 };
}

export function getRelationshipTierLabel(resident: CityResident): string {
  if (!resident.hasMet) return 'Desconhecido';
  const hostility = getHostilityStage(resident);
  const romance = getRomanceStage(resident);
  const friendship = getFriendshipStage(resident);

  if (hostility.id === 'inimigo' || hostility.id === 'desafeto') {
    return `${hostility.emoji} ${hostility.label}`;
  }
  if (romance.id === 'conjuge' || romance.id === 'namorado' || romance.id === 'ficante') {
    return `${romance.emoji} ${romance.label}`;
  }
  if (romance.id === 'interesse_romantico' || romance.id === 'paquera') {
    return `${friendship.emoji} ${friendship.label} · ${romance.emoji} ${romance.label}`;
  }
  return `${friendship.emoji} ${friendship.label}`;
}

export function getCohabitationStatus(
  resident: CityResident,
  houseTier: HouseTier
): {
  currentHouseLevel: number;
  requiredHouseLevel: 3;
  hasHouseLevel3: boolean;
  hasRomanceStage: boolean;
  canMoveInFuture: boolean;
  statusLabel: string;
} {
  const currentHouseLevel = houseTier + 1;
  const requiredHouseLevel = resident.cohabitation?.requiredHouseLevel ?? 3;
  const hasHouseLevel3 = currentHouseLevel >= requiredHouseLevel;
  const hasRomanceStage = resident.relationship.romance >= 70; // Namorado(a) ou Cônjuge
  const canMoveInFuture = hasHouseLevel3 && hasRomanceStage && resident.relationship.hostility < 35;

  const statusLabel = resident.cohabitation?.cohabiting
    ? '🏡 Morando juntos na Casa do Pitoco'
    : canMoveInFuture
      ? '✅ Requisitos prontos para Morar Junto (Casa Nv. 3+)'
      : !hasRomanceStage && !hasHouseLevel3
        ? `🔒 Requer Namorado(a)/Cônjuge e Casa Nv. ${requiredHouseLevel}+ (atual: Nv. ${currentHouseLevel})`
        : !hasRomanceStage
          ? `💕 Casa Nv. ${currentHouseLevel} pronta! Evolua Romance até Namorado(a)/Cônjuge`
          : `🏠 Vínculo romântico pronto! Amplie a casa para Nv. ${requiredHouseLevel}+ (atual: Nv. ${currentHouseLevel})`;

  return {
    currentHouseLevel,
    requiredHouseLevel,
    hasHouseLevel3,
    hasRomanceStage,
    canMoveInFuture,
    statusLabel,
  };
}

export function getComplementaryBonds(resident: CityResident): ComplementaryBondBadge[] {
  const bonds: ComplementaryBondBadge[] = [];
  const { friendship, hostility, trust } = resident.relationship;
  const stats = resident.socialStats ?? createDefaultSocialStats();

  // 1. Colega de Trabalho / Parceiro de Bico
  const hasWorkBond =
    hostility < 45 &&
    ((resident.role === 'sorveteiro' && resident.iceCreamsBought >= 2 && friendship >= 15) ||
      (stats.workTalkCount >= 2 && friendship >= 15));
  if (hasWorkBond) {
    bonds.push({
      id: 'colega_trabalho',
      label: 'Colega de Trabalho / Parceiro de Bico',
      emoji: '💼',
      tone: 'sky',
      description: 'Trocou dicas de trabalho e parceria nos bicos do bairro.',
    });
  }

  // 2. Confidente / Parceiro de Rolê
  const hasConfidantBond =
    hostility < 40 &&
    friendship >= 35 &&
    (stats.deepTalkCount >= 1 || stats.outingCount >= 1 || trust >= 40);
  if (hasConfidantBond) {
    bonds.push({
      id: 'confidente_role',
      label: 'Confidente / Parceiro de Rolê',
      emoji: '🤝',
      tone: 'emerald',
      description: 'Compartilha segredos, desabafos e ótimos passeios pelo parque.',
    });
  }

  // 3. Rivais Amigáveis
  const hasFriendlyRivals = friendship >= 25 && hostility >= 18 && hostility < 60;
  if (hasFriendlyRivals) {
    bonds.push({
      id: 'rivais_amigaveis',
      label: 'Rivais Amigáveis',
      emoji: '⚡',
      tone: 'amber',
      description: 'Entre provocações e competições leves, existe respeito mútuo.',
    });
  }

  // 4. Desconfiança / Rixa
  const hasFeud =
    (hostility >= 28 && friendship < 25) ||
    hostility >= 45 ||
    stats.ignoreCount >= 2 ||
    stats.conflictCount >= 2;
  if (hasFeud) {
    bonds.push({
      id: 'desconfianca_rixa',
      label: 'Desconfiança / Rixa',
      emoji: '⛈️',
      tone: 'rose',
      description: 'Atritos, ignoradas ou respostas duras criaram tensão entre vocês.',
    });
  }

  return bonds;
}

export interface ResidentSocialActionDef {
  id: CityResidentSocialActionId;
  tone: CityResidentSocialTone;
  label: string;
  emoji: string;
  description: string;
  minFriendship?: number;
  minRomance?: number;
  maxHostility?: number;
}

export const RESIDENT_SOCIAL_ACTIONS: ResidentSocialActionDef[] = [
  // Amigável
  {
    id: 'friendly_chat',
    tone: 'friendly',
    label: 'Conversar sobre o Bairro',
    emoji: '💬',
    description: 'Bater um papo leve e amigável (+Amizade · -Atrito)',
  },
  {
    id: 'friendly_compliment',
    tone: 'friendly',
    label: 'Elogiar Simpatia',
    emoji: '🌟',
    description: 'Elogio sincero que fortalece o carinho (+Amizade · +Confiança)',
  },
  {
    id: 'friendly_work_tips',
    tone: 'friendly',
    label: 'Papo de Trabalho & Bicos',
    emoji: '💼',
    description: 'Trocar ideias de trabalho (forma Colega de Trabalho / Bico)',
  },
  {
    id: 'friendly_confide',
    tone: 'friendly',
    label: 'Desabafo de Confidente',
    emoji: '🫂',
    description: 'Conversa profunda de confiança (req. Amizade ≥ 20)',
    minFriendship: 20,
    maxHostility: 49,
  },

  // Engraçado / Rolê
  {
    id: 'funny_joke',
    tone: 'funny',
    label: 'Contar Piada / Brincar',
    emoji: '😂',
    description: 'Arrancar boas risadas e animar o pet (+Amizade · +Diversão)',
  },
  {
    id: 'funny_tease_rival',
    tone: 'funny',
    label: 'Desafio / Zueira Amigável',
    emoji: '😜',
    description: 'Brincadeira competitiva leve (+Amizade e +Atrito leve)',
  },

  // Romântico / Flertar
  {
    id: 'romantic_flirt',
    tone: 'romantic',
    label: 'Flertar / Elogio Charmoso',
    emoji: '💘',
    description: 'Mostra interesse romântico (melhor com Amizade ≥ 10)',
  },
  {
    id: 'romantic_gift_smile',
    tone: 'romantic',
    label: 'Carinho & Olhar Apaixonado',
    emoji: '🌹',
    description: 'Aproxima o coração (req. Romance ≥ 15 ou Amizade ≥ 25)',
    maxHostility: 40,
  },
  {
    id: 'romantic_date_proposal',
    tone: 'romantic',
    label: 'Declaração & Compromisso',
    emoji: '💍',
    description: 'Avança para Namoro/Cônjuge (req. Romance ≥ 45 e Amizade ≥ 35)',
    minFriendship: 35,
    minRomance: 45,
    maxHostility: 25,
  },

  // Hostil / Provocar
  {
    id: 'hostile_ignore',
    tone: 'hostile',
    label: 'Ignorar Friamente',
    emoji: '🙄',
    description: 'Vira as costas e corta assunto (+Hostilidade · -Amizade)',
  },
  {
    id: 'hostile_provoke',
    tone: 'hostile',
    label: 'Provocar / Alfinetar',
    emoji: '😤',
    description: 'Resposta ácida e provocação direta (+Hostilidade · -Amizade)',
  },
  {
    id: 'hostile_insult',
    tone: 'hostile',
    label: 'Xingar / Resposta Agressiva',
    emoji: '🤬',
    description: 'Ataque pesado (intensificado quando Modo +18 está ativo)',
  },
];

export function canUseSocialAction(
  resident: CityResident,
  action: ResidentSocialActionDef
): { allowed: boolean; reason?: string } {
  if (!resident.hasMet) {
    return { allowed: false, reason: 'Cumprimente o morador primeiro.' };
  }
  const { friendship, romance, hostility } = resident.relationship;
  if (action.id === 'romantic_gift_smile' && romance < 15 && friendship < 25) {
    return {
      allowed: false,
      reason: 'Requer Romance ≥ 15 ou Amizade ≥ 25.',
    };
  }
  if (typeof action.minFriendship === 'number' && friendship < action.minFriendship) {
    return {
      allowed: false,
      reason: `Requer Amizade ≥ ${action.minFriendship}.`,
    };
  }
  if (typeof action.minRomance === 'number' && romance < action.minRomance) {
    return {
      allowed: false,
      reason: `Requer Romance ≥ ${action.minRomance}.`,
    };
  }
  if (typeof action.maxHostility === 'number' && hostility > action.maxHostility) {
    return {
      allowed: false,
      reason: `Hostilidade muito alta (máx. ${action.maxHostility}).`,
    };
  }
  return { allowed: true };
}

export function applyResidentSocialAction(
  state: CityResidentsSaveState,
  residentId: string,
  actionId: CityResidentSocialActionId,
  petName: string,
  adultMode = false,
  nowMs: number = Date.now()
): {
  nextState: CityResidentsSaveState;
  resident: CityResident | null;
  ok: boolean;
  message: string;
  speechLine: string;
  petMentalDelta: number;
  petAffinityDelta: number;
  tone: CityResidentSocialTone;
} {
  const idx = state.residents.findIndex((r) => r.id === residentId);
  const action = RESIDENT_SOCIAL_ACTIONS.find((a) => a.id === actionId);
  if (idx < 0 || !action) {
    return {
      nextState: state,
      resident: null,
      ok: false,
      message: 'Morador não encontrado.',
      speechLine: 'Oi?',
      petMentalDelta: 0,
      petAffinityDelta: 0,
      tone: 'friendly',
    };
  }

  const target = state.residents[idx];
  const check = canUseSocialAction(target, action);
  if (!check.allowed) {
    return {
      nextState: state,
      resident: target,
      ok: false,
      message: check.reason ?? 'Ação social indisponível no momento.',
      speechLine: 'Acho que ainda não temos essa abertura toda...',
      petMentalDelta: 0,
      petAffinityDelta: 0,
      tone: action.tone,
    };
  }

  const safePet = petName.trim() || 'seu pet';
  const rel = { ...target.relationship };
  const stats: CityResidentSocialStats = {
    ...(target.socialStats ?? createDefaultSocialStats()),
    lastInteractionAt: nowMs,
  };

  let dFriend = 0;
  let dRomance = 0;
  let dHostility = 0;
  let dTrust = 0;
  let dSympathy = 0;
  let petMentalDelta = 2;
  let petAffinityDelta = 0.5;
  let speechLine = '';
  let summary = '';
  let kind: CityResidentInteractionRecord['kind'] = action.tone;

  switch (actionId) {
    case 'friendly_chat':
      dFriend = rel.hostility >= 50 ? 3 : 6;
      dHostility = -3;
      dSympathy = 4;
      dTrust = 2;
      petMentalDelta = 3;
      speechLine =
        rel.hostility >= 45
          ? `Bom... pelo menos dessa vez você e o ${safePet} vieram na paz.`
          : `Adoro jogar conversa fora com você e o ${safePet}! O bairro fica bem mais vivo assim.`;
      summary = `Bate-papo amigável sobre o bairro com ${safePet}.`;
      break;

    case 'friendly_compliment':
      dFriend = 7;
      dTrust = 4;
      dSympathy = 5;
      dHostility = -4;
      petMentalDelta = 4;
      petAffinityDelta = 1;
      speechLine = `Aww, obrigado pelo elogio! Vocês dois são uma fofura por aqui!`;
      summary = `Recebeu elogio simpático de ${safePet}.`;
      break;

    case 'friendly_work_tips':
      dFriend = 6;
      dTrust = 6;
      dSympathy = 3;
      dHostility = -2;
      stats.workTalkCount += 1;
      speechLine =
        target.role === 'sorveteiro'
          ? `Pois é, nos dias de sol o movimento aqui no parque bomba! Qualquer dia a gente faz um bico junto.`
          : `Boa dica! Aqui no bairro sempre aparece serviço bom pra quem é dedicado como o ${safePet}.`;
      summary = `Conversou sobre trabalho e bicos no bairro.`;
      break;

    case 'friendly_confide':
      dFriend = 9;
      dTrust = 8;
      dSympathy = 6;
      dHostility = -5;
      stats.deepTalkCount += 1;
      petMentalDelta = 5;
      petAffinityDelta = 1.5;
      speechLine = `Sabe que eu confio muito em vocês? É bom ter alguém sincero assim por perto.`;
      summary = `Desabafo profundo de confiança com ${safePet}.`;
      break;

    case 'funny_joke':
      stats.funnyCount += 1;
      if (rel.hostility >= 55) {
        dFriend = -2;
        dHostility = 4;
        petMentalDelta = -2;
        speechLine = `Não estou com cabeça para piadinha agora.`;
        summary = `Piada falhou por causa do clima tenso.`;
      } else {
        dFriend = 7;
        dSympathy = 6;
        dHostility = -3;
        petMentalDelta = 7;
        petAffinityDelta = 1;
        speechLine = `Haha! Essa foi boa demais! Até o ${safePet} deu risada!`;
        summary = `Deu boas risadas com piadas de ${safePet}.`;
      }
      break;

    case 'funny_tease_rival':
      stats.funnyCount += 1;
      dFriend = 4;
      dHostility = 7;
      dSympathy = 2;
      petMentalDelta = 4;
      speechLine = `Ah é?! Pois pode apostar que na próxima competição eu ganho de você e do ${safePet}!`;
      summary = `Troca de provocações divertidas e rivalidade amigável.`;
      break;

    case 'romantic_flirt':
      stats.romanticCount += 1;
      if (rel.hostility >= 40) {
        dRomance = -3;
        dHostility = 6;
        dFriend = -3;
        petMentalDelta = -2;
        speechLine = adultMode
          ? `Sério que você manda essa depois do jeito que me tratou? Menos, né.`
          : `Desculpa, mas do jeito que estamos hoje isso soou bem estranho.`;
        summary = `Flerte rejeitado pelo excesso de atrito.`;
      } else if (rel.friendship < 10) {
        dRomance = 2;
        dHostility = 3;
        speechLine = `Opa, calma aí! A gente mal se conhece direito ainda, haha.`;
        summary = `Flerte precoce causou leve surpresa.`;
      } else {
        dRomance = 8;
        dFriend = 3;
        dSympathy = 4;
        dHostility = -2;
        petMentalDelta = 5;
        petAffinityDelta = 1;
        speechLine = adultMode
          ? `Eita... falando assim de pertinho você me deixa sem jeito, sabia?`
          : `Nossa, você tem um jeitinho todo especial... adorei ouvir isso!`;
        summary = `Flerte charmoso correspondido (+Romance).`;
      }
      break;

    case 'romantic_gift_smile':
      stats.romanticCount += 1;
      dRomance = 10;
      dFriend = 4;
      dTrust = 5;
      dHostility = -3;
      petMentalDelta = 6;
      petAffinityDelta = 1.5;
      speechLine = `Meu coração até acelerou agora... que momento especial com você aqui.`;
      summary = `Momento carinhoso e apaixonado (+Romance).`;
      break;

    case 'romantic_date_proposal':
      stats.romanticCount += 1;
      dRomance = 14;
      dFriend = 6;
      dTrust = 7;
      dHostility = -5;
      petMentalDelta = 8;
      petAffinityDelta = 2;
      speechLine =
        rel.romance + dRomance >= 90
          ? `Sim, mil vezes sim! Somos inseparáveis agora — mal posso esperar pelo nosso futuro juntos!`
          : `Eu também sinto o mesmo! Vamos assumir esse romance pra valer!`;
      summary =
        rel.romance + dRomance >= 90
          ? `Aliança e vínculo de Cônjuge celebrados!`
          : `Declaração romântica e compromisso fortalecido!`;
      break;

    case 'hostile_ignore':
      stats.ignoreCount += 1;
      dHostility = 9;
      dFriend = -5;
      dRomance = -4;
      dTrust = -4;
      petMentalDelta = -3;
      speechLine = `Ei! Vai me deixar falando sozinho assim mesmo? Que falta de educação!`;
      summary = `Foi ignorado(a) friamente por ${safePet}.`;
      break;

    case 'hostile_provoke':
      stats.conflictCount += 1;
      dHostility = 12;
      dFriend = -7;
      dRomance = -6;
      dSympathy = -6;
      petMentalDelta = -4;
      petAffinityDelta = -0.5;
      speechLine = adultMode
        ? `Quer provocar, é? Olha o tamanho da sua língua antes de testar minha paciência!`
        : `Qual é a sua?! Não precisa falar nesse tom comigo!`;
      summary = `Discussão acalorada após provocação.`;
      break;

    case 'hostile_insult':
      stats.conflictCount += adultMode ? 2 : 1;
      dHostility = adultMode ? 18 : 14;
      dFriend = adultMode ? -12 : -9;
      dRomance = adultMode ? -10 : -8;
      dTrust = adultMode ? -10 : -7;
      dSympathy = adultMode ? -10 : -7;
      petMentalDelta = adultMode ? -7 : -5;
      petAffinityDelta = -1;
      speechLine = adultMode
        ? `Vai tomar no meio do seu juízo! Fala direito comigo, porra, ou desaparece da minha frente!`
        : `Nossa, que grosseria pesada! Não quero papo com você assim!`;
      summary = adultMode
        ? `Briga pesada (+18) com xingamentos e hostilidade alta.`
        : `Resposta agressiva gerou conflito sério.`;
      break;
  }

  const nextRel = {
    friendship: Math.max(0, Math.min(100, rel.friendship + dFriend)),
    romance: Math.max(0, Math.min(100, rel.romance + dRomance)),
    hostility: Math.max(0, Math.min(100, rel.hostility + dHostility)),
    trust: Math.max(0, Math.min(100, rel.trust + dTrust)),
    sympathy: Math.max(0, Math.min(100, rel.sympathy + dSympathy)),
  };

  const deltas: string[] = [];
  if (dFriend !== 0) deltas.push(`${dFriend > 0 ? '+' : ''}${dFriend} Amizade`);
  if (dRomance !== 0) deltas.push(`${dRomance > 0 ? '+' : ''}${dRomance} Romance`);
  if (dHostility !== 0) deltas.push(`${dHostility > 0 ? '+' : ''}${dHostility} Hostilidade`);

  const record: CityResidentInteractionRecord = {
    id: `soc-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    summary,
    timestamp: nowMs,
  };

  const updatedResident: CityResident = {
    ...target,
    relationship: nextRel,
    socialStats: stats,
    interactionHistory: [record, ...target.interactionHistory].slice(0, 30),
  };

  const nextResidents = [...state.residents];
  nextResidents[idx] = updatedResident;

  return {
    nextState: {
      ...state,
      residents: nextResidents,
    },
    resident: updatedResident,
    ok: true,
    message: `${action.emoji} ${action.label} (${deltas.join(' · ')})`,
    speechLine,
    petMentalDelta,
    petAffinityDelta,
    tone: action.tone,
  };
}

export function canInviteResidentForOuting(
  resident: CityResident,
  status: ResidentLocationStatus,
  mode: ParkOutingMode,
  petIsWorking: boolean
): { ok: boolean; reason?: string } {
  if (petIsWorking) {
    return {
      ok: false,
      reason: 'Seu pet está em turno no trabalho agora! Aguarde o fim do expediente.',
    };
  }
  if (!resident.hasMet) {
    return {
      ok: false,
      reason: 'Cumprimente e conheça este morador primeiro no parque.',
    };
  }
  if (status === 'working' || status === 'at_cart') {
    return {
      ok: false,
      reason:
        status === 'at_cart'
          ? `${resident.name} está trabalhando no Carrinho de Sorvetes agora (09h–18h). Convide fora do expediente ou na folga!`
          : `${resident.name} está cumprindo turno de trabalho no momento.`,
    };
  }
  const { friendship, romance, hostility } = resident.relationship;
  if (mode === 'outing') {
    if (hostility >= 50) {
      return {
        ok: false,
        reason: `${resident.name} está com muita hostilidade (${hostility}/100) para aceitar sair agora.`,
      };
    }
    if (friendship < 25) {
      return {
        ok: false,
        reason: `Requer vínculo amigável (Colega · Amizade ≥ 25) para convidar para Sair / Rolê.`,
      };
    }
    return { ok: true };
  }
  // mode === 'date'
  if (hostility >= 45) {
    return {
      ok: false,
      reason: `${resident.name} não aceita um encontro enquanto houver tanto atrito (${hostility}/100).`,
    };
  }
  if (romance < 10) {
    return {
      ok: false,
      reason: `Requer interesse romântico/paquera (Romance ≥ 10) para convidar para Encontro.`,
    };
  }
  return { ok: true };
}

export function applyParkOutingActivity(
  state: CityResidentsSaveState,
  residentId: string,
  mode: ParkOutingMode,
  activity: ParkOutingActivityId,
  petName: string,
  nowMs: number = Date.now()
): {
  nextState: CityResidentsSaveState;
  resident: CityResident | null;
  speechLine: string;
  deltaSummary: string;
  affinityGain: number;
} {
  const idx = state.residents.findIndex((r) => r.id === residentId);
  if (idx < 0) {
    return {
      nextState: state,
      resident: null,
      speechLine: 'Que passeio gostoso!',
      deltaSummary: '',
      affinityGain: 0,
    };
  }

  const target = state.residents[idx];
  const rel = { ...target.relationship };
  const stats: CityResidentSocialStats = {
    ...(target.socialStats ?? createDefaultSocialStats()),
    lastInteractionAt: nowMs,
  };
  const safePet = petName.trim() || 'seu pet';

  let dFriend = 0;
  let dRomance = 0;
  let dHostility = -4;
  let dTrust = 4;
  let dSympathy = 5;
  let affinityGain = 3;
  let speechLine = '';
  let summary = '';

  if (activity === 'ice_cream') {
    dFriend = mode === 'outing' ? 10 : 6;
    dRomance = mode === 'date' ? 10 : 2;
    affinityGain = 4;
    speechLine =
      mode === 'date'
        ? `Dividir um sorvete geladinho aqui no parque com você é o meu programa favorito!`
        : `Tomar sorvete no parque com você e o ${safePet} não tem preço!`;
    summary =
      mode === 'date'
        ? `Tomaram sorvete juntos em encontro romântico no parque.`
        : `Tomaram sorvete juntos durante o rolê no parque.`;
  } else if (activity === 'trail_bridge') {
    dFriend = mode === 'outing' ? 9 : 6;
    dRomance = mode === 'date' ? 9 : 1;
    affinityGain = 3.5;
    speechLine =
      mode === 'date'
        ? `A vista da ponte e da trilha fica mil vezes mais bonita com você ao meu lado.`
        : `Que caminhada revigorante pela trilha e pela ponte!`;
    summary =
      mode === 'date'
        ? `Passearam pela trilha e ponte em encontro romântico.`
        : `Passearam juntos pela trilha e ponte do parque.`;
  } else {
    // benches
    stats.deepTalkCount += 1;
    dFriend = mode === 'outing' ? 10 : 6;
    dRomance = mode === 'date' ? 11 : 2;
    dTrust = 6;
    affinityGain = 4;
    speechLine =
      mode === 'date'
        ? `Sentar aqui no banco conversando sem pressa faz o tempo parar com você...`
        : `Que papo bom aqui nos bancos do parque! Valeu demais pelo rolê!`;
    summary =
      mode === 'date'
        ? `Conversa íntima e romântica nos bancos do parque.`
        : `Conversaram bastante nos bancos do parque.`;
  }

  const nextRel = {
    friendship: Math.max(0, Math.min(100, rel.friendship + dFriend)),
    romance: Math.max(0, Math.min(100, rel.romance + dRomance)),
    hostility: Math.max(0, Math.min(100, rel.hostility + dHostility)),
    trust: Math.max(0, Math.min(100, rel.trust + dTrust)),
    sympathy: Math.max(0, Math.min(100, rel.sympathy + dSympathy)),
  };

  const record: CityResidentInteractionRecord = {
    id: `out-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    kind: mode === 'date' ? 'date' : 'outing',
    summary,
    timestamp: nowMs,
  };

  const updatedResident: CityResident = {
    ...target,
    relationship: nextRel,
    socialStats: stats,
    interactionHistory: [record, ...target.interactionHistory].slice(0, 30),
  };

  const nextResidents = [...state.residents];
  nextResidents[idx] = updatedResident;

  const parts = [`+${dFriend} Amizade`];
  if (dRomance > 0) parts.push(`+${dRomance} Romance`);
  parts.push('-4 Atrito');

  return {
    nextState: {
      ...state,
      residents: nextResidents,
    },
    resident: updatedResident,
    speechLine,
    deltaSummary: parts.join(' · '),
    affinityGain,
  };
}

export function completeParkOutingSession(
  state: CityResidentsSaveState,
  outing: ActiveParkOuting,
  petName: string,
  nowMs: number = Date.now()
): {
  nextState: CityResidentsSaveState;
  resident: CityResident | null;
  bonusSummary: string;
} {
  const idx = state.residents.findIndex((r) => r.id === outing.residentId);
  if (idx < 0) {
    return { nextState: state, resident: null, bonusSummary: '' };
  }
  const target = state.residents[idx];
  const stats: CityResidentSocialStats = {
    ...(target.socialStats ?? createDefaultSocialStats()),
    lastInteractionAt: nowMs,
  };
  const hadActivities = outing.activitiesDone.length > 0;
  if (outing.mode === 'date') {
    stats.dateCount += 1;
  } else {
    stats.outingCount += 1;
  }

  const dFriend = hadActivities ? (outing.mode === 'outing' ? 6 : 4) : 2;
  const dRomance = hadActivities && outing.mode === 'date' ? 7 : 0;
  const safePet = petName.trim() || 'seu pet';

  const nextRel = {
    ...target.relationship,
    friendship: Math.min(100, target.relationship.friendship + dFriend),
    romance: Math.min(100, target.relationship.romance + dRomance),
    hostility: Math.max(0, target.relationship.hostility - (hadActivities ? 3 : 1)),
  };

  const record: CityResidentInteractionRecord = {
    id: `endout-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    kind: outing.mode === 'date' ? 'date' : 'outing',
    summary:
      outing.mode === 'date'
        ? `Concluiu um Encontro com ${safePet} (${outing.activitiesDone.length} atividade(s) no parque).`
        : `Concluiu um Rolê no parque com ${safePet} (${outing.activitiesDone.length} atividade(s)).`,
    timestamp: nowMs,
  };

  const updatedResident: CityResident = {
    ...target,
    relationship: nextRel,
    socialStats: stats,
    interactionHistory: [record, ...target.interactionHistory].slice(0, 30),
  };
  const nextResidents = [...state.residents];
  nextResidents[idx] = updatedResident;

  return {
    nextState: {
      ...state,
      residents: nextResidents,
    },
    resident: updatedResident,
    bonusSummary:
      dRomance > 0
        ? `+${dFriend} Amizade · +${dRomance} Romance`
        : `+${dFriend} Amizade`,
  };
}

export function applyResidentGreeting(
  state: CityResidentsSaveState,
  residentId: string,
  petName: string,
  nowMs: number = Date.now()
): {
  nextState: CityResidentsSaveState;
  resident: CityResident | null;
  speechLine: string;
  firstContact: boolean;
} {
  const idx = state.residents.findIndex((r) => r.id === residentId);
  if (idx < 0) {
    return {
      nextState: state,
      resident: null,
      speechLine: 'Olá! Que ótimo passear pelo parque hoje.',
      firstContact: false,
    };
  }

  const target = state.residents[idx];
  const isFirstContact = !target.hasMet;
  const recentGreet =
    typeof target.lastGreetedAt === 'number' &&
    nowMs - target.lastGreetedAt < 2 * 60 * 1000;

  const deltaFriend = isFirstContact ? 8 : recentGreet ? 0 : 4;
  const deltaTrust = isFirstContact ? 5 : recentGreet ? 0 : 2;
  const deltaSympathy = isFirstContact ? 6 : recentGreet ? 0 : 2;

  const safePet = petName.trim() || 'seu pet';
  const roleLabel =
    target.role === 'sorveteiro'
      ? 'sou quem cuida do carrinho de sorvetes daqui'
      : 'moro aqui pelo bairro';

  const speechLine = isFirstContact
    ? `Prazer em conhecer vocês! Eu me chamo ${target.name} e ${roleLabel}. Que simpatia o ${safePet}!`
    : recentGreet
      ? `Haha, oi de novo! Que bom ver você e o ${safePet} aproveitando o parque.`
      : target.role === 'sorveteiro'
        ? `Oi! Que bom te ver de novo por aqui, ${safePet}! Se bater vontade de um sorvete refrescante, é só chamar.`
        : `Olá! O parque está super agradável hoje, não acha? Adorei rever você e o ${safePet}!`;

  const record: CityResidentInteractionRecord = {
    id: `greet-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'greet',
    summary: isFirstContact
      ? `Primeiro contato com ${safePet} no Parque Municipal.`
      : `Cumprimento simpático com ${safePet} no Parque.`,
    timestamp: nowMs,
  };

  const updatedResident: CityResident = {
    ...target,
    hasMet: true,
    firstMetAt: target.firstMetAt ?? nowMs,
    lastGreetedAt: nowMs,
    greetCount: target.greetCount + 1,
    relationship: {
      ...target.relationship,
      friendship: Math.min(100, target.relationship.friendship + deltaFriend),
      trust: Math.min(100, target.relationship.trust + deltaTrust),
      sympathy: Math.min(100, target.relationship.sympathy + deltaSympathy),
    },
    interactionHistory: [record, ...target.interactionHistory].slice(0, 30),
  };

  const nextResidents = [...state.residents];
  nextResidents[idx] = updatedResident;

  return {
    nextState: {
      ...state,
      residents: nextResidents,
    },
    resident: updatedResident,
    speechLine,
    firstContact: isFirstContact,
  };
}

export function applyResidentIceCreamPurchase(
  state: CityResidentsSaveState,
  residentId: string,
  item: IceCreamMenuItem,
  petName: string,
  nowMs: number = Date.now()
): {
  nextState: CityResidentsSaveState;
  resident: CityResident | null;
  speechLine: string;
} {
  const idx = state.residents.findIndex((r) => r.id === residentId);
  if (idx < 0) {
    return {
      nextState: state,
      resident: null,
      speechLine: `Aqui está seu ${item.name}! Bom proveito!`,
    };
  }

  const target = state.residents[idx];
  const safePet = petName.trim() || 'seu pet';
  const record: CityResidentInteractionRecord = {
    id: `ice-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'ice_cream',
    summary: `Serviu ${item.emoji} ${item.name} para ${safePet} (${item.price} moedas).`,
    timestamp: nowMs,
  };

  const updatedResident: CityResident = {
    ...target,
    hasMet: target.hasMet,
    iceCreamsBought: target.iceCreamsBought + 1,
    relationship: {
      ...target.relationship,
      friendship: Math.min(100, target.relationship.friendship + 5),
      trust: Math.min(100, target.relationship.trust + 4),
      sympathy: Math.min(100, target.relationship.sympathy + 4),
    },
    interactionHistory: [record, ...target.interactionHistory].slice(0, 30),
  };

  const nextResidents = [...state.residents];
  nextResidents[idx] = updatedResident;

  return {
    nextState: {
      ...state,
      residents: nextResidents,
    },
    resident: updatedResident,
    speechLine: `Caprichei nesse ${item.name} para o ${safePet}! Aproveitem o passeio no parque!`,
  };
}

export function applyResidentIceCreamGigReward(
  state: CityResidentsSaveState,
  residentId: string,
  scoreCount: number,
  coinsEarned: number,
  petName: string,
  nowMs: number = Date.now()
): {
  nextState: CityResidentsSaveState;
  resident: CityResident | null;
} {
  const idx = state.residents.findIndex((r) => r.id === residentId);
  if (idx < 0) {
    return { nextState: state, resident: null };
  }
  const target = state.residents[idx];
  const safePet = petName.trim() || 'seu pet';
  const stats: CityResidentSocialStats = {
    ...(target.socialStats ?? createDefaultSocialStats()),
    workTalkCount: (target.socialStats?.workTalkCount ?? 0) + 1,
    lastInteractionAt: nowMs,
  };
  const record: CityResidentInteractionRecord = {
    id: `icegig-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'ice_cream',
    summary: `${safePet} fez Bico na Sorveteria (${scoreCount} pedidos, +${coinsEarned}🪙).`,
    timestamp: nowMs,
  };
  const updatedResident: CityResident = {
    ...target,
    relationship: {
      ...target.relationship,
      friendship: Math.min(100, target.relationship.friendship + 4),
      trust: Math.min(100, target.relationship.trust + 3),
      sympathy: Math.min(100, target.relationship.sympathy + 3),
    },
    socialStats: stats,
    interactionHistory: [record, ...target.interactionHistory].slice(0, 30),
  };
  const nextResidents = [...state.residents];
  nextResidents[idx] = updatedResident;
  return {
    nextState: {
      ...state,
      residents: nextResidents,
    },
    resident: updatedResident,
  };
}

export function canInviteCohabitation(
  resident: CityResident,
  houseTier: HouseTier,
  allResidents: CityResident[]
): { ok: boolean; reason?: string } {
  if (resident.cohabitation?.cohabiting || resident.futureHomeHouseId === 'house-1') {
    return {
      ok: false,
      reason: `${resident.name} já mora junto com vocês na Casa do Pitoco!`,
    };
  }
  const existingPartner = allResidents.find(
    (r) =>
      r.id !== resident.id &&
      (r.cohabitation?.cohabiting || r.futureHomeHouseId === 'house-1')
  );
  if (existingPartner) {
    return {
      ok: false,
      reason: `${existingPartner.name} já mora com vocês na Casa do Pitoco (capacidade máxima da casa: 2 pets).`,
    };
  }
  if (!resident.hasMet) {
    return {
      ok: false,
      reason: 'Cumprimente e conheça este pet antes de convidá-lo para morar junto.',
    };
  }
  const currentHouseLevel = houseTier + 1;
  if (currentHouseLevel < 3) {
    return {
      ok: false,
      reason: `Amplie a Casa do Pitoco para o Nível 3+ na Loja de Móveis (nível atual: Nv. ${currentHouseLevel}).`,
    };
  }
  if (resident.relationship.romance < 70) {
    return {
      ok: false,
      reason: `Requer vínculo romântico avançado: Namorado(a) ou Cônjuge (Romance ≥ 70; atual: ${resident.relationship.romance}/100).`,
    };
  }
  if (resident.relationship.hostility >= 35) {
    return {
      ok: false,
      reason: `Atrito muito alto (${resident.relationship.hostility}/100). Reduza a hostilidade abaixo de 35 antes de morar junto.`,
    };
  }
  return { ok: true };
}

export function moveResidentIntoPlayerHouse(
  state: CityResidentsSaveState,
  residentId: string,
  houseTier: HouseTier,
  petName: string,
  nowMs: number = Date.now()
): {
  ok: boolean;
  message: string;
  speechLine: string;
  nextState: CityResidentsSaveState;
  resident: CityResident | null;
  previousHouseId: string | null;
} {
  const idx = state.residents.findIndex((r) => r.id === residentId);
  if (idx < 0) {
    return {
      ok: false,
      message: 'Morador não encontrado.',
      speechLine: '',
      nextState: state,
      resident: null,
      previousHouseId: null,
    };
  }

  const target = state.residents[idx];
  const check = canInviteCohabitation(target, houseTier, state.residents);
  if (!check.ok) {
    return {
      ok: false,
      message: check.reason ?? 'Requisitos de Morar Junto ainda não atendidos.',
      speechLine: 'Ainda precisamos dar um passo de cada vez antes de dividirmos o mesmo teto.',
      nextState: state,
      resident: target,
      previousHouseId: null,
    };
  }

  const safePet = petName.trim() || 'seu pet';
  const previousHouseId = target.futureHomeHouseId;
  const nowDate = new Date(nowMs);
  const workingNow = isResidentOnWorkSchedule(target, nowDate);
  const nextParkRoll = !workingNow
    ? {
        ...target.parkRoll,
        inPark: false,
        offParkState: 'at_home' as const,
      }
    : target.parkRoll;
  const record: CityResidentInteractionRecord = {
    id: `cohab-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'romantic',
    summary: `Mudou-se para a Casa do ${safePet} para morarem juntos!`,
    timestamp: nowMs,
  };

  const movedTarget: CityResident = {
    ...target,
    futureHomeHouseId: 'house-1',
    householdBond: null,
    parkRoll: nextParkRoll,
    cohabitation: {
      requiredHouseLevel: 3,
      cohabiting: true,
      futureMoveInNote: `Morando junto com ${safePet} na Casa Nº 101`,
      householdBondContext: null,
    },
    relationship: {
      ...target.relationship,
      friendship: Math.min(100, target.relationship.friendship + 5),
      trust: Math.min(100, target.relationship.trust + 8),
      sympathy: Math.min(100, target.relationship.sympathy + 6),
    },
    interactionHistory: [record, ...target.interactionHistory].slice(0, 30),
  };

  const replaced = [...state.residents];
  replaced[idx] = movedTarget;
  const households = buildHouseholdsMap(replaced);
  const residents = attachHouseholdBondsToResidents(replaced, households);
  const finalResident = residents.find((r) => r.id === residentId) ?? movedTarget;

  return {
    ok: true,
    message: `🏡 ${finalResident.name} aceitou morar junto com vocês na Casa do ${safePet}!`,
    speechLine: `Sim!! Vou arrumar minhas coisas agora mesmo — morar com você e o ${safePet} é um sonho realizado!`,
    nextState: {
      ...state,
      residents,
      households,
    },
    resident: finalResident,
    previousHouseId,
  };
}

