// 结局判定。优先级从高到低，第一个命中即返回。
import type { GameState } from '../types';
import { content } from './content.ts';

export function evaluateEnding(state: GameState): string {
  const B = content.balance;

  // 1. 暗影覆盖
  if (state.shadow >= B.shadowCoverThreshold || state.deniedCoreCount >= B.deniedCoreThreshold) {
    return 'ending_shadow_cover';
  }

  // 2. 埃萨尼克秩序
  if (
    state.ownedFragments.includes('fragment_esaneth_reincarnation') &&
    state.finalChoice === 'kneel_to_crystal'
  ) {
    return 'ending_esaneth_order';
  }

  // 3. 焚世新生
  if (
    state.dawnBurnAxis >= B.burnRebirthAxisMin &&
    state.marks.dragon >= B.dragonMax &&
    state.worldCrack >= B.burnRebirthCrackMin
  ) {
    return 'ending_burning_rebirth';
  }

  // 4. 光之救赎
  if (
    state.bloodStainedBlackrock &&
    state.keyFlags.tears &&
    state.keyFlags.love &&
    state.marks.heron >= B.heronMax &&
    state.shadow <= B.lightRedemptionShadowMax
  ) {
    return 'ending_light_redemption';
  }

  // 5. 痛苦救赎
  const anyFlag = Object.values(state.keyFlags).some(Boolean);
  if (state.bloodStainedBlackrock && anyFlag && state.worldCrack >= B.painRedemptionCrackMin) {
    return 'ending_pain_redemption';
  }

  // 6. 无尽轮回（兜底）
  return 'ending_endless_cycle';
}

export function getEndingDef(id: string) {
  const e = content.endings.find((x) => x.id === id);
  if (!e) throw new Error(`ending not found: ${id}`);
  return e;
}