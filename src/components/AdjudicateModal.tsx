// 裁定弹窗：四选项按条件置灰 + 后果预览。
import { useState } from 'react';
import type { AdjudicationType, ProphecyCard } from '../types';
import { useGameStore } from '../store/gameStore';
import { adjudicationUnavailable } from '../engine/adjudicate';

const CHOICES: { key: AdjudicationType; label: string; desc: string }[] = [
  { key: 'literal', label: '字面解释', desc: '预言之债+1；稳定执行；裂痕不变' },
  { key: 'metaphor', label: '隐喻解释', desc: '解释权-1；预言之债+1；世界裂痕+1；解锁轴方向' },
  { key: 'cultural', label: '文化变体', desc: '需变体残片；残片转为暗影残片；解锁文化路线' },
  { key: 'refused', label: '拒绝履行', desc: '暗影+2；非核心：裂痕+2 威名-1；核心：预言之债+2 否定核心+1' },
];

export function AdjudicateModal({
  card,
  onClose,
}: {
  card: ProphecyCard;
  onClose: () => void;
}) {
  const s = useGameStore((st) => st.state);
  const doAdjudicate = useGameStore((st) => st.doAdjudicate);
  const [selected, setSelected] = useState<AdjudicationType | null>(null);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>裁定：{card.title}</h3>
        <p className="modal-text">{card.textZh}</p>
        {card.core && <p className="modal-core-warn">核心条款：不可撕毁，只能决定履行方式或承担拒绝后果。</p>}
        <div className="modal-choices">
          {CHOICES.map((c) => {
            const unavailable = adjudicationUnavailable(s, card, c.key);
            return (
              <button
                key={c.key}
                disabled={unavailable !== null}
                className={selected === c.key ? 'selected' : ''}
                onClick={() => setSelected(c.key)}
                title={unavailable ?? c.desc}
              >
                <strong>{c.label}</strong>
                <span>{unavailable ?? c.desc}</span>
              </button>
            );
          })}
        </div>
        <div className="modal-actions">
          <button disabled={!selected} onClick={() => { if (selected) { doAdjudicate(card.id, selected); onClose(); } }}>
            确认裁定（锁定，不可撤销）
          </button>
          <button onClick={onClose}>取消</button>
        </div>
      </div>
    </div>
  );
}