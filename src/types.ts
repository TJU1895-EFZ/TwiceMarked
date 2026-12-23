// 全部类型定义。代码字段 camelCase，内容 id 小写下划线。

export type NodeId =
  | 'dragonmount'
  | 'tworivers'
  | 'aiel_wilds'
  | 'wave_watchers'
  | 'shayol_ghol';

export type CardStatus =
  | 'unresolved'
  | 'resolved_literal'
  | 'resolved_metaphor'
  | 'resolved_cultural'
  | 'resolved_refused';

export type AdjudicationType = 'literal' | 'metaphor' | 'cultural' | 'refused';

export type ProphecyType = 'core' | 'birth' | 'mark' | 'cost' | 'cultural';

export type KeyFlagName = 'blood' | 'tears' | 'love' | 'memory';

export type AxisName = 'dawnBurn' | 'stoneHeart';

export type AxisDirection = 'dawn' | 'burn' | 'stone' | 'fire';

export type MarkName = 'heron' | 'dragon';

export type Phase =
  | 'map'
  | 'ending_setup'
  | 'ending_dawn1'
  | 'ending_dawn2'
  | 'ended';

/** 裁定/事件效果。全部字段可选，由引擎逐项应用并 clamp。 */
export interface AdjudicationEffect {
  debt?: number; // 预言之债增量
  crack?: number; // 世界裂痕增量
  shadow?: number; // 暗影增量
  fame?: number; // 威名增量
  costInterpretation?: number; // 消耗解释权（隐喻默认 1）
  deniedCore?: number; // 否定核心计数增量
  shadowShard?: number; // 暗影残片增量
  mark?: string; // 'heron' | 'dragon' 或普通残片 id
  keyFlag?: KeyFlagName;
  unlockAxis?: AxisDirection;
  axisDelta?: { axis: AxisName; delta: number };
  unlockRoute?: string;
  grantFragment?: string; // 获得残片 id
  interpretationPoints?: number; // 解释权直接增减（正数恢复）
}

export interface AdjudicationEffectDef extends AdjudicationEffect {
  requires?: string; // cultural 专用：所需变体残片 id
}

export interface ProphecyCard {
  id: string;
  title: string;
  source: string;
  type: ProphecyType;
  core: boolean;
  textZh: string;
  tags: string[];
  interpretations: {
    literal?: AdjudicationEffectDef;
    metaphor?: AdjudicationEffectDef;
    cultural?: AdjudicationEffectDef;
    refused?: AdjudicationEffectDef;
  };
}

export type EventKind =
  | 'clue'
  | 'companion'
  | 'cost'
  | 'shadow_temptation'
  | 'variant_fragment';

export interface EventCard {
  id: string;
  nodeId: NodeId;
  kind: EventKind;
  titleZh: string;
  textZh: string;
  effects: AdjudicationEffect;
  onceOnly: boolean;
}

/** 节点专属行动（顺从/反抗/公开宣告 或 印记授予动作）。 */
export interface SpecialAction {
  id: string;
  label: string; // 按钮文案，如“定路径”“公开宣告”“接受前世记忆”
  actionKind: 'obey' | 'defy' | 'proclaim' | 'ritual';
  descZh: string;
  effects: AdjudicationEffect;
  /** 授予印记（叙事锁）；走 grantMark 而非普通 mark 字段。 */
  grantMark?: MarkName;
  /** 需要持有某残片才可用。 */
  requiresFragment?: string;
  /** 一次性（默认 true）。 */
  onceOnly?: boolean;
}

export interface NodeDef {
  id: NodeId;
  order: number;
  titleZh: string;
  introZh: string;
  eventCardIds: string[];
  prophecyCardIds: string[]; // 硬规则：恰好 2 张
  specialActions: SpecialAction[];
}

export interface EndingDef {
  id: string;
  titleZh: string;
  priority: number; // 1 最高
  textZh: string;
}

export interface AnnotationEntry {
  timestamp: number;
  nodeId: NodeId;
  cardId?: string;
  kind:
    | 'adjudication'
    | 'event'
    | 'mark'
    | 'travel'
    | 'auto_literal'
    | 'action'
    | 'ending';
  choice: string;
  effectsSummaryZh: string;
}

export interface GameState {
  phase: Phase;
  currentNode: NodeId;
  actionPoints: number;
  interpretationPoints: number;
  prophecyDebt: number;
  shadow: number;
  worldCrack: number;
  fame: number;
  dawnBurnAxis: number; // 负=破晓，正=焚世
  stoneHeartAxis: number; // 正=石心，负=火魂
  marks: { heron: number; dragon: number };
  keyFlags: Record<KeyFlagName, boolean>;
  deniedCoreCount: number;
  shadowShards: number;
  ownedFragments: string[];
  cardStatuses: Record<string, CardStatus>;
  usedEventCardIds: string[];
  usedSpecialActionIds: string[];
  routes: string[];
  markOrder: MarkName[];
  bloodStainedBlackrock: boolean;
  finalChoice: string | null; // 终局选择，如 'kneel_to_crystal'
  endingId: string | null;
  log: AnnotationEntry[];
}

export interface BalanceConfig {
  actionPointsPerNode: number;
  interpretationStart: number;
  interpretationMax: number;
  interpretationRegenPerNode: number;
  debtMax: number;
  shadowMax: number;
  crackMax: number;
  axisMin: number;
  axisMax: number;
  fameMin: number;
  fameMax: number;
  heronMax: number;
  dragonMax: number;
  /** 结局阈值 */
  shadowCoverThreshold: number;
  deniedCoreThreshold: number;
  burnRebirthAxisMin: number;
  burnRebirthCrackMin: number;
  lightRedemptionShadowMax: number;
  painRedemptionCrackMin: number;
}

export interface ContentBundle {
  prophecies: ProphecyCard[];
  nodes: NodeDef[];
  events: EventCard[];
  endings: EndingDef[];
  balance: BalanceConfig;
}