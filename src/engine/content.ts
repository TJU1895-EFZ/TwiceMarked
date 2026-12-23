// 内容加载与加载期校验。
import type { ContentBundle, NodeDef, ProphecyCard } from '../types';
import propheciesJson from '../../content/prophecies.json' with { type: 'json' };
import nodesJson from '../../content/nodes.json' with { type: 'json' };
import eventsJson from '../../content/events.json' with { type: 'json' };
import endingsJson from '../../content/endings.json' with { type: 'json' };
import balanceJson from '../../data/balance.json' with { type: 'json' };

export const content: ContentBundle = {
  prophecies: propheciesJson as ProphecyCard[],
  nodes: nodesJson as NodeDef[],
  events: eventsJson as never,
  endings: endingsJson as never,
  balance: balanceJson as never,
};

export function getCard(id: string): ProphecyCard {
  const c = content.prophecies.find((p) => p.id === id);
  if (!c) throw new Error(`prophecy not found: ${id}`);
  return c;
}

export function getNode(id: string): NodeDef {
  const n = content.nodes.find((x) => x.id === id);
  if (!n) throw new Error(`node not found: ${id}`);
  return n;
}

export function getNodeEvents(nodeId: string) {
  return content.events.filter((e) => e.nodeId === nodeId);
}

export function nextNodeId(nodeId: string): string | null {
  const sorted = [...content.nodes].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((n) => n.id === nodeId);
  if (idx < 0 || idx === sorted.length - 1) return null;
  return sorted[idx + 1].id;
}

/** 加载期校验：引用完整性 + 硬规则。开发期即抛错。 */
export function validateContent(): string[] {
  const errors: string[] = [];
  const prophecyIds = new Set(content.prophecies.map((p) => p.id));
  const eventIds = new Set(content.events.map((e) => e.id));
  const nodeIds = new Set(content.nodes.map((n) => n.id));

  // 每节点恰好 2 张条款牌
  for (const n of content.nodes) {
    if (n.prophecyCardIds.length !== 2) {
      errors.push(`node ${n.id}: 必须恰好 2 张预言条款牌，实际 ${n.prophecyCardIds.length}`);
    }
    for (const pid of n.prophecyCardIds) {
      if (!prophecyIds.has(pid)) errors.push(`node ${n.id}: 未知条款牌 ${pid}`);
    }
    for (const eid of n.eventCardIds) {
      if (!eventIds.has(eid)) errors.push(`node ${n.id}: 未知事件牌 ${eid}`);
    }
    if (!nodeIds.has(n.id)) errors.push(`unknown node ${n.id}`);
  }

  // 非 cultural 卡必须有 literal 定义（auto_literal 兜底需要）
  for (const p of content.prophecies) {
    if (p.type !== 'cultural' && !p.interpretations.literal) {
      errors.push(`prophecy ${p.id}: 缺少 literal 定义（auto_literal 兜底需要）`);
    }
    if (p.interpretations.cultural?.requires && !prophecyIds.has(p.interpretations.cultural.requires)) {
      // requires 指向残片 id（可能来自事件牌 grantFragment），检查事件牌
      const fragFromEvents = content.events.some(
        (e) => (e.effects.grantFragment ?? e.effects.mark) === p.interpretations.cultural!.requires,
      );
      if (!fragFromEvents) errors.push(`prophecy ${p.id}: cultural requires 未知残片 ${p.interpretations.cultural.requires}`);
    }
  }

  // 事件牌 nodeId 合法
  for (const e of content.events) {
    if (!nodeIds.has(e.nodeId)) errors.push(`event ${e.id}: 未知节点 ${e.nodeId}`);
  }

  return errors;
}