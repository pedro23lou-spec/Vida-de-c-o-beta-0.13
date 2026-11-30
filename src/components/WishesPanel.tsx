import React, { useState } from 'react';
import { CheckCircle2, Sparkles, Star, X } from 'lucide-react';
import type { DailyWish, HappinessRewardId } from '../types/game';
import { HAPPINESS_REWARDS } from '../services/lifeSystems';
import { useMenuOpenGuard } from '../hooks/useMenuOpenGuard';

interface WishesPanelProps {
  isOpen: boolean;
  onClose: () => void;
  wishes: DailyWish[];
  happinessPoints: number;
  unlockedRewards: HappinessRewardId[];
}

export const WishesPanel: React.FC<WishesPanelProps> = ({
  isOpen,
  onClose,
  wishes,
  happinessPoints,
  unlockedRewards,
}) => {
  const [showBoosts, setShowBoosts] = useState(false);
  const { guard } = useMenuOpenGuard(isOpen, 750);

  if (!isOpen) return null;

  const displayPoints = Math.floor(Math.max(0, happinessPoints));
  const nextReward = HAPPINESS_REWARDS.find((r) => displayPoints < r.cost);
  const barGoal = nextReward ? nextReward.cost : 600;
  const barPct = Math.min(100, Math.round((displayPoints / barGoal) * 100));
  const activeCount = HAPPINESS_REWARDS.filter(
    (r) => unlockedRewards.includes(r.id) || displayPoints >= r.cost
  ).length;

  return (
    <div
      className="fixed bottom-[126px] sm:bottom-[92px] left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-20px)] max-w-[340px] bg-[#FAF7F2]/98 backdrop-blur-md border border-[#DFD5C5] rounded-2xl shadow-2xl p-3.5 space-y-2.5"
      role="dialog"
      aria-label="Desejos do Dia e Felicidade Duradoura"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
          <h3 className="font-display font-bold text-xs text-[#2B2520] truncate">
            Desejos do Dia &amp; Felicidade
          </h3>
        </div>
        <button
          type="button"
          onClick={guard(onClose)}
          aria-label="Fechar desejos"
          className="p-1 rounded-lg text-[#6C6054] hover:text-[#2B2520] hover:bg-[#EFE8DC] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Barra de Felicidade Duradoura */}
      <div className="bg-white border border-[#E5DDD0] rounded-xl p-2.5 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <span className="text-[#5C5044]">Barra de Felicidade (-7 pts/h)</span>
          <span className="tabular-nums text-amber-800 font-bold">
            {displayPoints}
            {nextReward ? ` / ${nextReward.cost} pts` : ' pts'}
          </span>
        </div>
        <div className="h-2 w-full bg-[#EFE8DC] rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-500 rounded-full transition-all duration-300"
            style={{ width: `${Math.max(4, barPct)}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[10.5px] text-[#7A6E61] truncate">
            {nextReward
              ? `${activeCount}/3 ativos · Próx: ${nextReward.emoji} ${nextReward.name}`
              : '3/3 boosts ativos! Mantenha ≥ 600 pts'}
          </span>
          <button
            type="button"
            onClick={guard(() => setShowBoosts((prev) => !prev))}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-colors cursor-pointer shrink-0 ${
              activeCount > 0
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-[#EFE8DC] text-[#2B2520] hover:bg-[#E4DAC8]'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Boosts ({activeCount}/3)</span>
          </button>
        </div>
      </div>

      {showBoosts && (
        <div className="space-y-1.5 bg-amber-50/75 border border-amber-200 rounded-xl p-2">
          {HAPPINESS_REWARDS.map((reward) => {
            const isActive = unlockedRewards.includes(reward.id) || displayPoints >= reward.cost;
            return (
              <div
                key={reward.id}
                className={`rounded-lg px-2 py-1.5 border flex items-center justify-between gap-2 ${
                  isActive ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-[#E5DDD0]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#2B2520] truncate">
                    {reward.emoji} {reward.name}
                  </p>
                  <p className="text-[10px] text-[#6C6054] truncate">{reward.description}</p>
                </div>
                {isActive ? (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    Ativo
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-amber-800 tabular-nums shrink-0">
                    {reward.cost} pts
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 2 to 3 Dynamic Contextual Wishes */}
      <div className="space-y-1.5">
        {wishes.map((wish) => {
          const coinsGain = wish.rewardCoins ?? 0;
          const xpGain = wish.rewardXp ?? 15;
          const affGain = wish.rewardAffinity ?? 2;
          return (
            <div
              key={wish.id}
              className="bg-white border border-[#E5DDD0] rounded-xl px-2.5 py-2 space-y-1"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11.5px] font-bold text-[#2B2520] leading-tight">
                    {wish.title}
                  </p>
                  <p className="text-[10.5px] text-[#6C6054] mt-0.5 leading-snug">
                    {wish.description}
                  </p>
                </div>
                <span className="text-[10.5px] font-bold text-amber-800 tabular-nums shrink-0">
                  +{wish.points} pts
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] font-bold">
                {coinsGain > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 tabular-nums">
                    +{coinsGain} 🪙
                  </span>
                )}
                <span className="px-1.5 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-800 tabular-nums">
                  +{xpGain} XP
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 tabular-nums">
                  +{affGain} Afinidade
                </span>
              </div>
            </div>
          );
        })}
        <p className="text-[10px] text-[#7A6E61] text-center pt-0.5">
          Os desejos se renovam em ciclos equilibrados conforme o momento do pet e da casa.
        </p>
      </div>
    </div>
  );
};
