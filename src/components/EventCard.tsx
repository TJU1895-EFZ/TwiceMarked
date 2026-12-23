import type { EventCard } from '../types';

const KIND_LABEL: Record<EventCard['kind'], string> = {
  clue: '线索',
  companion: '同伴',
  cost: '代价',
  shadow_temptation: '暗影诱惑',
  variant_fragment: '变体残片',
};

export function EventCardView({
  card,
  used,
  canAct,
  onInvestigate,
}: {
  card: EventCard;
  used: boolean;
  canAct: boolean;
  onInvestigate: () => void;
}) {
  return (
    <div className={`event-card kind-${card.kind} ${used ? 'used' : ''}`}>
      <div className="ec-head">
        <span className="ec-kind">{KIND_LABEL[card.kind]}</span>
        <span className="ec-title">{card.titleZh}</span>
      </div>
      <p className="ec-text">{card.textZh}</p>
      {!used && (
        <button disabled={!canAct} onClick={onInvestigate}>调查（1 行动点）</button>
      )}
      {used && <span className="ec-used">已调查</span>}
    </div>
  );
}