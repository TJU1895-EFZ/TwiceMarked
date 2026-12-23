// 轮回注释本：按节点分组展示 log。
import { useGameStore } from '../store/gameStore';
import { getNode } from '../engine/content';

const KIND_LABEL: Record<string, string> = {
  adjudication: '裁定',
  event: '事件',
  mark: '印记',
  travel: '旅行',
  auto_literal: '自动字面',
  action: '行动',
  ending: '终局',
};

export function AnnotationBook() {
  const log = useGameStore((st) => st.state.log);
  if (log.length === 0) return null;
  return (
    <section className="annotation-book">
      <h3>轮回注释本</h3>
      <ol>
        {log.map((entry, i) => (
          <li key={i}>
            <span className="ab-kind">[{KIND_LABEL[entry.kind] ?? entry.kind}]</span>
            <span className="ab-node">{getNode(entry.nodeId)?.titleZh ?? entry.nodeId}</span>
            <span className="ab-choice">{entry.cardId ? `${entry.cardId}·${entry.choice}` : entry.choice}</span>
            <span className="ab-effects">{entry.effectsSummaryZh}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}