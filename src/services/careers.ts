import type {
  CafeteriaAttendantSlot,
  CafeteriaMenuItem,
  CareerHubId,
  CareerProgressState,
  CareerRequirementCheck,
  CareerTrackEvaluation,
  InstrumentFamily,
  LaboratorioPathId,
  WorkGig,
} from '../types/game';
import { countCompletedBooks } from './booksAndAchievements';
import type { BookProgressEntry, PetSkills } from '../types/game';
import { getSkillProgress } from './skillsAndCrafting';

export const CAREERS_STORAGE_KEY = 'cantinho_pet_careers_v1';
export const CAFETERIA_ATTENDANTS_STORAGE_KEY = 'cantinho_pet_cafeteria_attendants_v1';

// 18:00 special window: 7 real minutes (18:00:00 - 18:06:59), discrete indicator without flashy timer
export const CAFETERIA_OPEN_HOUR = 18;
export const CAFETERIA_WINDOW_MINUTES = 7;

export function isCafeteriaEventOpen(nowMs: number = Date.now()): boolean {
  const d = new Date(nowMs);
  return d.getHours() === CAFETERIA_OPEN_HOUR && d.getMinutes() < CAFETERIA_WINDOW_MINUTES;
}

export const CAFETERIA_MENU_ITEMS: ReadonlyArray<CafeteriaMenuItem> = [
  {
    id: 'cafeteria_cappuccino',
    name: 'Cappuccino Cremoso',
    emoji: '☕',
    price: 22,
    hungerGain: 10,
    energyGain: 16,
    mentalGain: 14,
    inspirationGain: 8,
    affinityGain: 2,
    description: 'Espuma quentinha das 18h que desperta a mente e anima o fim de tarde.',
  },
  {
    id: 'cafeteria_croissant',
    name: 'Croissant de Manteiga',
    emoji: '🥐',
    price: 28,
    hungerGain: 28,
    energyGain: 6,
    mentalGain: 10,
    inspirationGain: 4,
    affinityGain: 2,
    description: 'Massa folhada saída do forno na janela especial da Cafeteria.',
  },
  {
    id: 'cafeteria_matcha_latte',
    name: 'Chá Matcha Relax',
    emoji: '🍵',
    price: 30,
    hungerGain: 8,
    energyGain: 12,
    mentalGain: 20,
    inspirationGain: 12,
    affinityGain: 3,
    description: 'Bebida artesanal que clareia as ideias para arte, estudos e pesquisa.',
  },
  {
    id: 'cafeteria_chocolate_cake',
    name: 'Bolo de Chocolate Especial',
    emoji: '🍰',
    price: 36,
    hungerGain: 32,
    energyGain: 10,
    mentalGain: 22,
    inspirationGain: 14,
    affinityGain: 4,
    description: 'Fatia especial servida apenas na abertura das 18h na Cafeteria.',
  },
];

export function createInitialCafeteriaAttendants(): [
  CafeteriaAttendantSlot,
  CafeteriaAttendantSlot,
  CafeteriaAttendantSlot,
] {
  return [
    {
      slotIndex: 1,
      shiftLabel: 'Turno A · Abertura 18h',
      residentId: null,
      residentName: null,
      reservedForPhase2B: true,
    },
    {
      slotIndex: 2,
      shiftLabel: 'Turno B · Barista Convidado',
      residentId: null,
      residentName: null,
      reservedForPhase2B: true,
    },
    {
      slotIndex: 3,
      shiftLabel: 'Turno C · Rodízio Noturno',
      residentId: null,
      residentName: null,
      reservedForPhase2B: true,
    },
  ];
}

export function sanitizeCafeteriaAttendants(
  raw: unknown
): [CafeteriaAttendantSlot, CafeteriaAttendantSlot, CafeteriaAttendantSlot] {
  const base = createInitialCafeteriaAttendants();
  if (!Array.isArray(raw)) return base;
  return base.map((slot, idx) => {
    const incoming = raw[idx];
    if (!incoming || typeof incoming !== 'object') return slot;
    const rec = incoming as Partial<CafeteriaAttendantSlot>;
    return {
      ...slot,
      residentId: typeof rec.residentId === 'string' ? rec.residentId : null,
      residentName: typeof rec.residentName === 'string' ? rec.residentName : null,
      reservedForPhase2B:
        typeof rec.reservedForPhase2B === 'boolean'
          ? rec.reservedForPhase2B
          : slot.reservedForPhase2B,
    };
  }) as [CafeteriaAttendantSlot, CafeteriaAttendantSlot, CafeteriaAttendantSlot];
}

// ============================================================================
// INSTRUMENT MASTERY PER FAMILY (1..5)
// ============================================================================

const INSTRUMENT_LEVEL_THRESHOLDS = [0, 30, 85, 175, 300] as const;

export function getInstrumentMasteryLevel(xp: number): 1 | 2 | 3 | 4 | 5 {
  const safe = Math.max(0, Number.isFinite(xp) ? xp : 0);
  if (safe >= INSTRUMENT_LEVEL_THRESHOLDS[4]) return 5;
  if (safe >= INSTRUMENT_LEVEL_THRESHOLDS[3]) return 4;
  if (safe >= INSTRUMENT_LEVEL_THRESHOLDS[2]) return 3;
  if (safe >= INSTRUMENT_LEVEL_THRESHOLDS[1]) return 2;
  return 1;
}

export function getInstrumentMasteryProgress(xp: number): {
  level: 1 | 2 | 3 | 4 | 5;
  xp: number;
  nextThreshold: number | null;
  pct: number;
} {
  const safe = Math.max(0, Number.isFinite(xp) ? xp : 0);
  const level = getInstrumentMasteryLevel(safe);
  if (level >= 5) {
    return { level: 5, xp: safe, nextThreshold: null, pct: 100 };
  }
  const thresholds: readonly number[] = INSTRUMENT_LEVEL_THRESHOLDS;
  const prev = thresholds[level - 1] ?? 0;
  const next = thresholds[level] ?? null;
  if (next === null) {
    return { level, xp: safe, nextThreshold: null, pct: 100 };
  }
  const pct = Math.max(0, Math.min(100, Math.round(((safe - prev) / (next - prev)) * 100)));
  return { level, xp: safe, nextThreshold: next, pct };
}

export const INSTRUMENT_FAMILY_LABELS: Record<InstrumentFamily, { name: string; emoji: string }> = {
  guitar: { name: 'Cordas (Violão/Guitarra)', emoji: '🎸' },
  keyboard: { name: 'Teclas (Teclado/Piano)', emoji: '🎹' },
  drums: { name: 'Percussão (Bateria)', emoji: '🥁' },
};

// ============================================================================
// PHASE 2A CAREER TRACKS (Free Level 1 Entry + Staggered Level 2 & 3+ Gates)
// ============================================================================

export interface CareerTrackDefinition {
  id: CareerHubId;
  venueTitle: string;
  trackLabel: string;
  emoji: string;
  accentColor: string;
  description: string;
  levelTitles: [string, string, string, string, string];
  xpThresholds: [number, number, number, number, number];
  shifts: WorkGig[];
}

export const CAREER_TRACK_DEFINITIONS: Record<CareerHubId, CareerTrackDefinition> = {
  mercado: {
    id: 'mercado',
    venueTitle: 'Mercadinho do Bairro',
    trackLabel: 'Comércio & Atendimento',
    emoji: '🛒',
    accentColor: '#15803D',
    description:
      'Entrada livre no Nível 1. Suba de cargo completando turnos e praticando Culinária na cozinha de casa.',
    levelTitles: [
      'Ajudante de Balcão',
      'Atendente de Caixa',
      'Chef de Rotisseria',
      'Gerente de Loja',
      'Diretor Comercial',
    ],
    xpThresholds: [0, 75, 210, 420, 720],
    shifts: [
      {
        id: 'mercado_2h',
        title: 'Reposição Matinal (Mercadinho)',
        shiftHours: 2,
        durationSec: 120,
        rewardCoins: 65,
        xpReward: 40,
        energyCost: 18,
        mentalCost: 14,
        healthDelta: 0,
        traitBoost: 'trabalhador',
        careerTrack: 'mercado',
        requiredLevel: 1,
      },
      {
        id: 'mercado_4h',
        title: 'Caixa & Rotisseria (Mercadinho)',
        shiftHours: 4,
        durationSec: 240,
        rewardCoins: 140,
        xpReward: 90,
        energyCost: 34,
        mentalCost: 26,
        healthDelta: -1,
        traitBoost: 'carinhoso',
        careerTrack: 'mercado',
        requiredLevel: 1,
      },
      {
        id: 'mercado_6h',
        title: 'Supervisão do Mercadinho',
        shiftHours: 6,
        durationSec: 360,
        rewardCoins: 230,
        xpReward: 145,
        energyCost: 50,
        mentalCost: 38,
        healthDelta: -2,
        traitBoost: 'trabalhador',
        careerTrack: 'mercado',
        requiredLevel: 2,
      },
    ],
  },
  loja_instrumentos: {
    id: 'loja_instrumentos',
    venueTitle: 'Loja de Instrumentos',
    trackLabel: 'Carreira Musical',
    emoji: '🎸',
    accentColor: '#9333EA',
    description:
      'Entrada livre no Nível 1. Para subir ao Nível 2 e 3+, domine os instrumentos comprados na loja!',
    levelTitles: [
      'Afinador Aprendiz',
      'Músico Demonstrador',
      'Arranjador do Palco',
      'Maestro Residente',
      'Lenda da Música',
    ],
    xpThresholds: [0, 80, 220, 450, 760],
    shifts: [
      {
        id: 'musica_2h',
        title: 'Afinação & Balcão Musical',
        shiftHours: 2,
        durationSec: 120,
        rewardCoins: 70,
        xpReward: 45,
        energyCost: 18,
        mentalCost: 14,
        healthDelta: 0,
        traitBoost: 'artistico',
        careerTrack: 'loja_instrumentos',
        requiredLevel: 1,
      },
      {
        id: 'musica_4h',
        title: 'Pocket Show na Loja de Instrumentos',
        shiftHours: 4,
        durationSec: 240,
        rewardCoins: 155,
        xpReward: 95,
        energyCost: 35,
        mentalCost: 28,
        healthDelta: 0,
        traitBoost: 'artistico',
        careerTrack: 'loja_instrumentos',
        requiredLevel: 1,
      },
      {
        id: 'musica_6h',
        title: 'Regência & Arranjos Musicais',
        shiftHours: 6,
        durationSec: 360,
        rewardCoins: 255,
        xpReward: 160,
        energyCost: 50,
        mentalCost: 38,
        healthDelta: -1,
        traitBoost: 'artistico',
        careerTrack: 'loja_instrumentos',
        requiredLevel: 2,
      },
    ],
  },
  prefeitura: {
    id: 'prefeitura',
    venueTitle: 'Prefeitura Municipal',
    trackLabel: 'Carreira Administrativa',
    emoji: '🏛️',
    accentColor: '#0284C7',
    description:
      'Entrada livre no Nível 1. Promoções exigem concluir livros na estante de casa.',
    levelTitles: [
      'Estagiário de Protocolo',
      'Assistente Administrativo',
      'Analista Público',
      'Secretário do Bairro',
      'Gestor Municipal',
    ],
    xpThresholds: [0, 80, 220, 450, 760],
    shifts: [
      {
        id: 'prefeitura_2h',
        title: 'Protocolo & Atendimento Cívico',
        shiftHours: 2,
        durationSec: 120,
        rewardCoins: 72,
        xpReward: 45,
        energyCost: 18,
        mentalCost: 16,
        healthDelta: 0,
        traitBoost: 'carinhoso',
        careerTrack: 'prefeitura',
        requiredLevel: 1,
      },
      {
        id: 'prefeitura_4h',
        title: 'Planejamento Urbano (Prefeitura)',
        shiftHours: 4,
        durationSec: 240,
        rewardCoins: 158,
        xpReward: 95,
        energyCost: 35,
        mentalCost: 30,
        healthDelta: 0,
        traitBoost: 'filosofo',
        careerTrack: 'prefeitura',
        requiredLevel: 1,
      },
      {
        id: 'prefeitura_6h',
        title: 'Coordenação da Prefeitura',
        shiftHours: 6,
        durationSec: 360,
        rewardCoins: 260,
        xpReward: 160,
        energyCost: 52,
        mentalCost: 42,
        healthDelta: -2,
        traitBoost: 'trabalhador',
        careerTrack: 'prefeitura',
        requiredLevel: 2,
      },
    ],
  },
  laboratorio_ciencia: {
    id: 'laboratorio_ciencia',
    venueTitle: 'Laboratório & Área Tech',
    trackLabel: 'Ciência & Pesquisa',
    emoji: '🔬',
    accentColor: '#0D9488',
    description:
      'Entrada livre no Nível 1. Promoções exigem ter o Mini Laboratório de Pesquisa em casa e concluir pesquisas científicas.',
    levelTitles: [
      'Auxiliar de Bancada',
      'Pesquisador Júnior',
      'Cientista do Bairro',
      'Diretor de Pesquisa',
      'Mestre da Ciência',
    ],
    xpThresholds: [0, 85, 230, 460, 780],
    shifts: [
      {
        id: 'lab_ciencia_2h',
        title: 'Coleta de Amostras (Ciência)',
        shiftHours: 2,
        durationSec: 120,
        rewardCoins: 75,
        xpReward: 48,
        energyCost: 20,
        mentalCost: 18,
        healthDelta: 0,
        traitBoost: 'curioso',
        careerTrack: 'laboratorio_ciencia',
        requiredLevel: 1,
      },
      {
        id: 'lab_ciencia_4h',
        title: 'Ensaios no Laboratório Central',
        shiftHours: 4,
        durationSec: 240,
        rewardCoins: 165,
        xpReward: 100,
        energyCost: 36,
        mentalCost: 32,
        healthDelta: -1,
        traitBoost: 'nerd',
        careerTrack: 'laboratorio_ciencia',
        requiredLevel: 1,
      },
      {
        id: 'lab_ciencia_6h',
        title: 'Pesquisa Avançada & Descobertas',
        shiftHours: 6,
        durationSec: 360,
        rewardCoins: 275,
        xpReward: 170,
        energyCost: 52,
        mentalCost: 45,
        healthDelta: -2,
        traitBoost: 'curioso',
        careerTrack: 'laboratorio_ciencia',
        requiredLevel: 2,
      },
    ],
  },
  laboratorio_tech: {
    id: 'laboratorio_tech',
    venueTitle: 'Laboratório & Área Tech',
    trackLabel: 'Área Tech & Software',
    emoji: '💻',
    accentColor: '#4F46E5',
    description:
      'Entrada livre no Nível 1. Promoções exigem ter um PC em casa e desenvolver apps/projetos tech.',
    levelTitles: [
      'Suporte Tech Nível 1',
      'Desenvolvedor de Apps',
      'Engenheiro de Sistemas',
      'Arquiteto Tech',
      'Líder de Inovação',
    ],
    xpThresholds: [0, 85, 230, 460, 780],
    shifts: [
      {
        id: 'lab_tech_2h',
        title: 'Manutenção & Scripts (Tech)',
        shiftHours: 2,
        durationSec: 120,
        rewardCoins: 76,
        xpReward: 48,
        energyCost: 18,
        mentalCost: 20,
        healthDelta: 0,
        traitBoost: 'nerd',
        careerTrack: 'laboratorio_tech',
        requiredLevel: 1,
      },
      {
        id: 'lab_tech_4h',
        title: 'Sprint de Desenvolvimento de App',
        shiftHours: 4,
        durationSec: 240,
        rewardCoins: 168,
        xpReward: 102,
        energyCost: 34,
        mentalCost: 34,
        healthDelta: -1,
        traitBoost: 'nerd',
        careerTrack: 'laboratorio_tech',
        requiredLevel: 1,
      },
      {
        id: 'lab_tech_6h',
        title: 'Arquitetura de Sistemas (Tech)',
        shiftHours: 6,
        durationSec: 360,
        rewardCoins: 280,
        xpReward: 175,
        energyCost: 48,
        mentalCost: 46,
        healthDelta: -2,
        traitBoost: 'nerd',
        careerTrack: 'laboratorio_tech',
        requiredLevel: 2,
      },
    ],
  },
};

export function createInitialCareerProgress(): CareerProgressState {
  return {
    version: 1,
    tracks: {
      mercado: { level: 1, xp: 0, shiftsCompleted: 0 },
      loja_instrumentos: { level: 1, xp: 0, shiftsCompleted: 0 },
      prefeitura: { level: 1, xp: 0, shiftsCompleted: 0 },
      laboratorio_ciencia: { level: 1, xp: 0, shiftsCompleted: 0 },
      laboratorio_tech: { level: 1, xp: 0, shiftsCompleted: 0 },
    },
    laboratorioPath: 'ciencia',
    instrumentMasteryXp: {
      guitar: 0,
      keyboard: 0,
      drums: 0,
    },
    scienceResearchCount: 0,
    techProjectCount: 0,
  };
}

export function sanitizeCareerProgress(raw: unknown): CareerProgressState {
  const base = createInitialCareerProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<CareerProgressState>;

  const sanitizeTrack = (id: CareerHubId) => {
    const incoming = obj.tracks?.[id];
    const lvl = incoming?.level;
    return {
      level: (lvl === 1 || lvl === 2 || lvl === 3 || lvl === 4 || lvl === 5 ? lvl : 1) as
        | 1
        | 2
        | 3
        | 4
        | 5,
      xp: typeof incoming?.xp === 'number' && Number.isFinite(incoming.xp) ? Math.max(0, Math.round(incoming.xp)) : 0,
      shiftsCompleted:
        typeof incoming?.shiftsCompleted === 'number' && Number.isFinite(incoming.shiftsCompleted)
          ? Math.max(0, Math.round(incoming.shiftsCompleted))
          : 0,
    };
  };

  const laboratorioPath: LaboratorioPathId = obj.laboratorioPath === 'tech' ? 'tech' : 'ciencia';

  return {
    version: 1,
    tracks: {
      mercado: sanitizeTrack('mercado'),
      loja_instrumentos: sanitizeTrack('loja_instrumentos'),
      prefeitura: sanitizeTrack('prefeitura'),
      laboratorio_ciencia: sanitizeTrack('laboratorio_ciencia'),
      laboratorio_tech: sanitizeTrack('laboratorio_tech'),
    },
    laboratorioPath,
    instrumentMasteryXp: {
      guitar: Math.max(0, Math.round(obj.instrumentMasteryXp?.guitar ?? 0)),
      keyboard: Math.max(0, Math.round(obj.instrumentMasteryXp?.keyboard ?? 0)),
      drums: Math.max(0, Math.round(obj.instrumentMasteryXp?.drums ?? 0)),
    },
    scienceResearchCount: Math.max(0, Math.round(obj.scienceResearchCount ?? 0)),
    techProjectCount: Math.max(0, Math.round(obj.techProjectCount ?? 0)),
  };
}

export function loadStoredCareerProgress(): CareerProgressState {
  try {
    const raw = localStorage.getItem(CAREERS_STORAGE_KEY);
    if (!raw) return createInitialCareerProgress();
    return sanitizeCareerProgress(JSON.parse(raw));
  } catch {
    return createInitialCareerProgress();
  }
}

export function persistCareerProgress(state: CareerProgressState): void {
  try {
    localStorage.setItem(CAREERS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export interface CareerEvaluationContext {
  careerProgress: CareerProgressState;
  bookProgress: Record<string, BookProgressEntry>;
  skills: PetSkills;
  hasComputer: boolean;
  hasMiniLab: boolean;
  hasBookshelf: boolean;
  totalWorkShifts: number;
}

export function evaluateCareerTrack(
  trackId: CareerHubId,
  ctx: CareerEvaluationContext
): CareerTrackEvaluation {
  const def = CAREER_TRACK_DEFINITIONS[trackId];
  const state = ctx.careerProgress.tracks[trackId];
  const currentLevel = state.level;
  const nextLevel = currentLevel >= 5 ? null : ((currentLevel + 1) as 2 | 3 | 4 | 5);
  const xpRequiredForNext = nextLevel ? def.xpThresholds[nextLevel - 1] : null;
  const completedBooks = countCompletedBooks(ctx.bookProgress);
  const cookingLevel = getSkillProgress(ctx.skills.culinaria).level;

  const instLevels = [
    getInstrumentMasteryLevel(ctx.careerProgress.instrumentMasteryXp.guitar),
    getInstrumentMasteryLevel(ctx.careerProgress.instrumentMasteryXp.keyboard),
    getInstrumentMasteryLevel(ctx.careerProgress.instrumentMasteryXp.drums),
  ];
  const countInstAtLeast = (target: number) => instLevels.filter((lvl) => lvl >= target).length;

  const requirementsForNext: CareerRequirementCheck[] = [];

  if (nextLevel) {
    if (xpRequiredForNext !== null) {
      requirementsForNext.push({
        id: 'xp',
        label: 'Experiência no cargo',
        currentText: `${state.xp}/${xpRequiredForNext} XP`,
        met: state.xp >= xpRequiredForNext,
      });
    }

    if (trackId === 'loja_instrumentos') {
      if (nextLevel === 2) {
        requirementsForNext.push({
          id: 'inst_2',
          label: '1 instrumento no Nível 3+',
          currentText: `${countInstAtLeast(3)}/1 (Máx Nv.${Math.max(...instLevels)})`,
          met: countInstAtLeast(3) >= 1,
        });
      } else if (nextLevel === 3) {
        requirementsForNext.push({
          id: 'inst_3a',
          label: '2 instrumentos no Nível 3+',
          currentText: `${countInstAtLeast(3)}/2`,
          met: countInstAtLeast(3) >= 2,
        });
        requirementsForNext.push({
          id: 'inst_3b',
          label: '1 instrumento no Nível 4+',
          currentText: `${countInstAtLeast(4)}/1`,
          met: countInstAtLeast(4) >= 1,
        });
      } else {
        const reqMaster = nextLevel === 4 ? 2 : 3;
        requirementsForNext.push({
          id: `inst_${nextLevel}`,
          label: `${reqMaster} instrumento(s) no Nível 4+`,
          currentText: `${countInstAtLeast(4)}/${reqMaster}`,
          met: countInstAtLeast(4) >= reqMaster,
        });
      }
    } else if (trackId === 'prefeitura') {
      const neededBooks = nextLevel === 2 ? 2 : nextLevel === 3 ? 5 : nextLevel === 4 ? 7 : 9;
      requirementsForNext.push({
        id: 'shelf',
        label: 'Estante de Livros em casa',
        currentText: ctx.hasBookshelf ? 'Possui' : 'Falta comprar',
        met: ctx.hasBookshelf,
      });
      requirementsForNext.push({
        id: 'books',
        label: `Concluir ${neededBooks} livro(s) na estante`,
        currentText: `${completedBooks}/${neededBooks} concluídos`,
        met: completedBooks >= neededBooks,
      });
    } else if (trackId === 'laboratorio_ciencia') {
      const neededResearch = nextLevel === 2 ? 2 : nextLevel === 3 ? 5 : nextLevel === 4 ? 8 : 12;
      requirementsForNext.push({
        id: 'mini_lab',
        label: 'Mini Laboratório de Pesquisa em casa',
        currentText: ctx.hasMiniLab ? 'Possui' : 'Compre na Loja',
        met: ctx.hasMiniLab,
      });
      requirementsForNext.push({
        id: 'science_research',
        label: `Realizar ${neededResearch} pesquisas científicas`,
        currentText: `${ctx.careerProgress.scienceResearchCount}/${neededResearch}`,
        met: ctx.careerProgress.scienceResearchCount >= neededResearch,
      });
    } else if (trackId === 'laboratorio_tech') {
      const neededProjects = nextLevel === 2 ? 2 : nextLevel === 3 ? 5 : nextLevel === 4 ? 8 : 12;
      requirementsForNext.push({
        id: 'pc',
        label: 'Computador em casa',
        currentText: ctx.hasComputer ? 'Possui' : 'Compre na Loja',
        met: ctx.hasComputer,
      });
      requirementsForNext.push({
        id: 'tech_projects',
        label: `Desenvolver ${neededProjects} app(s) / projeto(s) tech`,
        currentText: `${ctx.careerProgress.techProjectCount}/${neededProjects}`,
        met: ctx.careerProgress.techProjectCount >= neededProjects,
      });
    } else if (trackId === 'mercado') {
      const neededShifts = nextLevel === 2 ? 2 : nextLevel === 3 ? 4 : nextLevel === 4 ? 7 : 10;
      const neededCook = nextLevel === 2 ? 2 : nextLevel === 3 ? 3 : nextLevel === 4 ? 4 : 5;
      requirementsForNext.push({
        id: 'mercado_shifts',
        label: `Turnos no Mercadinho (${neededShifts})`,
        currentText: `${state.shiftsCompleted}/${neededShifts}`,
        met: state.shiftsCompleted >= neededShifts,
      });
      requirementsForNext.push({
        id: 'cooking_skill',
        label: `Habilidade Culinária Nv.${neededCook}+`,
        currentText: `Nv.${cookingLevel}/${neededCook}`,
        met: cookingLevel >= neededCook,
      });
    }
  }

  const canPromote =
    nextLevel !== null &&
    requirementsForNext.length > 0 &&
    requirementsForNext.every((req) => req.met);

  return {
    trackId,
    currentLevel,
    nextLevel,
    currentRoleTitle: def.levelTitles[currentLevel - 1],
    nextRoleTitle: nextLevel ? def.levelTitles[nextLevel - 1] : null,
    xp: state.xp,
    xpRequiredForNext,
    shiftsCompleted: state.shiftsCompleted,
    requirementsForNext,
    canPromote,
  };
}
