import React, { useEffect, useState } from 'react';
import { Award, Briefcase, Frame, Heart, Home, Palette, Pencil, Star, X } from 'lucide-react';
import type {
  AccessoryStyle,
  CareerProgressState,
  HappinessRewardId,
  HouseComfortSummary,
  InitialTemperament,
  InstrumentFamily,
  PetAppearance,
  PetCreatorTraitId,
  PetGender,
  PetMemoryEngineState,
  PetPersonalityCounters,
  PetSkills,
  PetTraits,
  ShortTermMemoryItem,
  TraitKey,
} from '../types/game';
import { MEMORY_CATEGORY_META } from '../services/curiosityMemory';
import { MEMORY_FACT_CATEGORY_META } from '../services/petMemoryEngine';
import {
  CAREER_TRACK_DEFINITIONS,
  getInstrumentMasteryProgress,
  INSTRUMENT_FAMILY_LABELS,
} from '../services/careers';
import {
  getAcquiredPersonalityTraits,
  getCreatorTraitLabels,
  getEvolutionLabel,
  getGenderLabel,
  getPetAgeLabel,
  getTemperamentLabel,
} from '../services/petPersonality';
import { getCareerLevelInfo, HAPPINESS_REWARDS } from '../services/lifeSystems';
import { getSkillProgress, SKILL_META } from '../services/skillsAndCrafting';
import { ACCESSORY_LABELS } from '../world/mapData';
import { PetPortrait } from './PetPortrait';
import { useMenuOpenGuard } from '../hooks/useMenuOpenGuard';

interface PetProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  petName: string;
  onChangePetName: (newName: string) => void;
  appearance: PetAppearance;
  gender: PetGender;
  age?: number;
  initialTemperament: InitialTemperament;
  petTypeLabel?: string;
  creatorTraits?: PetCreatorTraitId[];
  mood: string;
  affinity: number;
  inspiration: number;
  houseComfort?: HouseComfortSummary;
  traits: PetTraits;
  personalityCounters?: PetPersonalityCounters;
  skills: PetSkills;
  careerXp: number;
  workCount: number;
  happinessPoints: number;
  unlockedHappinessRewards: HappinessRewardId[];
  onRedeemHappinessReward: (id: HappinessRewardId) => void;
  equippedAccessory: AccessoryStyle;
  unlockedAccessories: AccessoryStyle[];
  onSelectAccessory: (acc: AccessoryStyle) => void;
  galleryTotalCount: number;
  hasUnreadGallery: boolean;
  onOpenGallery: () => void;
  completedBooksCount?: number;
  achievementsUnlockedCount?: number;
  achievementsTotalCount?: number;
  onOpenAchievements?: () => void;
  shortTermMemories?: ShortTermMemoryItem[];
  petMemoryEngine?: PetMemoryEngineState;
  careerProgress?: CareerProgressState;
}

const TRAIT_META: Array<{ key: TraitKey; label: string }> = [
  { key: 'curioso', label: 'Curioso' },
  { key: 'nerd', label: 'Nerd' },
  { key: 'filosofo', label: 'Filósofo' },
  { key: 'artistico', label: 'Artístico' },
  { key: 'carinhoso', label: 'Carinhoso' },
  { key: 'trabalhador', label: 'Trabalhador' },
  { key: 'preguicoso', label: 'Preguiçoso' },
  { key: 'competitivo', label: 'Competitivo' },
];

function getAffinityLabel(affinity: number): string {
  if (affinity >= 80) return 'Melhor Amigo';
  if (affinity >= 60) return 'Confiança Alta';
  if (affinity >= 40) return 'Amigável';
  return 'Emburrado';
}

export const PetProfileModal: React.FC<PetProfileModalProps> = ({
  isOpen,
  onClose,
  petName,
  onChangePetName,
  appearance,
  gender,
  age,
  initialTemperament,
  petTypeLabel,
  creatorTraits = [],
  mood,
  affinity,
  inspiration,
  houseComfort,
  traits,
  personalityCounters,
  skills,
  careerXp,
  workCount,
  happinessPoints,
  unlockedHappinessRewards,
  onRedeemHappinessReward,
  equippedAccessory,
  unlockedAccessories,
  onSelectAccessory,
  galleryTotalCount,
  hasUnreadGallery,
  onOpenGallery,
  completedBooksCount = 0,
  achievementsUnlockedCount = 0,
  achievementsTotalCount = 0,
  onOpenAchievements,
  shortTermMemories = [],
  petMemoryEngine,
  careerProgress,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(petName);
  const { guard } = useMenuOpenGuard(isOpen);

  useEffect(() => {
    setDraftName(petName);
    setEditingName(false);
  }, [petName, isOpen]);

  if (!isOpen) return null;

  const affinityRounded = Math.round(affinity);
  const inspirationRounded = Math.round(Math.max(0, Math.min(100, inspiration)));
  const career = getCareerLevelInfo(careerXp);
  const acquiredTraits = getAcquiredPersonalityTraits({
    traits,
    skills,
    personalityCounters,
    workCount,
    gender,
  });
  const unlockedAcquiredTraits = acquiredTraits.filter((t) => t.acquired);
  const developingTraits = acquiredTraits.filter((t) => !t.acquired);

  const commitName = () => {
    const cleaned = draftName.trim().slice(0, 24);
    if (cleaned.length > 0) {
      onChangePetName(cleaned);
    } else {
      setDraftName(petName);
    }
    setEditingName(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1B1612]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Perfil de ${petName}`}
      onClick={guard(onClose)}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Portrait + Name */}
        <div className="px-5 py-4 border-b border-[#E5DDD0] bg-[#F5EFE6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-[#EBF3E4] border border-[#DFD5C5] flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
              <PetPortrait
                appearance={appearance}
                size={60}
                scale={0.95}
                isGrumpy={affinityRounded < 26}
                isHappyEyes={affinityRounded >= 75}
              />
            </div>

            <div className="min-w-0">
              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    commitName();
                  }}
                >
                  <input
                    type="text"
                    value={draftName}
                    maxLength={24}
                    autoFocus
                    onChange={(e) => setDraftName(e.target.value)}
                    onBlur={commitName}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setDraftName(petName);
                        setEditingName(false);
                      }
                    }}
                    className="font-display font-bold text-base sm:text-lg text-[#2B2520] bg-white border border-amber-500 rounded-lg px-2 py-0.5 w-44 focus:outline-none"
                  />
                </form>
              ) : (
                <div className="flex items-center gap-1.5 min-w-0">
                  <h2 className="font-display font-bold text-lg text-[#2B2520] truncate">
                    {petName}
                  </h2>
                  <button
                    type="button"
                    onClick={guard(() => setEditingName(true))}
                    title="Renomear pet"
                    className="p-1 rounded-lg text-[#7A6E61] hover:text-[#2B2520] hover:bg-[#E5DDD0]/60 cursor-pointer shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <p className="text-xs text-[#6C6054] truncate">
                {getGenderLabel(gender)} · {getPetAgeLabel(age)} ·{' '}
                {petTypeLabel || getTemperamentLabel(initialTemperament)} · Humor: {mood}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            {onOpenAchievements && (
              <button
                type="button"
                onClick={guard(() => {
                  onClose();
                  onOpenAchievements();
                })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border whitespace-nowrap bg-amber-50 text-amber-950 border-amber-300 hover:bg-amber-100"
              >
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  Conquistas ({achievementsUnlockedCount}/{achievementsTotalCount})
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={guard(() => {
                onClose();
                onOpenGallery();
              })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border whitespace-nowrap ${
                hasUnreadGallery
                  ? 'bg-amber-600 text-white border-amber-700 hover:bg-amber-700'
                  : 'bg-white text-[#2B2520] border-[#DFD5C5] hover:bg-[#EFE8DC]'
              }`}
            >
              <Frame className="w-3.5 h-3.5" />
              <span>Galeria ({galleryTotalCount})</span>
            </button>

            <button
              type="button"
              onClick={guard(onClose)}
              aria-label="Fechar perfil"
              className="p-2 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/60 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Profile Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Affinity & Evolution */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold gap-2">
              <span className="inline-flex items-center gap-1.5 text-[#2B2520]">
                <Heart className="w-4 h-4 text-rose-600 shrink-0" />
                {getEvolutionLabel(affinityRounded, initialTemperament, gender)} ·{' '}
                {getAffinityLabel(affinityRounded)}
              </span>
              <span className="tabular-nums font-bold text-[#2B2520]">{affinityRounded}/100</span>
            </div>
            <div className="h-2 w-full bg-[#E5DDD0] rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.max(4, Math.min(100, affinityRounded))}%` }}
              />
            </div>
          </div>

          {/* Inspiration (moved from main HUD) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold gap-2">
              <span className="inline-flex items-center gap-1.5 text-[#2B2520]">
                <Palette className="w-4 h-4 text-amber-600 shrink-0" />
                Inspiração Criativa
              </span>
              <span className="tabular-nums font-bold text-[#2B2520]">
                {inspirationRounded}/100
              </span>
            </div>
            <div className="h-2 w-full bg-[#E5DDD0] rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.max(4, Math.min(100, inspirationRounded))}%` }}
              />
            </div>
          </div>

          {houseComfort && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold gap-2">
                <span className="inline-flex items-center gap-1.5 text-[#2B2520]">
                  <Home className="w-4 h-4 text-emerald-700 shrink-0" />
                  Aconchego da Casa · {houseComfort.label}
                </span>
                <span className="tabular-nums font-bold text-[#2B2520]">
                  {houseComfort.score}/100
                  {houseComfort.drainReductionPct > 0
                    ? ` (-${houseComfort.drainReductionPct}% queda)`
                    : ''}
                </span>
              </div>
              <div className="h-2 w-full bg-[#E5DDD0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(4, Math.min(100, houseComfort.score))}%` }}
                />
              </div>
            </div>
          )}

          {/* Traits & Acquired Personality */}
          <div className="pt-3 border-t border-[#E5DDD0] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#2B2520]">Personalidade &amp; Traços</h3>
              {unlockedAcquiredTraits.length > 0 && (
                <span className="text-[11px] font-semibold text-amber-800">
                  {unlockedAcquiredTraits.length} traço(s) adquirido(s)
                </span>
              )}
            </div>

            {creatorTraits.length > 0 && (
              <div className="rounded-xl bg-[#F5EFE6]/90 border border-[#DFD5C5] px-3 py-2 text-xs text-[#3D352E] space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#2B2520]">
                    {petTypeLabel || getTemperamentLabel(initialTemperament)}
                  </span>
                  <span className="text-[11px] font-semibold text-amber-800 tabular-nums">
                    {creatorTraits.length} traços de origem
                  </span>
                </div>
                <p className="text-[11px] text-[#5C5044] leading-relaxed">
                  {getCreatorTraitLabels(creatorTraits).join(' · ')}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#6C6054]">
                Traços adquiridos pelas suas ações (influenciam o tom das falas)
              </div>

              {unlockedAcquiredTraits.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {unlockedAcquiredTraits.map((trait) => (
                    <div
                      key={trait.id}
                      className={`rounded-xl px-3 py-2 border text-xs ${
                        trait.dominant
                          ? 'bg-amber-50 border-amber-300 text-[#2B2520]'
                          : 'bg-white border-[#E5DDD0] text-[#2B2520]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-bold">
                          {trait.emoji} {trait.label}
                        </span>
                        {trait.dominant && (
                          <span className="px-1.5 py-0.5 rounded-md bg-amber-600 text-white text-[10px] font-bold">
                            Dominante
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#5C5044] mt-0.5 leading-snug">
                        {trait.description}
                      </p>
                      <p className="text-[10px] text-[#7A6E61] mt-1">
                        Como desenvolver: {trait.hint}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-dashed border-[#DFD5C5] rounded-xl px-3 py-2 text-[11px] text-[#6C6054]">
                  Nenhum traço marcante consolidado ainda. Jogue minigames, veja TV, arrume a casa ou contemple o jardim para moldar a personalidade de {petName}.
                </div>
              )}

              {developingTraits.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {developingTraits.slice(0, 4).map((trait) => (
                    <span
                      key={trait.id}
                      title={trait.description}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F5EFE6] border border-[#E5DDD0] text-[10.5px] text-[#6C6054]"
                    >
                      <span>{trait.emoji}</span>
                      <span>{trait.label}</span>
                      <span className="text-[#9A8E80]">(em formação)</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {TRAIT_META.map((t) => (
                <div
                  key={t.key}
                  className="bg-white border border-[#E5DDD0] rounded-xl px-2.5 py-1.5 flex items-center justify-between"
                >
                  <span className="text-[#5C5044]">{t.label}</span>
                  <strong className="tabular-nums text-[#2B2520]">
                    {Math.round(traits[t.key])}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          {/* Skills Lv 1..10 */}
          <div className="pt-3 border-t border-[#E5DDD0] space-y-2.5">
            <h3 className="text-xs font-bold text-[#2B2520]">Habilidades do Pet (Nível 1–10)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SKILL_META.map((meta) => {
                const info = getSkillProgress(skills[meta.key]);
                return (
                  <div
                    key={meta.key}
                    className="bg-white border border-[#E5DDD0] rounded-xl px-3 py-2 space-y-1"
                    title={meta.description}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#2B2520] truncate">
                        {meta.emoji} {meta.label} ·{' '}
                        <span className="text-[#6C6054] font-normal">
                          Nv.{info.level} ({info.title})
                        </span>
                      </span>
                      <span className="tabular-nums text-[#5C5044] font-semibold shrink-0 ml-1">
                        {info.isMax ? 'Mestre' : `${info.currentLevelXp}/${info.requiredForNext}`}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#E5DDD0] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${meta.barColor}`}
                        style={{ width: `${info.progressPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Career & Happiness Rewards */}
          <div className="pt-3 border-t border-[#E5DDD0] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#2B2520]">
                <Briefcase className="w-3.5 h-3.5 text-amber-700" />
                Carreira: Nível {career.level} · {career.title}
              </span>
              <span className="tabular-nums text-[#6C6054]">
                {careerXp}
                {career.nextXp ? `/${career.nextXp} XP` : ' XP (Máx)'} · {workCount} turnos · 📚{' '}
                {completedBooksCount}/10 livros
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#2B2520]">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  Boosts de Felicidade Duradoura (-7 pts/hora)
                </span>
                <span className="tabular-nums font-bold text-amber-800">
                  {Math.floor(happinessPoints)} pts
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {HAPPINESS_REWARDS.map((r) => {
                  const active =
                    unlockedHappinessRewards.includes(r.id) ||
                    Math.floor(happinessPoints) >= r.cost;
                  return (
                    <div
                      key={r.id}
                      title={r.description}
                      className={`px-3 py-2 rounded-xl text-left border ${
                        active
                          ? 'bg-emerald-50 text-emerald-950 border-emerald-300'
                          : 'bg-white text-[#6C6054] border-[#DFD5C5] opacity-80'
                      }`}
                    >
                      <div className="text-xs font-bold flex items-center justify-between gap-1">
                        <span>
                          {r.emoji} {r.name}
                        </span>
                        <span className="tabular-nums text-[11px]">
                          {active ? 'Ativo ✓' : `≥ ${r.cost} pts`}
                        </span>
                      </div>
                      <p className="text-[10.5px] mt-0.5 leading-snug text-[#6C6054]">
                        {r.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Career Progress & Musical Instrument Mastery */}
          {careerProgress && (
            <div className="pt-3 border-t border-[#E5DDD0] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#2B2520]">
                  Carreiras da Cidade &amp; Domínio Musical
                </h3>
                <span className="text-[11px] text-[#6C6054] tabular-nums">
                  🔬 {careerProgress.scienceResearchCount} pesq. · 💻 {careerProgress.techProjectCount} tech
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['guitar', 'keyboard', 'drums'] as InstrumentFamily[]).map((fam) => {
                  const prog = getInstrumentMasteryProgress(careerProgress.instrumentMasteryXp[fam] ?? 0);
                  const famMeta = INSTRUMENT_FAMILY_LABELS[fam];
                  return (
                    <div
                      key={fam}
                      className="bg-white border border-[#E5DDD0] rounded-xl px-2.5 py-2 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-bold text-[#2B2520]">
                        <span>
                          {famMeta.emoji} {famMeta.name.split(' ')[0]}
                        </span>
                        <span className="tabular-nums text-orange-700">Nv.{prog.level}</span>
                      </div>
                      <div className="h-1.5 bg-[#EFE8DC] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full"
                          style={{ width: `${prog.pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {Object.values(CAREER_TRACK_DEFINITIONS).map((def) => {
                  const st = careerProgress.tracks[def.id];
                  return (
                    <div
                      key={def.id}
                      className="bg-white border border-[#E5DDD0] rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="font-semibold text-[#2B2520] truncate">
                        {def.emoji} {def.trackLabel}
                      </span>
                      <span className="font-bold text-amber-800 tabular-nums shrink-0">
                        Nv.{st?.level ?? 1} ({st?.shiftsCompleted ?? 0} turnos)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Structured Persistent Memory (petMemory + Style Cache + Categorized Bank) */}
          {petMemoryEngine && (
            <div className="pt-3 border-t border-[#E5DDD0] space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-xs font-bold text-[#2B2520]">
                  Memória Estruturada &amp; Motor Local (petMemory)
                </h3>
                <span className="text-[10.5px] text-[#6C6054] tabular-nums">
                  {petMemoryEngine.facts.length} fatos · {petMemoryEngine.styleCache.length} estilos em cache ·{' '}
                  {Object.values(petMemoryEngine.speechBank).reduce((sum, list) => sum + list.length, 0)} falas no banco
                </span>
              </div>
              {petMemoryEngine.facts.length === 0 ? (
                <div className="bg-white border border-dashed border-[#DFD5C5] rounded-xl px-3 py-2 text-[11px] text-[#6C6054]">
                  Preferências, conquistas, broncas e passeios de {petName} serão memorizados aqui automaticamente.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {petMemoryEngine.facts.slice(0, 6).map((fact) => {
                    const meta = MEMORY_FACT_CATEGORY_META[fact.category];
                    return (
                      <div
                        key={fact.id}
                        className="bg-white border border-[#E5DDD0] rounded-xl px-3 py-2 text-xs flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-[#2B2520]">
                            {meta.emoji} {meta.label}:{' '}
                          </span>
                          <span className="text-[#4A4036]">{fact.text}</span>
                        </div>
                        <span className="text-[10px] text-[#7A6E61] tabular-nums shrink-0">
                          {new Date(fact.createdAt).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Short-term Chained Memories ("Um Puxa o Outro") */}
          <div className="pt-3 border-t border-[#E5DDD0] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#2B2520]">
                Memórias Curtas &amp; Curiosidades (Um Puxa o Outro)
              </h3>
              <span className="text-[11px] text-[#6C6054] tabular-nums">
                {shortTermMemories.length} recente(s)
              </span>
            </div>
            {shortTermMemories.length === 0 ? (
              <div className="bg-white border border-dashed border-[#DFD5C5] rounded-xl px-3 py-2 text-[11px] text-[#6C6054]">
                Conforme {petName} observa plantas, comida, contas e a rotina da casa, suas lembranças vão se conectando aqui.
              </div>
            ) : (
              <div className="space-y-1.5">
                {shortTermMemories.slice(0, 4).map((mem) => {
                  const meta = MEMORY_CATEGORY_META[mem.category];
                  return (
                    <div
                      key={mem.id}
                      className="bg-white border border-[#E5DDD0] rounded-xl px-3 py-2 text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#2B2520]">
                          {meta.emoji} {meta.label}
                        </span>
                        <span className="text-[10.5px] text-[#7A6E61] tabular-nums">
                          {new Intl.DateTimeFormat('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          }).format(new Date(mem.createdAt))}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#4A4036] leading-snug">
                        {mem.observation}
                      </p>
                      <p className="text-[11px] text-amber-800 leading-snug">
                        ↳ Puxou interesse por: {mem.nextPullTopic}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Accessories Wardrobe */}
          <div className="pt-3 border-t border-[#E5DDD0] space-y-2">
            <h3 className="text-xs font-bold text-[#2B2520]">Guarda-roupa de Acessórios</h3>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['none', ...unlockedAccessories.filter((a) => a !== 'none')] as AccessoryStyle[]).map(
                (acc) => {
                  const active = equippedAccessory === acc;
                  return (
                    <button
                      key={acc}
                      type="button"
                      onClick={guard(() => onSelectAccessory(acc))}
                      className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                        active
                          ? 'bg-[#2B2520] text-[#FAF7F2] border-[#2B2520]'
                          : 'bg-white text-[#5C5044] border-[#DFD5C5] hover:bg-[#EFE8DC]'
                      }`}
                    >
                      {acc === 'none' ? 'Nenhum' : ACCESSORY_LABELS[acc]}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
