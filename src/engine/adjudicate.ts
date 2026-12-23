// 裁定引擎：四种裁定 + 自动字面结算 + 注释本写入。
// 硬规则：只有 unresolved 可裁定；裁定即锁定；离开节点未裁定牌自动字面结算。
import type {
  AdjudicationEffectDef,
  AdjudicationType,
  AnnotationEntry,
  GameState,
  NodeId,
  ProphecyCard,
} from '../types';
import { content, getCard } from './content.ts';
import { applyEffect } from './effects.ts';

const B = content.balance;

export function writeAnnotation(
  state: GameState,
  entry: Omit<AnnotationEntry, 'timestamp' | 'nodeId'>,
): void {
  state.log.push({
    timestamp: Date.now(),
    nodeId: state.currentNode,
    ...entry,
  });
}

/** 裁定条件校验。返回 null 表示可选，否则返回不可选原因（UI 置灰提示）。 */
export function adjudicationUnavailable(
  state: GameState,
  card: ProphecyCard,
  choice: AdjudicationType,
): string | null {
  if (state.cardStatuses[card.id] !== 'unresolved') return '该牌已裁定，不可重复裁定';
  if (state.actionPoints < 1) return '行动点不足';
  const interp = card.interpretations[choice];
  if (choice === 'metaphor') {
    if (!interp) return '此条款无隐喻解释';
    if (state.interpretationPoints < (interp.costInterpretation ?? 1)) return '解释权不足';
  }
  if (choice === 'cultural') {
    if (!interp?.requires) return '此条款无文化变体';
    if (!state.ownedFragments.includes(interp.requires)) return `缺少变体残片「${interp.requires}」`;
  }
  if (choice === 'literal' && !interp && card.type !== 'cultural') return '此条款无字面解释';
  return null;
}

function defaultRefused(card: ProphecyCard): AdjudicationEffectDef {
  return card.core
    ? { shadow: 2, debt: 2, deniedCore: 1, shadowShard: 1 }
    : { shadow: 2, crack: 2, fame: -1, shadowShard: 1 };
}

/** 执行一次裁定。调用前须确认 adjudicationUnavailable 为 null。 */
export function adjudicate(state: GameState, cardId: string, choice: AdjudicationType): void {
  const card = getCard(cardId);
  if (state.cardStatuses[cardId] !== 'unresolved') {
    throw new Error(`card ${cardId} already resolved`);
  }
  if (state.actionPoints < 1) throw new Error('not enough action points');

  const interp = card.interpretations[choice];
  let effect: AdjudicationEffectDef;
  if (choice === 'refused') {
    effect = interp ?? defaultRefused(card);
  } else {
    if (!interp) throw new Error(`card ${cardId} has no ${choice} interpretation`);
    effect = interp;
  }

  // 应用效果（costInterpretation 单独扣，不进 applyEffect）
  const costIp = choice === 'metaphor' ? (effect.costInterpretation ?? 1) : 0;
  const summary = applyEffect(state, effect, B);
  if (costIp > 0) {
    state.interpretationPoints = Math.max(0, state.interpretationPoints - costIp);
  }
  state.actionPoints -= 1;

  // 文化变体：原残片归档为暗影残片
  if (choice === 'cultural' && effect.requires) {
    const idx = state.ownedFragments.indexOf(effect.requires);
    if (idx >= 0) state.ownedFragments.splice(idx, 1);
    state.shadowShards += 0; // shadowShard 已在 effect 中计入
  }

  state.cardStatuses[cardId] = ('resolved_' + choice) as GameState['cardStatuses'][string];

  writeAnnotation(state, {
    cardId,
    kind: choice === 'refused' || choice !== 'literal' ? 'adjudication' : 'adjudication',
    choice,
    effectsSummaryZh: summary + (costIp ? `；解释权 -${costIp}` : ''),
  });
}

/** 离开节点：所有 unresolved 牌自动按字面结算。 */
export function autoResolveUnresolved(state: GameState): void {
  const node = content.nodes.find((n) => n.id === state.currentNode);
  if (!node) return;
  for (const cardId of node.prophecyCardIds) {
    if (state.cardStatuses[cardId] === 'unresolved') {
      const card = getCard(cardId);
      const effect = card.interpretations.literal ?? {};
      const summary = applyEffect(state, effect, B);
      state.cardStatuses[cardId] = 'resolved_literal';
      writeAnnotation(state, {
        cardId,
        kind: 'auto_literal',
        choice: 'literal(auto)',
        effectsSummaryZh: `离开时自动字面结算：${summary}`,
      });
    }
  }
}

export function canEnterEnding(state: GameState): boolean {
  const hasAllMarks =
    state.marks.heron >= B.heronMax && state.marks.dragon >= B.dragonMax;
  const hasCoreFragment = content.prophecies.some(
    (p) => p.core && state.ownedFragments.includes(p.id),
  );
  return hasAllMarks && hasCoreFragment;
}

export function travelTo(state: GameState, nextNode: NodeId): void {
  state.currentNode = nextNode;
  state.actionPoints = B.actionPointsPerNode;
  state.interpretationPoints = Math.min(
    B.interpretationMax,
    state.interpretationPoints + B.interpretationRegenPerNode,
  );
  writeAnnotation(state, { kind: 'travel', choice: nextNode, effectsSummaryZh: `抵达「${nextNode}」` });
}