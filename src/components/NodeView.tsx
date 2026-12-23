import { useState } from 'react';
import type { ProphecyCard } from '../types';
import { useGameStore } from '../store/gameStore';
import { getNode, getCard, getNodeEvents } from '../engine/content';
import { canEnterEnding } from '../engine/adjudicate';
import { ResourcePanel } from './ResourcePanel';
import { ProphecyCardView } from './ProphecyCard';
import { EventCardView } from './EventCard';
import { AdjudicateModal } from './AdjudicateModal';
import { AnnotationBook } from './AnnotationBook';

export function NodeView() {
  const s = useGameStore((st) => st.state);
  const { investigate, doSpecialAction, endNode } = useGameStore.getState();
  const [modalCard, setModalCard] = useState<ProphecyCard | null>(null);

  const node = getNode(s.currentNode);
  const events = getNodeEvents(s.currentNode);
  const cards = node.prophecyCardIds.map(getCard);
  const hasAp = s.actionPoints >= 1;

  return (
    <div className="node-view">
      <ResourcePanel />
      <main className="node-main">
        <h2>{node.titleZh}</h2>
        <p className="node-intro">{node.introZh}</p>

        {s.currentNode === 'shayol_ghol' && !canEnterEnding(s) && (
          <p className="ending-blocked-warn">
            ⚠ 终局之门未开：需要苍鹭印记 {s.marks.heron}/2、龙印记 {s.marks.dragon}/2，
            并持有至少一张核心残片（对金框核心预言牌做"字面解释"即可获得）。
            若强行"结束节点"，将直接落入无尽轮回。
          </p>
        )}
        {s.currentNode === 'shayol_ghol' && canEnterEnding(s) && (
          <p className="ending-ready">✦ 四印记集齐，核心残片在手——"结束节点"踏入终局：血染黑岩。</p>
        )}

        <section>
          <h3>预言条款牌</h3>
          {cards.map((card) => (
            <ProphecyCardView
              key={card.id}
              card={card}
              status={s.cardStatuses[card.id]}
              canAct={hasAp}
              onAdjudicate={() => setModalCard(card)}
            />
          ))}
        </section>

        {modalCard && (
          <AdjudicateModal card={modalCard} onClose={() => setModalCard(null)} />
        )}

        <section>
          <h3>事件牌（调查）</h3>
          <div className="event-grid">
            {events.map((ev) => (
              <EventCardView
                key={ev.id}
                card={ev}
                used={s.usedEventCardIds.includes(ev.id)}
                canAct={hasAp}
                onInvestigate={() => investigate(ev.id)}
              />
            ))}
          </div>
        </section>

        <section>
          <h3>行动</h3>
          <div className="action-row">
            {node.specialActions.map((a) => {
              const used = a.onceOnly !== false && s.usedSpecialActionIds.includes(a.id);
              const blocked = a.requiresFragment && !s.ownedFragments.includes(a.requiresFragment);
              return (
                <button
                  key={a.id}
                  disabled={used || blocked || !hasAp}
                  title={a.descZh}
                  onClick={() => doSpecialAction(a.id)}
                >
                  {a.label}{used ? '（已用）' : ''}
                </button>
              );
            })}
            <button className="end-node" onClick={endNode}>
              结束节点（未裁定牌自动字面结算）
            </button>
          </div>
        </section>

        <AnnotationBook />
      </main>
    </div>
  );
}