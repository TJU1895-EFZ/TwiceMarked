import type { CardStatus, ProphecyCard } from '../types';
import { useGameStore } from '../store/gameStore';
import { adjudicationUnavailable } from '../engine/adjudicate';

const STATUS_LABEL: Record<CardStatus, string> = {
  unresolved: '未裁定',
  resolved_literal: '已裁定：字面',
  resolved_metaphor: '已裁定：隐喻',
  resolved_cultural: '已裁定：文化变体',
  resolved_refused: '已裁定：拒绝履行',
};

const CHOICE_LABEL = {
  literal: '字面解释',
  metaphor: '隐喻解释',
  cultural: '文化变体',
  refused: '拒绝履行',
} as const;

export function ProphecyCardView({
  card,
  status,
  onAdjudicate,
  canAct,
}: {
  card: ProphecyCard;
  status: CardStatus;
  onAdjudicate: () => void;
  canAct: boolean;
}) {
  const s = useGameStore((st) => st.state);
  const unresolved = status === 'unresolved';
  return (
    <div className={`prophecy-card type-${card.type} ${unresolved ? '' : 'resolved'}`}>
      <div className="pc-head">
        <span className="pc-title">{card.title}</span>
        {card.core && <span className="pc-core">核心</span>}
        <span className="pc-status">{STATUS_LABEL[status]}</span>
      </div>
      <div className="pc-source">{card.source}</div>
      <p className="pc-text">{card.textZh}</p>
      {unresolved && (
        <div className="pc-actions">
          <button disabled={!canAct} onClick={onAdjudicate}>裁定（1 行动点）</button>
        </div>
      )}
      {unresolved && (
        <div className="pc-hints">
          {(Object.keys(CHOICE_LABEL) as (keyof typeof CHOICE_LABEL)[]).map((c) => {
            const un = adjudicationUnavailable(s, card, c);
            return (
              <span key={c} className={`pc-hint ${un ? 'off' : 'on'}`}>
                {CHOICE_LABEL[c]}：{un ?? '可选'}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}