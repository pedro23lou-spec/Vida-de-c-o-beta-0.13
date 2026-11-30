import React from 'react';
import { PhoneCall, PhoneOff } from 'lucide-react';
import { useMenuOpenGuard } from '../hooks/useMenuOpenGuard';

export interface ActivePhoneCall {
  id: string;
  caller: string;
  emoji: string;
  message: string;
  rewardCoins: number;
  rewardAffinity: number;
}

export interface AnsweredPhoneCallCard {
  call: ActivePhoneCall;
  petReply: string;
  affinityGain: number;
}

interface PhoneCallModalProps {
  isOpen: boolean;
  call: ActivePhoneCall | null;
  answeredCard?: AnsweredPhoneCallCard | null;
  petName: string;
  onAnswer: () => void;
  onIgnore: () => void;
  onCloseAnswered?: () => void;
}

export const PhoneCallModal: React.FC<PhoneCallModalProps> = ({
  isOpen,
  call,
  answeredCard = null,
  petName,
  onAnswer,
  onIgnore,
  onCloseAnswered,
}) => {
  const activeId = answeredCard ? `answered:${answeredCard.call.id}` : call?.id ?? null;
  const { guard } = useMenuOpenGuard(
    isOpen && Boolean(call || answeredCard),
    750,
    activeId
  );

  if (!isOpen || (!call && !answeredCard)) return null;

  if (answeredCard) {
    const { call: answeredCall, petReply, affinityGain } = answeredCard;
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1B1612]/65 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label={`Ligação atendida de ${answeredCall.caller}`}
        onClick={guard((e) => {
          if (e.target === e.currentTarget) {
            (onCloseAnswered ?? onIgnore)();
          }
        })}
      >
        <div className="w-full max-w-sm bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl overflow-hidden">
          <div className="px-5 py-4 bg-emerald-50 border-b border-emerald-200 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-xl shrink-0">
              {answeredCall.emoji}
            </div>
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
                Ligação em Andamento
              </p>
              <h2 className="font-display font-bold text-base text-[#2B2520] truncate">
                {answeredCall.caller}
              </h2>
            </div>
          </div>

          <div className="p-5 space-y-3">
            <div className="rounded-2xl bg-white border border-[#E5DDD0] p-3.5 space-y-1">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#7A6E61]">
                {answeredCall.emoji} {answeredCall.caller} disse:
              </p>
              <p className="text-xs sm:text-sm text-[#2B2520] leading-relaxed font-medium">
                &ldquo;{answeredCall.message}&rdquo;
              </p>
            </div>

            <div className="rounded-2xl bg-amber-50/90 border border-amber-200 p-3.5 space-y-1">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-amber-800">
                🐾 {petName} respondeu:
              </p>
              <p className="text-xs sm:text-sm text-[#2B2520] leading-relaxed font-semibold">
                &ldquo;{petReply}&rdquo;
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-bold tabular-nums">
              {answeredCall.rewardCoins > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900">
                  +{answeredCall.rewardCoins}🪙
                </span>
              )}
              <span className="px-2.5 py-1 rounded-xl bg-rose-100 text-rose-800">
                +{affinityGain} Afinidade
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-sky-100 text-sky-800">
                +10% Diversão
              </span>
            </div>

            <button
              type="button"
              onClick={guard(() => (onCloseAnswered ?? onIgnore)())}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#2B2520] text-[#FAF7F2] text-xs font-bold hover:bg-[#3E362F] cursor-pointer transition-colors"
            >
              <PhoneOff className="w-4 h-4 text-rose-300" />
              Desligar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!call) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1B1612]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Ligação no Telefone Clássico"
    >
      <div className="w-full max-w-sm bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-600 text-white flex items-center justify-center text-xl animate-bounce shrink-0">
            ☎️
          </div>
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-rose-700">
              Chamada no Telefone
            </p>
            <h2 className="font-display font-bold text-base text-[#2B2520] truncate">
              {call.emoji} {call.caller}
            </h2>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-[#3D352E] leading-relaxed bg-white border border-[#E5DDD0] rounded-2xl p-3.5">
            O telefone clássico da mesinha está tocando! Quer atender agora ou deixar tocar?
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={guard(onIgnore)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl border border-[#DFD5C5] bg-white text-[#4A4036] text-xs font-bold hover:bg-[#EFE8DC] cursor-pointer"
            >
              <PhoneOff className="w-4 h-4 text-rose-600" />
              Não Atender
            </button>
            <button
              type="button"
              onClick={guard(onAnswer)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              Atender
            </button>
          </div>

          <p className="text-[10.5px] text-[#7A6E61] text-center">
            {petName} está ouvindo o toque pela sala...
          </p>
        </div>
      </div>
    </div>
  );
};
