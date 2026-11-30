import type { QuickGigId } from '../types/game';

export type CityWorkContext =
  | 'all'
  | 'mercado'
  | 'loja_instrumentos'
  | 'prefeitura'
  | 'laboratorio';

export interface CityHouse {
  id: string;
  number: string;
  label: string;
  isPlayerHouse: boolean;
  ownerType: 'player' | 'npc' | 'friend_slot';
  friendSlotIndex?: number;
  sizeVariant: 'terrea' | 'sobrado' | 'mansao';
  sizeLabel: string;
  maxCapacity: 1 | 2 | 3;
  roofColor: string;
  facadeColor: string;
  trimColor: string;
  x: number;
  y: number;
  doorX: number;
  doorY: number;
  hint: string;
}

export interface CityLandmark {
  id:
    | 'mercado'
    | 'cafeteria'
    | 'loja_moveis'
    | 'parque'
    | 'loja_instrumentos'
    | 'prefeitura'
    | 'laboratorio';
  emoji: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  x: number;
  y: number;
  doorX: number;
  doorY: number;
  accentColor: string;
  roofColor: string;
  facadeColor: string;
  quickGigId?: QuickGigId;
  workContext?: Exclude<CityWorkContext, 'all'>;
}

export const WORK_CONTEXT_META: Record<
  Exclude<CityWorkContext, 'all'>,
  {
    emoji: string;
    title: string;
    subtitle: string;
    recommendedShiftId: 'delivery' | 'cafe' | 'freelancer';
    recommendedQuickGigId: QuickGigId;
    traitsLabel: string;
  }
> = {
  mercado: {
    emoji: '🛒',
    title: 'Mercadinho do Bairro',
    subtitle: 'Carreira Comercial · Turnos e experiência · Foco em Culinária & Carisma',
    recommendedShiftId: 'cafe',
    recommendedQuickGigId: 'express_sort',
    traitsLabel: 'Culinária & Turnos',
  },
  loja_instrumentos: {
    emoji: '🎸',
    title: 'Loja de Instrumentos & Música',
    subtitle: 'Carreira Musical · Exige domínio em instrumentos a partir do Nível 2',
    recommendedShiftId: 'cafe',
    recommendedQuickGigId: 'express_sort',
    traitsLabel: 'Domínio Musical',
  },
  prefeitura: {
    emoji: '🏛️',
    title: 'Prefeitura Municipal',
    subtitle: 'Carreira Administrativa · Exige livros concluídos na estante a partir do Nível 2',
    recommendedShiftId: 'delivery',
    recommendedQuickGigId: 'neighborhood_clean',
    traitsLabel: 'Livros & Organização',
  },
  laboratorio: {
    emoji: '🔬',
    title: 'Laboratório & Área Tech',
    subtitle: 'Duas trilhas: Ciência/Pesquisa (Mini Lab) ou Área Tech (PC & Apps)',
    recommendedShiftId: 'freelancer',
    recommendedQuickGigId: 'digital_freelance',
    traitsLabel: 'Ciência & Tech',
  },
};

export const CITY_HOUSES: CityHouse[] = [
  {
    id: 'house-1',
    number: 'Nº 101',
    label: 'Sua Casa',
    isPlayerHouse: true,
    ownerType: 'player',
    sizeVariant: 'sobrado',
    sizeLabel: 'Sua Residência',
    maxCapacity: 2,
    roofColor: '#C2410C',
    facadeColor: '#FEF3C7',
    trimColor: '#92400E',
    x: 130,
    y: 120,
    doorX: 130,
    doorY: 184,
    hint: 'Voltar para o quintal e cômodos da sua casa.',
  },
  {
    id: 'house-2',
    number: 'Nº 103',
    label: 'Casa da Colina',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'terrea',
    sizeLabel: 'Casa Térrea (1 pet)',
    maxCapacity: 1,
    roofColor: '#0284C7',
    facadeColor: '#F8FAFC',
    trimColor: '#0369A1',
    x: 270,
    y: 120,
    doorX: 270,
    doorY: 184,
    hint: 'Residência térrea aconchegante com jardim florido na frente.',
  },
  {
    id: 'house-3',
    number: 'Nº 105',
    label: 'Sobrado do Jardim',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'sobrado',
    sizeLabel: 'Sobrado Médio (até 2 pets)',
    maxCapacity: 2,
    roofColor: '#059669',
    facadeColor: '#ECFDF5',
    trimColor: '#065F46',
    x: 410,
    y: 120,
    doorX: 410,
    doorY: 184,
    hint: 'Sobrado espaçoso com cheirinho de café e bolo saindo pela janela.',
  },
  {
    id: 'house-4',
    number: 'Nº 107',
    label: 'Chalé das Flores',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'terrea',
    sizeLabel: 'Casa Térrea (1 pet)',
    maxCapacity: 1,
    roofColor: '#DB2777',
    facadeColor: '#FDF2F8',
    trimColor: '#9D174D',
    x: 550,
    y: 120,
    doorX: 550,
    doorY: 184,
    hint: 'Varanda acolhedora cheia de vasinhos coloridos.',
  },
  {
    id: 'house-5',
    number: 'Nº 109',
    label: 'Mansão Bela Vista',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'mansao',
    sizeLabel: 'Casa Grande (até 3 pets)',
    maxCapacity: 3,
    roofColor: '#6D28D9',
    facadeColor: '#F5F3FF',
    trimColor: '#4C1D95',
    x: 690,
    y: 120,
    doorX: 690,
    doorY: 184,
    hint: 'Casarão espaçoso na esquina da alameda norte.',
  },
  {
    id: 'house-6',
    number: 'Nº 102',
    label: 'Casinha da Alameda',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'terrea',
    sizeLabel: 'Casa Térrea (1 pet)',
    maxCapacity: 1,
    roofColor: '#D97706',
    facadeColor: '#FFFBEB',
    trimColor: '#92400E',
    x: 130,
    y: 440,
    doorX: 130,
    doorY: 378,
    hint: 'Casa térrea acolhedora de frente para a avenida principal.',
  },
  {
    id: 'house-7',
    number: 'Nº 104',
    label: 'Sobrado da Praça',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'sobrado',
    sizeLabel: 'Sobrado Médio (até 2 pets)',
    maxCapacity: 2,
    roofColor: '#0D9488',
    facadeColor: '#F0FDFA',
    trimColor: '#115E59',
    x: 270,
    y: 440,
    doorX: 270,
    doorY: 378,
    hint: 'Sobrado de dois andares com quintal ensolarado.',
  },
  {
    id: 'house-8',
    number: 'Nº 106',
    label: 'Casarão do Sol',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'mansao',
    sizeLabel: 'Casa Grande (até 3 pets)',
    maxCapacity: 3,
    roofColor: '#E11D48',
    facadeColor: '#FFF1F2',
    trimColor: '#9F1239',
    x: 410,
    y: 440,
    doorX: 410,
    doorY: 378,
    hint: 'Residência ampla preparada para receber até 3 moradores.',
  },
  {
    id: 'house-9',
    number: 'Nº 108',
    label: 'Casa Amigo #1',
    isPlayerHouse: false,
    ownerType: 'friend_slot',
    friendSlotIndex: 1,
    sizeVariant: 'sobrado',
    sizeLabel: 'Sobrado Médio (até 2 pets)',
    maxCapacity: 2,
    roofColor: '#4F46E5',
    facadeColor: '#EEF2FF',
    trimColor: '#312E81',
    x: 550,
    y: 440,
    doorX: 550,
    doorY: 378,
    hint: 'Lote reservado para visitar amigos e bots vizinhos.',
  },
  {
    id: 'house-10',
    number: 'Nº 110',
    label: 'Casa Amigo #2',
    isPlayerHouse: false,
    ownerType: 'friend_slot',
    friendSlotIndex: 2,
    sizeVariant: 'terrea',
    sizeLabel: 'Casa Térrea (1 pet)',
    maxCapacity: 1,
    roofColor: '#EA580C',
    facadeColor: '#FFF7ED',
    trimColor: '#9A3412',
    x: 690,
    y: 440,
    doorX: 690,
    doorY: 378,
    hint: 'Lote reservado para visitar amigos e bots vizinhos.',
  },
];

export const CITY_LANDMARKS: CityLandmark[] = [
  {
    id: 'mercado',
    emoji: '🛒',
    title: 'Mercadinho do Bairro',
    shortTitle: 'Mercadinho',
    subtitle: 'Comidas, Ingredientes, Sementes & Carreira Comercial',
    x: 118,
    y: 278,
    doorX: 118,
    doorY: 326,
    accentColor: '#16A34A',
    roofColor: '#15803D',
    facadeColor: '#F0FDF4',
    quickGigId: 'express_sort',
    workContext: 'mercado',
  },
  {
    id: 'cafeteria',
    emoji: '☕',
    title: 'Cafeteria da Esquina',
    shortTitle: 'Cafeteria',
    subtitle: 'Bebidas, Lanches & Janela Especial às 18h',
    x: 222,
    y: 278,
    doorX: 222,
    doorY: 326,
    accentColor: '#92400E',
    roofColor: '#78350F',
    facadeColor: '#FFFBEB',
  },
  {
    id: 'loja_moveis',
    emoji: '🛋️',
    title: 'Loja de Móveis & Ferramentas',
    shortTitle: 'Móveis & Kits',
    subtitle: 'Móveis, Mini Lab, Reformas e Kits de Horta/Pesca',
    x: 328,
    y: 278,
    doorX: 328,
    doorY: 326,
    accentColor: '#D97706',
    roofColor: '#B45309',
    facadeColor: '#FFFBEB',
  },
  {
    id: 'parque',
    emoji: '🌳',
    title: 'Parque Municipal',
    shortTitle: 'Parque',
    subtitle: 'Passear, descansar nos bancos, lago e ponte',
    x: 462,
    y: 278,
    doorX: 462,
    doorY: 326,
    accentColor: '#10B981',
    roofColor: '#047857',
    facadeColor: '#D1FAE5',
  },
  {
    id: 'loja_instrumentos',
    emoji: '🎸',
    title: 'Loja de Instrumentos & Música',
    shortTitle: 'Instrumentos',
    subtitle: 'Catálogo Musical & Carreira Musical',
    x: 594,
    y: 278,
    doorX: 594,
    doorY: 326,
    accentColor: '#EA580C',
    roofColor: '#9A3412',
    facadeColor: '#FFF7ED',
    workContext: 'loja_instrumentos',
  },
  {
    id: 'prefeitura',
    emoji: '🏛️',
    title: 'Prefeitura Municipal',
    shortTitle: 'Prefeitura',
    subtitle: 'Atendimento Público & Carreira Administrativa',
    x: 706,
    y: 278,
    doorX: 706,
    doorY: 326,
    accentColor: '#0284C7',
    roofColor: '#0369A1',
    facadeColor: '#F0F9FF',
    quickGigId: 'neighborhood_clean',
    workContext: 'prefeitura',
  },
  {
    id: 'laboratorio',
    emoji: '🔬',
    title: 'Laboratório & Área Tech',
    shortTitle: 'Lab & Tech',
    subtitle: 'Carreira Ciência/Pesquisa ou Área Tech',
    x: 822,
    y: 278,
    doorX: 822,
    doorY: 326,
    accentColor: '#7C3AED',
    roofColor: '#5B21B6',
    facadeColor: '#F5F3FF',
    quickGigId: 'digital_freelance',
    workContext: 'laboratorio',
  },
];
