// 效果应用器：唯一数值出口。所有资源经 clamp，任何情况下不越界。
import type {
  AdjudicationEffect,
  AxisName,
  GameState,
  MarkName,
  BalanceConfig,
} from '../types';

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

const MARK_NAMES: MarkName[] = ['heron', 'dragon'];

export function isMarkName(s: string): s is MarkName {
  return MARK_NAMES.includes(s as MarkName);
}

/** 授予印记（叙事锁）。返回 false 表示已达上限。 */
export function grantMark(state: GameState, mark: MarkName, balance: BalanceConfig): boolean {
  const max = mark === 'heron' ? balance.heronMax : balance.dragonMax;
  if (state.marks[mark] >= max) return false;
  state.marks[mark] += 1;
  state.markOrder.push(mark);
  return true;
}

/** 应用一个效果到状态。返回中文后果摘要（写入注释本）。 */
export function applyEffect(
  state: GameState,
  e: AdjudicationEffect,
  balance: BalanceConfig,
): string {
  const parts: string[] = [];

  if (e.debt) {
    const before = state.prophecyDebt;
    state.prophecyDebt = clamp(state.prophecyDebt + e.debt, 0, balance.debtMax);
    if (state.prophecyDebt !== before) parts.push(`预言之债 ${delta(before, state.prophecyDebt)}`);
  }
  if (e.crack) {
    const before = state.worldCrack;
    state.worldCrack = clamp(state.worldCrack + e.crack, 0, balance.crackMax);
    if (state.worldCrack !== before) parts.push(`世界裂痕 ${delta(before, state.worldCrack)}`);
  }
  if (e.shadow) {
    const before = state.shadow;
    state.shadow = clamp(state.shadow + e.shadow, 0, balance.shadowMax);
    if (state.shadow !== before) parts.push(`暗影 ${delta(before, state.shadow)}`);
  }
  if (e.fame) {
    const before = state.fame;
    state.fame = clamp(state.fame + e.fame, balance.fameMin, balance.fameMax);
    if (state.fame !== before) parts.push(`威名 ${delta(before, state.fame)}`);
  }
  if (e.interpretationPoints) {
    const before = state.interpretationPoints;
    state.interpretationPoints = clamp(
      state.interpretationPoints + e.interpretationPoints,
      0,
      balance.interpretationMax,
    );
    if (state.interpretationPoints !== before)
      parts.push(`解释权 ${delta(before, state.interpretationPoints)}`);
  }
  if (e.deniedCore) {
    state.deniedCoreCount += e.deniedCore;
    parts.push(`否定核心 +${e.deniedCore}`);
  }
  if (e.shadowShard) {
    state.shadowShards += e.shadowShard;
    parts.push(`暗影残片 +${e.shadowShard}`);
  }
  if (e.keyFlag && !state.keyFlags[e.keyFlag]) {
    state.keyFlags[e.keyFlag] = true;
    parts.push(`关键标记「${keyFlagZh(e.keyFlag)}」`);
  }
  if (e.mark) {
    if (isMarkName(e.mark)) {
      if (grantMark(state, e.mark, balance)) {
        parts.push(`${e.mark === 'heron' ? '苍鹭' : '龙'}印记 +1`);
      }
    } else if (!state.ownedFragments.includes(e.mark)) {
      state.ownedFragments.push(e.mark);
      parts.push(`获得残片「${e.mark}」`);
    }
  }
  if (e.grantFragment && !state.ownedFragments.includes(e.grantFragment)) {
    state.ownedFragments.push(e.grantFragment);
    parts.push(`获得残片「${e.grantFragment}」`);
  }
  if (e.unlockRoute && !state.routes.includes(e.unlockRoute)) {
    state.routes.push(e.unlockRoute);
    parts.push(`解锁路线「${e.unlockRoute}」`);
  }
  if (e.axisDelta) {
    applyAxis(state, e.axisDelta.axis, e.axisDelta.delta, balance, parts);
  }
  if (e.unlockAxis) {
    // 解锁双生轴方向：破晓/焚世/石心/火魂各推 1
    const map: Record<string, { axis: AxisName; delta: number }> = {
      dawn: { axis: 'dawnBurn', delta: -1 },
      burn: { axis: 'dawnBurn', delta: 1 },
      stone: { axis: 'stoneHeart', delta: 1 },
      fire: { axis: 'stoneHeart', delta: -1 },
    };
    const m = map[e.unlockAxis];
    applyAxis(state, m.axis, m.delta, balance, parts);
  }

  return parts.length > 0 ? parts.join('；') : '无直接数值变化';
}

function applyAxis(
  state: GameState,
  axis: AxisName,
  d: number,
  balance: BalanceConfig,
  parts: string[],
): void {
  const before = axis === 'dawnBurn' ? state.dawnBurnAxis : state.stoneHeartAxis;
  const after = clamp(before + d, balance.axisMin, balance.axisMax);
  if (axis === 'dawnBurn') state.dawnBurnAxis = after;
  else state.stoneHeartAxis = after;
  if (after !== before) {
    const label = axis === 'dawnBurn' ? '破晓/焚世轴' : '石心/火魂轴';
    parts.push(`${label} ${delta(before, after)}`);
  }
}

function delta(before: number, after: number): string {
  const d = after - before;
  return `${before} → ${after} (${d > 0 ? '+' : ''}${d})`;
}

export function keyFlagZh(f: 'blood' | 'tears' | 'love' | 'memory'): string {
  return { blood: '血', tears: '泪', love: '爱', memory: '记忆' }[f];
}