// Zustand store：状态 + 全部 actions（节点流程状态机）。
import { create } from 'zustand';
import type {
  AdjudicationType,
  GameState,
  KeyFlagName,
  NodeId,
  SpecialAction,
} from '../types';
import { content, getNode, nextNodeId } from '../engine/content';
import {
  adjudicate,
  adjudicationUnavailable,
  autoResolveUnresolved,
  canEnterEnding,
  travelTo,
  writeAnnotation,
} from '../engine/adjudicate';
import { applyEffect, grantMark } from '../engine/effects';
import { evaluateEnding } from '../engine/ending';

const B = content.balance;

export function createInitialState(): GameState {
  const cardStatuses: Record<string, 'unresolved'> = {};
  for (const p of content.prophecies) cardStatuses[p.id] = 'unresolved';
  return {
    phase: 'map',
    currentNode: 'dragonmount',
    actionPoints: B.actionPointsPerNode,
    interpretationPoints: B.interpretationStart,
    prophecyDebt: 0,
    shadow: 0,
    worldCrack: 0,
    fame: 0,
    dawnBurnAxis: 0,
    stoneHeartAxis: 0,
    marks: { heron: 0, dragon: 0 },
    keyFlags: { blood: false, tears: false, love: false, memory: false },
    deniedCoreCount: 0,
    shadowShards: 0,
    ownedFragments: [],
    cardStatuses: cardStatuses as GameState['cardStatuses'],
    usedEventCardIds: [],
    usedSpecialActionIds: [],
    routes: [],
    markOrder: [],
    bloodStainedBlackrock: false,
    finalChoice: null,
    endingId: null,
    log: [],
  };
}

interface GameStore {
  state: GameState;
  // 节点流程
  investigate: (eventCardId: string) => void;
  doAdjudicate: (cardId: string, choice: AdjudicationType) => void;
  doSpecialAction: (actionId: string) => void;
  endNode: () => void;
  // 终局
  paySacrifice: (flag: KeyFlagName) => void;
  chooseKneel: () => void;
  dawnMourn: () => void;
  dawnRebirth: () => void;
  reset: () => void;
  loadState: (s: GameState) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: createInitialState(),

  investigate: (eventCardId) => {
    const state = structuredClone(get().state);
    const card = content.events.find((e) => e.id === eventCardId);
    if (!card) return;
    if (state.usedEventCardIds.includes(eventCardId)) return;
    if (state.actionPoints < 1) return;
    const summary = applyEffect(state, card.effects, B);
    state.actionPoints -= 1;
    if (card.onceOnly) state.usedEventCardIds.push(eventCardId);
    writeAnnotation(state, {
      cardId: eventCardId,
      kind: 'event',
      choice: card.titleZh,
      effectsSummaryZh: summary,
    });
    set({ state });
  },

  doAdjudicate: (cardId, choice) => {
    const state = structuredClone(get().state);
    const card = content.prophecies.find((p) => p.id === cardId);
    if (!card) return;
    if (adjudicationUnavailable(state, card, choice) !== null) return;
    adjudicate(state, cardId, choice);
    set({ state });
  },

  doSpecialAction: (actionId) => {
    const state = structuredClone(get().state);
    const node = getNode(state.currentNode);
    const action: SpecialAction | undefined = node.specialActions.find((a) => a.id === actionId);
    if (!action) return;
    if (action.onceOnly !== false && state.usedSpecialActionIds.includes(actionId)) return;
    if (action.requiresFragment && !state.ownedFragments.includes(action.requiresFragment)) return;
    if (state.actionPoints < 1) return;

    // 沙约尔古尔的“付出”动作走终局流程，不在此处理
    if (state.currentNode === 'shayol_ghol' && action.actionKind === 'ritual' && action.grantMark === 'dragon') {
      return;
    }
    // 下跪走终局选择
    if (actionId === 'sa_sg_kneel') return;

    const summary = applyEffect(state, action.effects, B);
    let markMsg = '';
    if (action.grantMark) {
      if (grantMark(state, action.grantMark, B)) {
        markMsg = `；${action.grantMark === 'heron' ? '苍鹭' : '龙'}印记 +1`;
        writeAnnotation(state, {
          kind: 'mark',
          choice: action.label,
          effectsSummaryZh: `${action.grantMark === 'heron' ? '苍鹭' : '龙'}印记授予`,
        });
      }
    }
    state.actionPoints -= 1;
    if (action.onceOnly !== false) state.usedSpecialActionIds.push(actionId);
    writeAnnotation(state, {
      kind: 'action',
      choice: action.label,
      effectsSummaryZh: summary + markMsg,
    });
    set({ state });
  },

  endNode: () => {
    const state = structuredClone(get().state);
    // 硬规则：未裁定牌自动字面结算
    autoResolveUnresolved(state);

    if (state.currentNode === 'shayol_ghol') {
      if (canEnterEnding(state)) {
        state.phase = 'ending_setup';
      } else {
        // 未集齐印记/缺核心残片：直接落入无尽轮回，不允许卡死在终点
        writeAnnotation(state, {
          kind: 'ending',
          choice: '未集齐印记抵达沙约尔古尔',
          effectsSummaryZh: `苍鹭 ${state.marks.heron}/2，龙 ${state.marks.dragon}/2，无核心残片——合同停在半途`,
        });
        state.phase = 'ending_dawn2';
      }
      set({ state });
      return;
    }

    const next = nextNodeId(state.currentNode) as NodeId | null;
    if (!next) return;

    travelTo(state, next);

    // 抵达沙约尔古尔：若条件满足则锁定终局
    if (next === 'shayol_ghol' && canEnterEnding(state)) {
      state.phase = 'ending_setup';
    }
    set({ state });
  },

  paySacrifice: (flag) => {
    const state = structuredClone(get().state);
    if (state.phase !== 'ending_setup') return;
    if (state.keyFlags[flag]) return;
    // 龙第二次印记：必付代价
    if (!grantMark(state, 'dragon', B)) {
      // 印记已满则只记标记
    }
    state.keyFlags[flag] = true;
    state.bloodStainedBlackrock = true;
    state.finalChoice = flag;
    writeAnnotation(state, {
      kind: 'action',
      choice: `血染黑岩：付出「${flag}」`,
      effectsSummaryZh: '血染黑岩触发，龙第二次印记落下',
    });
    state.phase = 'ending_dawn1';
    set({ state });
  },

  chooseKneel: () => {
    const state = structuredClone(get().state);
    if (state.phase !== 'ending_setup') return;
    state.finalChoice = 'kneel_to_crystal';
    writeAnnotation(state, {
      kind: 'action',
      choice: '向水晶王座下跪',
      effectsSummaryZh: '选择埃萨尼克路线',
    });
    state.phase = 'ending_dawn1';
    set({ state });
  },

  dawnMourn: () => {
    const state = structuredClone(get().state);
    if (state.phase !== 'ending_dawn1') return;
    writeAnnotation(state, {
      kind: 'ending',
      choice: '第一次黎明：哀悼',
      effectsSummaryZh: `结算世界裂痕 ${state.worldCrack}、暗影 ${state.shadow}`,
    });
    state.phase = 'ending_dawn2';
    set({ state });
  },

  dawnRebirth: () => {
    const state = structuredClone(get().state);
    if (state.phase !== 'ending_dawn2') return;
    const endingId = evaluateEnding(state);
    state.endingId = endingId;
    state.phase = 'ended';
    const def = content.endings.find((e) => e.id === endingId);
    writeAnnotation(state, {
      kind: 'ending',
      choice: def?.titleZh ?? endingId,
      effectsSummaryZh: '终局结算完成',
    });
    set({ state });
  },

  reset: () => set({ state: createInitialState() }),

  loadState: (s) => set({ state: s }),
}));