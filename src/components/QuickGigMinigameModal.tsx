import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Coins, IceCream, PackageCheck, Sparkles, Terminal, Timer, Trash2, X } from 'lucide-react';
import type { AnyQuickGigId, PetAppearance } from '../types/game';
import { drawPetCharacter } from '../world/canvasRenderer';
import { soundFx } from '../world/soundFx';
import { MinigameTutorialCard } from './MinigameTutorialCard';
import { useMenuOpenGuard } from '../hooks/useMenuOpenGuard';

interface QuickGigMinigameModalProps {
  isOpen: boolean;
  gigId: AnyQuickGigId;
  petName: string;
  appearance: PetAppearance;
  careerLevel: 1 | 2 | 3 | 4 | 5;
  hourlyRemainingCoins?: number;
  onClose: () => void;
  onComplete: (result: {
    gigId: AnyQuickGigId;
    scoreCount: number;
    coinsEarned: number;
    xpEarned: number;
  }) => void;
}

interface ParcelNode {
  num: 1 | 2 | 3 | 4;
  x: number;
  y: number;
  color: string;
  ribbon: string;
  sorted: boolean;
  shakeTimer: number;
}

interface MessSpot {
  id: string;
  kind: 'leaf' | 'mud' | 'wrapper';
  x: number;
  y: number;
  rot: number;
  cleaned: boolean;
}

interface StampParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  text: string;
  color: string;
  life: number;
}

const ROUND_DURATION_SEC = 15;
const CANVAS_W = 460;
const CANVAS_H = 260;
const PARCEL_R = 31;
const MESS_R = 26;

const SLOT_COORDS: Array<{ x: number; y: number }> = [
  { x: 100, y: 102 },
  { x: 230, y: 92 },
  { x: 360, y: 105 },
  { x: 145, y: 196 },
  { x: 315, y: 194 },
];

const PARCEL_PALETTES: Array<{ color: string; ribbon: string }> = [
  { color: '#FDE68A', ribbon: '#D97706' },
  { color: '#BFDBFE', ribbon: '#2563EB' },
  { color: '#BBF7D0', ribbon: '#16A34A' },
  { color: '#FBCFE8', ribbon: '#DB2777' },
];

const CODE_SNIPPETS: Array<{ title: string; keys: Array<'A' | 'S' | 'D' | 'F'>; display: string }> = [
  { title: 'Corrigir Loop UI', keys: ['A', 'S', 'D'], display: 'if (pet.ready) =>' },
  { title: 'Patch de Rede', keys: ['S', 'D', 'F'], display: 'await syncData()' },
  { title: 'Limpar Cache', keys: ['D', 'A', 'F'], display: 'cache.clear(all)' },
  { title: 'Deploy Rápido', keys: ['F', 'D', 'S'], display: 'npm run build ✓' },
  { title: 'Hotfix Seguro', keys: ['A', 'F', 'S'], display: 'return ok(200)' },
];

function createBatch(): ParcelNode[] {
  const nums: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];
  const slots = [...SLOT_COORDS].sort(() => Math.random() - 0.5).slice(0, 4);
  const shuffledNums = [...nums].sort(() => Math.random() - 0.5);
  return shuffledNums.map((num, idx) => ({
    num,
    x: slots[idx].x + (Math.random() - 0.5) * 14,
    y: slots[idx].y + (Math.random() - 0.5) * 10,
    color: PARCEL_PALETTES[num - 1].color,
    ribbon: PARCEL_PALETTES[num - 1].ribbon,
    sorted: false,
    shakeTimer: 0,
  }));
}

function createMessCluster(): MessSpot[] {
  const kinds: Array<MessSpot['kind']> = ['leaf', 'mud', 'leaf', 'wrapper', 'mud'];
  return kinds.map((kind, idx) => ({
    id: `mess-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
    kind,
    x: 84 + Math.random() * (CANVAS_W - 140),
    y: 78 + Math.random() * (CANVAS_H - 120),
    rot: (Math.random() - 0.5) * 1.4,
    cleaned: false,
  }));
}

const ICE_CREAM_FLAVORS: Array<{
  idx: 0 | 1 | 2 | 3;
  keyNum: '1' | '2' | '3' | '4';
  name: string;
  emoji: string;
  color: string;
  border: string;
  tubX: number;
}> = [
  { idx: 0, keyNum: '1', name: 'Morango', emoji: '🍓', color: '#F472B6', border: '#DB2777', tubX: 112 },
  { idx: 1, keyNum: '2', name: 'Chocolate', emoji: '🍫', color: '#78350F', border: '#451A03', tubX: 194 },
  { idx: 2, keyNum: '3', name: 'Baunilha', emoji: '🍦', color: '#FEF3C7', border: '#D97706', tubX: 276 },
  { idx: 3, keyNum: '4', name: 'Menta', emoji: '🌿', color: '#34D399', border: '#059669', tubX: 358 },
];
const ICE_TUB_Y = 208;
const ICE_TUB_R = 28;

function createIceCreamOrder(): [0 | 1 | 2 | 3, 0 | 1 | 2 | 3, 0 | 1 | 2 | 3] {
  const pick = () => Math.floor(Math.random() * 4) as 0 | 1 | 2 | 3;
  return [pick(), pick(), pick()];
}

function pickRandomCodeSnippet(prevDisplay?: string) {
  const pool = CODE_SNIPPETS.filter((s) => s.display !== prevDisplay);
  return pool[Math.floor(Math.random() * pool.length)] ?? CODE_SNIPPETS[0];
}

export function getQuickGigRoundMaxCoins(gigId: AnyQuickGigId): number {
  if (gigId === 'digital_freelance') return 40;
  if (gigId === 'ice_cream_shop') return 35;
  return 25;
}

export function computeQuickGigCoins(
  gigId: AnyQuickGigId,
  careerLevel: 1 | 2 | 3 | 4 | 5,
  scoreCount: number
): number {
  const levelBonus = Math.min(3, careerLevel - 1);
  if (gigId === 'digital_freelance') {
    const perf = Math.min(8, scoreCount);
    return Math.min(40, Math.max(30, 30 + levelBonus + perf));
  }
  if (gigId === 'ice_cream_shop') {
    const perf = Math.min(12, scoreCount * 2);
    return Math.min(35, Math.max(20, 20 + levelBonus + perf));
  }
  // express_sort & neighborhood_clean: 15–25 coins
  const perf = Math.min(8, Math.floor(scoreCount / 2));
  return Math.min(25, Math.max(15, 15 + levelBonus + perf));
}

function getGigMeta(gigId: AnyQuickGigId, petName: string) {
  if (gigId === 'ice_cream_shop') {
    return {
      title: '🍦 Bico na Sorveteria',
      subtitle: `Monte casquinhas na ordem do pedido com ${petName}!`,
      tutorialTitle: 'Bico na Sorveteria',
      howToPlay:
        'Cada cliente pede uma casquinha com 3 sabores na ordem exibida no topo. Toque nos potes de sorvete (ou aperte 1, 2, 3, 4) na sequência correta!',
      howToWin:
        'Sirva o máximo de pedidos em 15 segundos para faturar 20–35 moedas, +12 XP Profissional, +10 XP Culinária e +4 Amizade!',
      unitLabel: 'Pedidos',
      xpEarned: 12,
      xpSummary: '+12 XP Prof. · +10 XP Culinária · +4 Amizade',
      Icon: IceCream,
    };
  }
  if (gigId === 'neighborhood_clean') {
    return {
      title: '🧹 Limpeza da Vizinhança',
      subtitle: `Varra folhas e manchas da calçada com ${petName}!`,
      tutorialTitle: 'Limpeza da Vizinhança',
      howToPlay:
        'Folhas secas, latinhas e manchinhas vão aparecer pela calçada. Toque ou clique em cada sujeira para varrer bem rápido!',
      howToWin:
        'Limpe o máximo de sujeiras em 15 segundos para ganhar 15–25 moedas, +12 XP de Mecânica e +6% de Higiene!',
      unitLabel: 'Limpos',
      xpEarned: 10,
      xpSummary: '+10 XP Prof. · +12 XP Mecânica · +6% Higiene',
      Icon: Trash2,
    };
  }
  if (gigId === 'digital_freelance') {
    return {
      title: '💻 Freelance Digital',
      subtitle: `Resolva trechos de código no terminal com ${petName}!`,
      tutorialTitle: 'Freelance Digital',
      howToPlay:
        'Cada tarefa mostra uma sequência de 3 teclas (A, S, D ou F). Toque nos botões do terminal (ou digite no teclado) na ordem exata!',
      howToWin:
        'Complete o máximo de códigos em 15 segundos para ganhar 30–40 moedas, +12 XP Lógica/Criatividade e +3 Nerd!',
      unitLabel: 'Commits',
      xpEarned: 14,
      xpSummary: '+14 XP Prof. · +12 XP Lógica/Criat. · +3 Nerd',
      Icon: Terminal,
    };
  }
  return {
    title: '📦 Separador Express',
    subtitle: `Ajude ${petName} a despachar pacotes em ordem (1 → 2 → 3 → 4)`,
    tutorialTitle: 'Separador Express',
    howToPlay:
      'Pacotes numerados de 1 a 4 aparecem no balcão. Toque neles (ou aperte as teclas 1, 2, 3, 4) na sequência crescente.',
    howToWin:
      'Despache o máximo de lotes em 15 segundos para faturar 15–25 moedas e +10 XP Profissional!',
    unitLabel: 'Pacotes',
    xpEarned: 10,
    xpSummary: '+10 XP Profissional',
    Icon: PackageCheck,
  };
}

export const QuickGigMinigameModal: React.FC<QuickGigMinigameModalProps> = ({
  isOpen,
  gigId,
  petName,
  appearance,
  careerLevel,
  hourlyRemainingCoins,
  onClose,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'tutorial' | 'playing' | 'done'>('tutorial');
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION_SEC);
  const [scoreCount, setScoreCount] = useState(0);
  const [nextExpected, setNextExpected] = useState<1 | 2 | 3 | 4>(1);
  const [snippet, setSnippet] = useState(() => pickRandomCodeSnippet());
  const [codeStep, setCodeStep] = useState(0);
  const [iceOrder, setIceOrder] = useState<[0 | 1 | 2 | 3, 0 | 1 | 2 | 3, 0 | 1 | 2 | 3]>(() =>
    createIceCreamOrder()
  );
  const [iceStep, setIceStep] = useState(0);
  const [capPromptOpen, setCapPromptOpen] = useState(false);
  const [capPromptDismissed, setCapPromptDismissed] = useState(false);
  const capPromptDismissedRef = useRef(false);

  const stateRef = useRef({
    phase: 'tutorial' as 'tutorial' | 'playing' | 'done',
    paused: false,
    gigId,
    timeLeft: ROUND_DURATION_SEC,
    scoreCount: 0,
    nextExpected: 1 as 1 | 2 | 3 | 4,
    parcels: createBatch(),
    messes: createMessCluster(),
    snippet: pickRandomCodeSnippet(),
    codeStep: 0,
    iceOrder: createIceCreamOrder() as [0 | 1 | 2 | 3, 0 | 1 | 2 | 3, 0 | 1 | 2 | 3],
    iceStep: 0,
    iceConeShake: 0,
    particles: [] as StampParticle[],
  });

  useEffect(() => {
    if (!isOpen) return;
    const initSnippet = pickRandomCodeSnippet();
    const initIceOrder = createIceCreamOrder();
    capPromptDismissedRef.current = false;
    stateRef.current = {
      phase: 'tutorial',
      paused: false,
      gigId,
      timeLeft: ROUND_DURATION_SEC,
      scoreCount: 0,
      nextExpected: 1,
      parcels: createBatch(),
      messes: createMessCluster(),
      snippet: initSnippet,
      codeStep: 0,
      iceOrder: initIceOrder,
      iceStep: 0,
      iceConeShake: 0,
      particles: [],
    };
    setPhase('tutorial');
    setTimeLeft(ROUND_DURATION_SEC);
    setScoreCount(0);
    setNextExpected(1);
    setSnippet(initSnippet);
    setCodeStep(0);
    setIceOrder(initIceOrder);
    setIceStep(0);
    setCapPromptOpen(false);
    setCapPromptDismissed(false);
  }, [gigId, isOpen]);

  const startRound = useCallback(() => {
    soundFx.unlock();
    soundFx.playPlace();
    const initSnippet = pickRandomCodeSnippet();
    const initIceOrder = createIceCreamOrder();
    capPromptDismissedRef.current = false;
    stateRef.current = {
      phase: 'playing',
      paused: false,
      gigId,
      timeLeft: ROUND_DURATION_SEC,
      scoreCount: 0,
      nextExpected: 1,
      parcels: createBatch(),
      messes: createMessCluster(),
      snippet: initSnippet,
      codeStep: 0,
      iceOrder: initIceOrder,
      iceStep: 0,
      iceConeShake: 0,
      particles: [],
    };
    setPhase('playing');
    setTimeLeft(ROUND_DURATION_SEC);
    setScoreCount(0);
    setNextExpected(1);
    setSnippet(initSnippet);
    setCodeStep(0);
    setIceOrder(initIceOrder);
    setIceStep(0);
    setCapPromptOpen(false);
    setCapPromptDismissed(false);
  }, [gigId]);

  const handlePickNum = useCallback((pickedNum: 1 | 2 | 3 | 4) => {
    const st = stateRef.current;
    if (st.phase !== 'playing' || st.paused || st.gigId !== 'express_sort') return;
    const parcel = st.parcels.find((p) => p.num === pickedNum && !p.sorted);
    if (!parcel) return;

    if (pickedNum === st.nextExpected) {
      parcel.sorted = true;
      st.scoreCount += 1;
      setScoreCount(st.scoreCount);
      st.particles.push({
        x: parcel.x,
        y: parcel.y - 16,
        vx: 0,
        vy: -38,
        text: `✓ #${pickedNum}`,
        color: '#15803D',
        life: 0.75,
      });

      if (st.nextExpected === 4) {
        st.nextExpected = 1;
        setNextExpected(1);
        soundFx.playCoin();
        st.particles.push({
          x: CANVAS_W / 2,
          y: 44,
          vx: 0,
          vy: -24,
          text: '📦 Lote despachado!',
          color: '#D97706',
          life: 0.9,
        });
        st.parcels = createBatch();
      } else {
        st.nextExpected = (st.nextExpected + 1) as 1 | 2 | 3 | 4;
        setNextExpected(st.nextExpected);
        soundFx.playPlace();
      }
    } else {
      parcel.shakeTimer = 0.28;
      soundFx.playCookMiss();
      st.particles.push({
        x: parcel.x,
        y: parcel.y - 16,
        vx: 0,
        vy: -24,
        text: `Ordem: #${st.nextExpected}!`,
        color: '#DC2626',
        life: 0.6,
      });
    }
  }, []);

  const handlePickCodeKey = useCallback((key: 'A' | 'S' | 'D' | 'F') => {
    const st = stateRef.current;
    if (st.phase !== 'playing' || st.paused || st.gigId !== 'digital_freelance') return;
    const expected = st.snippet.keys[st.codeStep];
    if (key === expected) {
      const nextStep = st.codeStep + 1;
      if (nextStep >= st.snippet.keys.length) {
        st.scoreCount += 1;
        setScoreCount(st.scoreCount);
        soundFx.playCoin();
        st.particles.push({
          x: CANVAS_W / 2,
          y: 80,
          vx: 0,
          vy: -32,
          text: '💻 Commit enviado!',
          color: '#10B981',
          life: 0.85,
        });
        const nextSnip = pickRandomCodeSnippet(st.snippet.display);
        st.snippet = nextSnip;
        st.codeStep = 0;
        setSnippet(nextSnip);
        setCodeStep(0);
      } else {
        st.codeStep = nextStep;
        setCodeStep(nextStep);
        soundFx.playPlace();
      }
    } else {
      soundFx.playCookMiss();
      st.codeStep = 0;
      setCodeStep(0);
      st.particles.push({
        x: CANVAS_W / 2,
        y: 120,
        vx: 0,
        vy: -26,
        text: `Ops! Esperado: ${expected}`,
        color: '#F87171',
        life: 0.65,
      });
    }
  }, []);

  const handlePickIceFlavor = useCallback((flavorIdx: 0 | 1 | 2 | 3) => {
    const st = stateRef.current;
    if (st.phase !== 'playing' || st.paused || st.gigId !== 'ice_cream_shop') return;
    const expected = st.iceOrder[st.iceStep];
    const flavor = ICE_CREAM_FLAVORS[flavorIdx];
    if (flavorIdx === expected) {
      const nextStep = st.iceStep + 1;
      if (nextStep >= st.iceOrder.length) {
        st.scoreCount += 1;
        setScoreCount(st.scoreCount);
        soundFx.playCoin();
        st.particles.push({
          x: CANVAS_W / 2,
          y: 78,
          vx: 0,
          vy: -32,
          text: '🍦 Pedido servido!',
          color: '#DB2777',
          life: 0.85,
        });
        const nextOrder = createIceCreamOrder();
        st.iceOrder = nextOrder;
        st.iceStep = 0;
        setIceOrder(nextOrder);
        setIceStep(0);
      } else {
        st.iceStep = nextStep;
        setIceStep(nextStep);
        soundFx.playPlace();
        st.particles.push({
          x: 235,
          y: 122 - nextStep * 14,
          vx: 0,
          vy: -28,
          text: `${flavor.emoji} ✓`,
          color: '#059669',
          life: 0.6,
        });
      }
    } else {
      soundFx.playCookMiss();
      st.iceConeShake = 0.28;
      st.particles.push({
        x: 235,
        y: 112,
        vx: 0,
        vy: -24,
        text: `Ops! Próximo: ${ICE_CREAM_FLAVORS[expected].emoji}`,
        color: '#DC2626',
        life: 0.65,
      });
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (stateRef.current.phase !== 'playing' || stateRef.current.paused) return;
      if (stateRef.current.gigId === 'express_sort') {
        if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
          e.preventDefault();
          handlePickNum(Number(e.key) as 1 | 2 | 3 | 4);
        }
      } else if (stateRef.current.gigId === 'ice_cream_shop') {
        if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
          e.preventDefault();
          handlePickIceFlavor((Number(e.key) - 1) as 0 | 1 | 2 | 3);
        }
      } else if (stateRef.current.gigId === 'digital_freelance') {
        const up = e.key.toUpperCase();
        if (up === 'A' || up === 'S' || up === 'D' || up === 'F') {
          e.preventDefault();
          handlePickCodeKey(up);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePickCodeKey, handlePickIceFlavor, handlePickNum, isOpen]);

  useEffect(() => {
    if (!isOpen || phase !== 'playing' || capPromptDismissedRef.current || scoreCount <= 0) {
      return;
    }
    const roundCap = getQuickGigRoundMaxCoins(gigId);
    const estCoins = computeQuickGigCoins(gigId, careerLevel, scoreCount);
    const hitRoundCap = estCoins >= roundCap;
    const hitHourlyCap =
      typeof hourlyRemainingCoins === 'number' && estCoins >= Math.max(0, hourlyRemainingCoins);
    if (hitRoundCap || hitHourlyCap) {
      stateRef.current.paused = true;
      setCapPromptOpen(true);
    }
  }, [careerLevel, gigId, hourlyRemainingCoins, isOpen, phase, scoreCount]);

  useEffect(() => {
    if (!isOpen) return;
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const st = stateRef.current;

      if (st.phase === 'playing' && !st.paused) {
        st.timeLeft = Math.max(0, st.timeLeft - dt);
        setTimeLeft(st.timeLeft);
        if (st.timeLeft <= 0) {
          st.phase = 'done';
          setPhase('done');
          soundFx.playCoin();
        }
      }

      for (const p of st.parcels) {
        if (p.shakeTimer > 0) p.shakeTimer = Math.max(0, p.shakeTimer - dt);
      }
      if (st.iceConeShake > 0) st.iceConeShake = Math.max(0, st.iceConeShake - dt);
      st.particles = st.particles
        .map((pt) => ({
          ...pt,
          x: pt.x + pt.vx * dt,
          y: pt.y + pt.vy * dt,
          life: pt.life - dt,
        }))
        .filter((pt) => pt.life > 0);

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== CANVAS_W * dpr || canvas.height !== CANVAS_H * dpr) {
          canvas.width = CANVAS_W * dpr;
          canvas.height = CANVAS_H * dpr;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          if (st.gigId === 'ice_cream_shop') {
            // Ice cream parlor counter background
            const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
            bg.addColorStop(0, '#FDF2F8');
            bg.addColorStop(0.62, '#FCE7F3');
            bg.addColorStop(0.62, '#F5EFE6');
            bg.addColorStop(1, '#E7D8C5');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

            // Striped awning at top
            for (let i = 0; i < 12; i++) {
              ctx.fillStyle = i % 2 === 0 ? '#F472B6' : '#FFFDF9';
              ctx.fillRect(i * (CANVAS_W / 12), 0, CANVAS_W / 12 + 1, 22);
            }

            // Order ticket card at top
            ctx.fillStyle = '#FFFDF9';
            ctx.strokeStyle = '#F9A8D4';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(98, 30, CANVAS_W - 196, 44, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#831843';
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText('PEDIDO:', 112, 52);

            st.iceOrder.forEach((flvIdx, idx) => {
              const flv = ICE_CREAM_FLAVORS[flvIdx];
              const cx = 196 + idx * 54;
              const cy = 52;
              const done = idx < st.iceStep;
              const active = idx === st.iceStep && st.phase === 'playing';
              ctx.fillStyle = done ? '#D1FAE5' : flv.color;
              ctx.strokeStyle = active ? '#2B2520' : done ? '#059669' : flv.border;
              ctx.lineWidth = active ? 3 : 1.8;
              ctx.beginPath();
              ctx.arc(cx, cy, 15, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = flvIdx === 1 && !done ? '#FFFFFF' : '#2B2520';
              ctx.font = 'bold 13px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(done ? '✓' : flv.emoji, cx, cy + 1);
            });

            // Central cone being assembled
            const coneShakeX = st.iceConeShake > 0 ? Math.sin(now * 0.08) * 6 : 0;
            const coneX = CANVAS_W / 2 + coneShakeX;
            const coneY = 148;
            ctx.fillStyle = '#D97706';
            ctx.strokeStyle = '#92400E';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(coneX - 18, coneY - 12);
            ctx.lineTo(coneX + 18, coneY - 12);
            ctx.lineTo(coneX, coneY + 26);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Stacked scoops on cone
            for (let sIdx = 0; sIdx < st.iceStep; sIdx++) {
              const flv = ICE_CREAM_FLAVORS[st.iceOrder[sIdx]];
              ctx.fillStyle = flv.color;
              ctx.strokeStyle = flv.border;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(coneX, coneY - 18 - sIdx * 17, 15, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }

            // Counter divider line
            ctx.strokeStyle = '#D6C3A5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 162);
            ctx.lineTo(CANVAS_W, 162);
            ctx.stroke();

            // 4 clickable ice cream tubs on counter
            const nextFlvIdx = st.iceOrder[st.iceStep];
            for (const flv of ICE_CREAM_FLAVORS) {
              const isTarget = st.phase === 'playing' && flv.idx === nextFlvIdx;
              ctx.fillStyle = '#FFFFFF';
              ctx.strokeStyle = isTarget ? '#2B2520' : flv.border;
              ctx.lineWidth = isTarget ? 3 : 2;
              ctx.beginPath();
              ctx.roundRect(flv.tubX - ICE_TUB_R, ICE_TUB_Y - ICE_TUB_R, ICE_TUB_R * 2, ICE_TUB_R * 2, 14);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = flv.color;
              ctx.beginPath();
              ctx.arc(flv.tubX, ICE_TUB_Y - 5, 16, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = flv.border;
              ctx.lineWidth = 1.5;
              ctx.stroke();

              ctx.fillStyle = '#2B2520';
              ctx.font = 'bold 10px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(`${flv.keyNum}. ${flv.name}`, flv.tubX, ICE_TUB_Y + 18);
            }
          } else if (st.gigId === 'digital_freelance') {
            // Terminal dark desk background
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(16, 14, CANVAS_W - 32, 34);
            ctx.fillStyle = '#38BDF8';
            ctx.font = 'bold 13px monospace';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(`> ${st.snippet.title}`, 28, 31);

            ctx.fillStyle = '#E2E8F0';
            ctx.font = 'bold 18px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(st.snippet.display, CANVAS_W / 2, 86);

            // Key slots on canvas
            st.snippet.keys.forEach((k, idx) => {
              const boxX = CANVAS_W / 2 + (idx - 1) * 72;
              const boxY = 148;
              const done = idx < st.codeStep;
              const active = idx === st.codeStep;
              ctx.fillStyle = done ? '#059669' : active ? '#F59E0B' : '#334155';
              ctx.strokeStyle = active ? '#FDE68A' : '#475569';
              ctx.lineWidth = active ? 3 : 1.5;
              ctx.beginPath();
              ctx.roundRect(boxX - 24, boxY - 24, 48, 48, 12);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 20px monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(done ? '✓' : k, boxX, boxY + 1);
            });
          } else if (st.gigId === 'neighborhood_clean') {
            // Sunny sidewalk background
            const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
            bg.addColorStop(0, '#ECFCCB');
            bg.addColorStop(0.28, '#D9F99D');
            bg.addColorStop(0.28, '#E7E5E4');
            bg.addColorStop(1, '#D6D3D1');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

            ctx.strokeStyle = '#A8A29E';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 72);
            ctx.lineTo(CANVAS_W, 72);
            ctx.stroke();

            ctx.fillStyle = '#2B2520';
            ctx.font = 'bold 14px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
              st.phase === 'done'
                ? `Calçada brilhando! (${st.scoreCount} limpos)`
                : 'Toque nas folhas e manchas para varrer!',
              CANVAS_W / 2,
              32
            );

            for (const m of st.messes) {
              if (m.cleaned) continue;
              ctx.save();
              ctx.translate(m.x, m.y);
              ctx.rotate(m.rot);
              if (m.kind === 'leaf') {
                ctx.fillStyle = '#D97706';
                ctx.beginPath();
                ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#92400E';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(-16, 0);
                ctx.lineTo(16, 0);
                ctx.stroke();
              } else if (m.kind === 'mud') {
                ctx.fillStyle = '#78350F';
                ctx.beginPath();
                ctx.ellipse(0, 0, 20, 13, 0.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(14, -7, 7, 0, Math.PI * 2);
                ctx.fill();
              } else {
                ctx.fillStyle = '#93C5FD';
                ctx.strokeStyle = '#2563EB';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(-14, -10, 28, 20, 5);
                ctx.fill();
                ctx.stroke();
              }
              ctx.restore();
            }
          } else {
            // Parcel sort background
            const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
            bg.addColorStop(0, '#FEF3C7');
            bg.addColorStop(1, '#F5EFE6');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

            ctx.fillStyle = '#E5D3B3';
            ctx.fillRect(0, 54, CANVAS_W, 16);
            ctx.strokeStyle = '#C9B38C';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 54);
            ctx.lineTo(CANVAS_W, 54);
            ctx.moveTo(0, 70);
            ctx.lineTo(CANVAS_W, 70);
            ctx.stroke();

            ctx.fillStyle = '#2B2520';
            ctx.font = 'bold 14px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
              st.phase === 'done'
                ? `Expediente concluído! (${st.scoreCount} pacotes)`
                : `Próximo pacote: #${st.nextExpected}`,
              CANVAS_W / 2,
              27
            );

            for (const p of st.parcels) {
              if (p.sorted) continue;
              const shakeX = p.shakeTimer > 0 ? Math.sin(now * 0.08) * 6 : 0;
              const px = p.x + shakeX;
              const py = p.y;
              const isTarget = st.phase === 'playing' && p.num === st.nextExpected;

              ctx.save();
              ctx.fillStyle = 'rgba(43, 37, 32, 0.14)';
              ctx.beginPath();
              ctx.roundRect(px - PARCEL_R + 3, py - PARCEL_R + 5, PARCEL_R * 2, PARCEL_R * 2, 14);
              ctx.fill();

              ctx.fillStyle = p.color;
              ctx.strokeStyle = isTarget ? '#2B2520' : p.ribbon;
              ctx.lineWidth = isTarget ? 3 : 2;
              ctx.beginPath();
              ctx.roundRect(px - PARCEL_R, py - PARCEL_R, PARCEL_R * 2, PARCEL_R * 2, 14);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = p.ribbon;
              ctx.fillRect(px - 6, py - PARCEL_R + 2, 12, PARCEL_R * 2 - 4);

              ctx.fillStyle = '#FFFFFF';
              ctx.beginPath();
              ctx.arc(px, py, 16, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = p.ribbon;
              ctx.lineWidth = 2;
              ctx.stroke();

              ctx.fillStyle = '#2B2520';
              ctx.font = 'bold 18px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(String(p.num), px, py + 1);
              ctx.restore();
            }
          }

          // Pet helper corner
          ctx.save();
          drawPetCharacter({
            ctx,
            x: 44,
            y: 224,
            appearance,
            timeSec: now / 1000,
            scale: 0.72,
            isHappyEyes: st.phase === 'done',
            isLookingAtScreen: true,
          });
          ctx.restore();

          // Particles
          for (const pt of st.particles) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, pt.life * 1.6);
            ctx.fillStyle = pt.color;
            ctx.font = 'bold 13px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(pt.text, pt.x, pt.y);
            ctx.restore();
          }

          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [appearance, isOpen]);

  const { guard } = useMenuOpenGuard(
    isOpen,
    750,
    phase === 'done' ? `${gigId}:done` : gigId
  );
  const { guard: guardCapChoice } = useMenuOpenGuard(
    isOpen && capPromptOpen,
    750,
    `${gigId}:cap:${scoreCount}`
  );

  if (!isOpen) return null;

  const meta = getGigMeta(gigId, petName);
  const HeaderIcon = meta.Icon;
  const roundMaxCoins = getQuickGigRoundMaxCoins(gigId);
  const estimatedCoins = computeQuickGigCoins(gigId, careerLevel, scoreCount);
  const finalCoins =
    typeof hourlyRemainingCoins === 'number'
      ? Math.min(estimatedCoins, Math.max(0, hourlyRemainingCoins))
      : estimatedCoins;
  const cappedByHourlyLimit = finalCoins < estimatedCoins;
  const hitAnyCoinCap =
    scoreCount > 0 &&
    (estimatedCoins >= roundMaxCoins ||
      (typeof hourlyRemainingCoins === 'number' &&
        estimatedCoins >= Math.max(0, hourlyRemainingCoins)));

  const handleFinishEarlyNow = () => {
    stateRef.current.paused = false;
    stateRef.current.phase = 'done';
    setCapPromptOpen(false);
    setPhase('done');
    soundFx.playCoin();
  };

  const handleContinueUntilEnd = () => {
    capPromptDismissedRef.current = true;
    setCapPromptDismissed(true);
    setCapPromptOpen(false);
    stateRef.current.paused = false;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current;
    if (st.phase !== 'playing' || st.paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

    if (st.gigId === 'ice_cream_shop') {
      for (const flv of ICE_CREAM_FLAVORS) {
        if (
          Math.abs(x - flv.tubX) <= ICE_TUB_R + 6 &&
          Math.abs(y - ICE_TUB_Y) <= ICE_TUB_R + 6
        ) {
          handlePickIceFlavor(flv.idx);
          break;
        }
      }
    } else if (st.gigId === 'express_sort') {
      for (const p of st.parcels) {
        if (p.sorted) continue;
        if (Math.abs(x - p.x) <= PARCEL_R + 6 && Math.abs(y - p.y) <= PARCEL_R + 6) {
          handlePickNum(p.num);
          break;
        }
      }
    } else if (st.gigId === 'neighborhood_clean') {
      for (const m of st.messes) {
        if (m.cleaned) continue;
        if (Math.hypot(x - m.x, y - m.y) <= MESS_R + 10) {
          m.cleaned = true;
          st.scoreCount += 1;
          setScoreCount(st.scoreCount);
          soundFx.playPlace();
          st.particles.push({
            x: m.x,
            y: m.y - 12,
            vx: 0,
            vy: -36,
            text: '✨ Limpo!',
            color: '#15803D',
            life: 0.7,
          });
          if (st.messes.every((item) => item.cleaned)) {
            soundFx.playCoin();
            st.particles.push({
              x: CANVAS_W / 2,
              y: 52,
              vx: 0,
              vy: -24,
              text: '🧹 Quadra limpa!',
              color: '#D97706',
              life: 0.85,
            });
            st.messes = createMessCluster();
          }
          break;
        }
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-[#1B1612]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      onClick={(e) => {
        if (e.target === e.currentTarget && phase !== 'playing') guard(onClose)();
      }}
    >
      <div className="w-full max-w-lg bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-[#E5DDD0] bg-[#F5EFE6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <HeaderIcon className="w-5 h-5 text-amber-700" />
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-[#2B2520]">
                {meta.title}
              </h2>
              <p className="text-xs text-[#6C6054]">{meta.subtitle}</p>
            </div>
          </div>
          {phase !== 'playing' && (
            <button
              type="button"
              onClick={guard(onClose)}
              aria-label="Fechar minigame"
              className="p-2 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/60 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          {phase === 'tutorial' ? (
            <MinigameTutorialCard
              emoji={
                gigId === 'ice_cream_shop'
                  ? '🍦'
                  : gigId === 'digital_freelance'
                    ? '💻'
                    : gigId === 'neighborhood_clean'
                      ? '🧹'
                      : '📦'
              }
              title={meta.tutorialTitle}
              howToPlay={meta.howToPlay}
              howToWin={meta.howToWin}
              onStart={startRound}
            />
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-white border border-[#E5DDD0] rounded-xl px-3 py-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[#6C6054]">
                    <Timer className="w-3.5 h-3.5 text-amber-700" />
                    Tempo
                  </span>
                  <span className="font-bold text-[#2B2520] tabular-nums">
                    {timeLeft.toFixed(1)}s
                  </span>
                </div>
                <div className="bg-white border border-[#E5DDD0] rounded-xl px-3 py-2 flex items-center justify-between">
                  <span className="text-[#6C6054]">{meta.unitLabel}</span>
                  <span className="font-bold text-emerald-700 tabular-nums">{scoreCount}</span>
                </div>
                <div className="bg-white border border-[#E5DDD0] rounded-xl px-3 py-2 flex items-center justify-between">
                  <span className="text-[#6C6054]">Prêmio</span>
                  <span className="font-bold text-amber-700 tabular-nums">
                    +{finalCoins}🪙
                  </span>
                </div>
              </div>

              <div className="h-2 w-full bg-[#EFE8DC] rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-600 transition-all duration-75"
                  style={{
                    width: `${Math.max(0, Math.min(100, (timeLeft / ROUND_DURATION_SEC) * 100))}%`,
                  }}
                />
              </div>

              <div className="relative">
                <canvas
                  ref={canvasRef}
                  onPointerDown={handleCanvasPointerDown}
                  className="w-full h-auto rounded-2xl border border-[#DFD5C5] touch-none cursor-pointer block"
                />
                {phase === 'playing' && capPromptOpen && (
                  <div className="absolute inset-0 z-10 rounded-2xl bg-[#1B1612]/78 backdrop-blur-xs flex items-center justify-center p-3">
                    <div className="w-full max-w-sm bg-[#FAF7F2] border-2 border-amber-400 rounded-2xl p-4 space-y-3 shadow-2xl text-center">
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                          🪙 Teto de Moedas Atingido
                        </p>
                        <p className="font-display font-bold text-sm text-[#2B2520]">
                          {cappedByHourlyLimit
                            ? `Você atingiu o teto de 180🪙/h (+${finalCoins}🪙 nesta rodada)`
                            : `Você atingiu o máximo de +${finalCoins}🪙 neste bico!`}
                        </p>
                        <p className="text-xs text-[#6C6054]">
                          Quer encerrar o trabalho na hora ou continuar jogando até o fim do tempo (sem somar moedas extras)?
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={guardCapChoice(handleFinishEarlyNow)}
                          className="px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition-colors cursor-pointer"
                        >
                          ✅ Encerrar Agora
                        </button>
                        <button
                          type="button"
                          onClick={guardCapChoice(handleContinueUntilEnd)}
                          className="px-3 py-2 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-bold hover:bg-[#E2D8C8] transition-colors cursor-pointer"
                        >
                          ⏱️ Continuar até o Fim
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {phase === 'playing' && gigId === 'ice_cream_shop' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-4 gap-2">
                    {ICE_CREAM_FLAVORS.map((flv) => {
                      const isTarget = iceOrder[iceStep] === flv.idx;
                      return (
                        <button
                          key={flv.idx}
                          type="button"
                          onClick={() => handlePickIceFlavor(flv.idx)}
                          className={`py-2 px-1.5 rounded-xl font-bold text-[11px] border transition-all cursor-pointer active:scale-95 ${
                            isTarget
                              ? 'bg-pink-600 text-white border-pink-700 shadow-sm'
                              : 'bg-white text-[#2B2520] border-[#DFD5C5] hover:bg-pink-50'
                          }`}
                        >
                          {flv.emoji} {flv.keyNum}. {flv.name}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-center text-[11px] text-[#6C6054]">
                    Toque nos sabores acima (ou aperte <strong>1, 2, 3, 4</strong>) na ordem do pedido!
                  </p>
                </div>
              )}

              {phase === 'playing' && gigId === 'express_sort' && (
                <p className="text-center text-xs text-[#6C6054]">
                  Toque nos pacotes ou aperte <strong>1, 2, 3, 4</strong> na ordem! (Próximo:{' '}
                  <strong>#{nextExpected}</strong>)
                </p>
              )}

              {phase === 'playing' && gigId === 'neighborhood_clean' && (
                <p className="text-center text-xs text-[#6C6054]">
                  Toque rápido em cada folha ou mancha na calçada para limpar!
                </p>
              )}

              {phase === 'playing' && gigId === 'digital_freelance' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-4 gap-2">
                    {(['A', 'S', 'D', 'F'] as const).map((k) => {
                      const isTarget = snippet.keys[codeStep] === k;
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => handlePickCodeKey(k)}
                          className={`py-2.5 rounded-xl font-mono font-bold text-sm border transition-all cursor-pointer active:scale-95 ${
                            isTarget
                              ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                              : 'bg-slate-800 text-slate-100 border-slate-700 hover:bg-slate-700'
                          }`}
                        >
                          {k}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-center text-[11px] text-[#6C6054]">
                    Toque nos botões acima (ou digite <strong>A, S, D, F</strong>) na sequência:{' '}
                    <strong>{snippet.keys.join(' → ')}</strong>
                  </p>
                </div>
              )}

              {phase === 'playing' && !capPromptOpen && capPromptDismissed && hitAnyCoinCap && (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-[11px]">
                  <span className="text-amber-900 font-semibold">
                    Teto de moedas atingido (+{finalCoins}🪙)
                  </span>
                  <button
                    type="button"
                    onClick={handleFinishEarlyNow}
                    className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 cursor-pointer shrink-0"
                  >
                    Encerrar Agora
                  </button>
                </div>
              )}

              {phase === 'done' && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-display font-bold text-sm text-emerald-950">
                        Bico concluído com sucesso!
                      </p>
                      <p className="text-xs text-emerald-800">
                        {scoreCount} {meta.unitLabel.toLowerCase()} · Carreira Nv. {careerLevel}
                      </p>
                      {cappedByHourlyLimit && (
                        <p className="text-[11px] font-semibold text-amber-800 mt-0.5">
                          Teto de 180🪙/h atingido — bônus de XP mantido!
                        </p>
                      )}
                    </div>
                    <div className="text-right tabular-nums text-xs font-bold space-y-0.5">
                      <div className="inline-flex items-center gap-1 text-amber-700">
                        <Coins className="w-3.5 h-3.5" />+{finalCoins} moedas
                      </div>
                      <div className="flex items-center justify-end gap-1 text-emerald-700">
                        <Sparkles className="w-3.5 h-3.5" />
                        {meta.xpSummary}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={guard(() =>
                      onComplete({
                        gigId,
                        scoreCount,
                        coinsEarned: finalCoins,
                        xpEarned: meta.xpEarned,
                      })
                    )}
                    className="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition-colors cursor-pointer"
                  >
                    Receber +{finalCoins} moedas e Bônus
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
