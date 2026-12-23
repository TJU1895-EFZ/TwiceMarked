// 引擎冒烟测试：node --experimental-strip-types src/engine/test.ts
// 覆盖：内容校验、裁定四方式、自动字面结算、clamp 边界、印记锁定、6 结局可达。
import { validateContent, content } from './content.ts';
import { createInitialState } from '../store/testHelpers.ts';
import { adjudicate, adjudicationUnavailable, autoResolveUnresolved, canEnterEnding, travelTo } from './adjudicate.ts';
import { evaluateEnding } from './ending.ts';
import type { GameState } from '../types.ts';

declare const process: { exit(code: number): void };

let passed = 0;
let failed = 0;
function check(name: string, cond: boolean) {
  if (cond) { passed++; console.log(`  ok  ${name}`); }
  else { failed++; console.error(`FAIL  ${name}`); }
}

// ---- 内容校验 ----
console.log('内容校验：');
const errors = validateContent();
check('validateContent 无错误', errors.length === 0);
if (errors.length) console.error(errors);

// ---- 裁定四方式 ----
console.log('裁定系统：');
{
  const s = createInitialState();
  // 文化变体：缺残片时不可用
  const card = content.prophecies.find((p) => p.id === 'prophecy_birth_dragonmount')!;
  check('文化变体缺残片置灰', adjudicationUnavailable(s, card, 'cultural') !== null);
  // 字面
  adjudicate(s, 'prophecy_birth_dragonmount', 'literal');
  check('字面：债+1', s.prophecyDebt === 1);
  check('字面：牌锁定', s.cardStatuses['prophecy_birth_dragonmount'] === 'resolved_literal');
  check('字面：行动点-1', s.actionPoints === 2);
  // 重复裁定被拒
  check('重复裁定被拒', adjudicationUnavailable(s, card, 'literal') !== null);
  // 隐喻：耗解释权
  const ipBefore = s.interpretationPoints;
  adjudicate(s, 'prophecy_unmarried_maiden', 'metaphor');
  check('隐喻：解释权-1', s.interpretationPoints === ipBefore - 1);
  check('隐喻：裂痕+1', s.worldCrack === 1);
  // 拒绝履行（非核心）
  adjudicate(s, 'prophecy_chain_breaker', 'refused');
  check('拒绝非核心：暗影+2', s.shadow === 2);
  check('拒绝非核心：暗影残片+1', s.shadowShards === 1);
  // 拒绝核心（补行动点）
  s.actionPoints = 3;
  adjudicate(s, 'prophecy_dragon_twin_fate', 'refused');
  check('拒绝核心：否定核心+1', s.deniedCoreCount === 1);
  check('拒绝核心：债+2', s.prophecyDebt === 4);
}

// ---- clamp 边界 ----
console.log('数值边界：');
{
  const s = createInitialState();
  s.shadow = 9;
  // 通过拒绝非核心加暗影 2，应 clamp 到 10
  adjudicate(s, 'prophecy_chain_breaker', 'refused');
  check('暗影 clamp 到 10', s.shadow === 10);
  s.fame = 5;
  adjudicate(s, 'prophecy_unmarried_maiden', 'refused'); // fame -1 → clamp 保持 5? no: 5-1=4
  check('威名可减', s.fame === 4);
}

// ---- 自动字面结算 ----
console.log('自动结算：');
{
  const s = createInitialState();
  autoResolveUnresolved(s);
  const dmNode = content.nodes.find((n) => n.id === 'dragonmount')!;
  check('离节点：两张牌均 resolved_literal',
    dmNode.prophecyCardIds.every((id) => s.cardStatuses[id] === 'resolved_literal'));
  check('自动结算写入注释本', s.log.some((e) => e.kind === 'auto_literal'));
  check('自动结算加债', s.prophecyDebt === 2);
}

// ---- 印记与终局锁定 ----
console.log('印记与终局：');
{
  const s = createInitialState();
  s.marks.heron = 2;
  s.marks.dragon = 2;
  s.ownedFragments.push('prophecy_dragon_twin_fate'); // 核心残片
  check('四印记+核心残片可进终局', canEnterEnding(s));
  s.ownedFragments = [];
  check('缺核心残片不可进终局', !canEnterEnding(s));
}

// ---- 6 结局可达 ----
console.log('结局判定：');
function baseState(): GameState {
  const s = createInitialState();
  s.bloodStainedBlackrock = true;
  return s;
}
{
  const s1 = baseState(); s1.shadow = 8;
  check('结局1 暗影覆盖', evaluateEnding(s1) === 'ending_shadow_cover');
  const s1b = baseState(); s1b.deniedCoreCount = 2;
  check('结局1b 否定核心>=2', evaluateEnding(s1b) === 'ending_shadow_cover');

  const s2 = baseState(); s2.ownedFragments.push('fragment_esaneth_reincarnation'); s2.finalChoice = 'kneel_to_crystal';
  check('结局2 埃萨尼克秩序', evaluateEnding(s2) === 'ending_esaneth_order');

  const s3 = baseState(); s3.dawnBurnAxis = 4; s3.marks.dragon = 2; s3.worldCrack = 7;
  check('结局3 焚世新生', evaluateEnding(s3) === 'ending_burning_rebirth');

  const s4 = baseState(); s4.keyFlags.tears = true; s4.keyFlags.love = true; s4.marks.heron = 2;
  check('结局4 光之救赎', evaluateEnding(s4) === 'ending_light_redemption');

  const s5 = baseState(); s5.keyFlags.blood = true; s5.worldCrack = 5;
  check('结局5 痛苦救赎', evaluateEnding(s5) === 'ending_pain_redemption');

  const s6 = createInitialState();
  check('结局6 无尽轮回', evaluateEnding(s6) === 'ending_endless_cycle');
}

// ---- 核心残片可达性：前 4 个节点必须至少有一张核心牌 ----
{
  const coreIds = new Set(content.prophecies.filter((p) => p.core).map((p) => p.id));
  const earlyNodes = content.nodes.filter((n) => n.id !== 'shayol_ghol');
  const reachable = earlyNodes.some((n) => n.prophecyCardIds.some((id) => coreIds.has(id)));
  check('前 4 节点至少 1 张核心牌（终局不死锁）', reachable);
  // 牌不重复分配
  const allAssigned = content.nodes.flatMap((n) => n.prophecyCardIds);
  check('条款牌无重复分配', new Set(allAssigned).size === allAssigned.length);
}

// ---- 全流程走通：龙山山坡 → 沙约尔古尔 ----
console.log('全流程：');
{
  const s = createInitialState();
  travelTo(s, 'tworivers');
  travelTo(s, 'aiel_wilds');
  travelTo(s, 'wave_watchers');
  travelTo(s, 'shayol_ghol');
  check('可抵达沙约尔古尔', s.currentNode === 'shayol_ghol');
  check('旅行重置行动点', s.actionPoints === 3);
  check('解释权恢复（上限3）', s.interpretationPoints <= 3);
  // 节点定义完整性
  check('5 个节点齐全', content.nodes.length === 5);
  check('预言卡 >= 12', content.prophecies.length >= 12);
  check('事件牌 >= 15', content.events.length >= 15);
  check('结局 = 6', content.endings.length === 6);
}

console.log(`\n结果：${passed} 通过，${failed} 失败`);
if (failed > 0) process.exit(1);