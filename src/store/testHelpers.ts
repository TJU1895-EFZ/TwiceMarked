// 测试辅助：不依赖 zustand/react 的初始状态构造。
import type { GameState } from '../types.ts';
import { content } from '../engine/content.ts';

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