// 终局视图：ending_setup（血染黑岩/下跪）→ dawn1（哀悼）→ dawn2（新生）→ ended（结局卡+结算单）。
import { useGameStore } from '../store/gameStore';
import { getEndingDef } from '../engine/ending';
import { content } from '../engine/content';
import { ResourcePanel } from './ResourcePanel';
import { AnnotationBook } from './AnnotationBook';

const ADJ_LABEL: Record<string, string> = {
  literal: '字面',
  metaphor: '隐喻',
  cultural: '文化变体',
  refused: '拒绝履行',
  'literal(auto)': '字面(自动)',
};

export function EndingView() {
  const s = useGameStore((st) => st.state);
  const { paySacrifice, chooseKneel, dawnMourn, dawnRebirth, reset } = useGameStore.getState();

  const adjudications = s.log.filter(
    (e) => e.kind === 'adjudication' || e.kind === 'auto_literal',
  );

  return (
    <div className="node-view">
      <ResourcePanel />
      <main className="node-main ending-main">
        {s.phase === 'ending_setup' && (
          <section>
            <h2>沙约尔古尔：血染黑岩</h2>
            <p>黑岩如断剑插向天空。预言要求一种牺牲。选择你必须付出的代价（龙第二次印记落下）：</p>
            <div className="action-row">
              <button onClick={() => paySacrifice('blood')}>付出：血</button>
              <button onClick={() => paySacrifice('tears')}>付出：泪</button>
              <button onClick={() => paySacrifice('love')}>付出：爱</button>
              <button onClick={() => paySacrifice('memory')}>付出：记忆</button>
            </div>
            {s.ownedFragments.includes('fragment_esaneth_reincarnation') && (
              <>
                <p>或者——</p>
                <div className="action-row">
                  <button className="danger" onClick={chooseKneel}>向水晶王座下跪（埃萨尼克路线）</button>
                </div>
              </>
            )}
          </section>
        )}

        {s.phase === 'ending_dawn1' && (
          <section>
            <h2>第一次黎明：哀悼</h2>
            <p>
              世界裂痕 {s.worldCrack}/10，暗影 {s.shadow}/10，预言之债 {s.prophecyDebt}/8。
              第一个黎明为哀悼而升：结算世界裂痕与死亡。
            </p>
            <div className="action-row">
              <button onClick={dawnMourn}>迎接第一个黎明</button>
            </div>
          </section>
        )}

        {s.phase === 'ending_dawn2' && (
          <section>
            <h2>第二次黎明：新生</h2>
            <p>第二个黎明为新生而升。所有印记、债务、注释在此统一结算。</p>
            <div className="action-row">
              <button onClick={dawnRebirth}>迎接第二个黎明（终局结算）</button>
            </div>
          </section>
        )}

        {s.phase === 'ended' && s.endingId && (
          <section className="ending-card">
            <div className="ending-badge">终局</div>
            <h2>{getEndingDef(s.endingId).titleZh}</h2>
            <p className="ending-text">{getEndingDef(s.endingId).textZh}</p>

            <h3 className="ending-summary-title">命运结算单</h3>
            <table className="ending-summary">
              <tbody>
                <tr><td>苍鹭印记</td><td>{s.marks.heron}/2（顺序：{s.markOrder.join(' → ') || '无'}）</td></tr>
                <tr><td>龙印记</td><td>{s.marks.dragon}/2</td></tr>
                <tr><td>关键标记</td><td>
                  {(['blood', 'tears', 'love', 'memory'] as const)
                    .map((k) => ({ blood: '血', tears: '泪', love: '爱', memory: '记忆' })[k])
                    .filter((_, i) => Object.values(s.keyFlags)[i])
                    .join('、') || '无'}
                </td></tr>
                <tr><td>血染黑岩</td><td>{s.bloodStainedBlackrock ? '是' : '否'}</td></tr>
                <tr><td>预言之债</td><td>{s.prophecyDebt}/8</td></tr>
                <tr><td>暗影侵蚀</td><td>{s.shadow}/10</td></tr>
                <tr><td>世界裂痕</td><td>{s.worldCrack}/10</td></tr>
                <tr><td>真龙威名</td><td>{s.fame}</td></tr>
                <tr><td>破晓/焚世轴</td><td>{s.dawnBurnAxis}（{s.dawnBurnAxis < 0 ? '破晓' : s.dawnBurnAxis > 0 ? '焚世' : '中立'}）</td></tr>
                <tr><td>石心/火魂轴</td><td>{s.stoneHeartAxis}（{s.stoneHeartAxis > 0 ? '石心' : s.stoneHeartAxis < 0 ? '火魂' : '中立'}）</td></tr>
                <tr><td>否定核心条款</td><td>{s.deniedCoreCount}</td></tr>
                <tr><td>暗影残片</td><td>{s.shadowShards}</td></tr>
              </tbody>
            </table>

            {adjudications.length > 0 && (
              <>
                <h3 className="ending-summary-title">裁定回顾（{adjudications.length} 次）</h3>
                <ul className="ending-adjudications">
                  {adjudications.map((e, i) => {
                    const card = content.prophecies.find((p) => p.id === e.cardId);
                    return (
                      <li key={i}>
                        <span className="ea-card">{card?.title ?? e.cardId}</span>
                        <span className="ea-choice">{ADJ_LABEL[e.choice] ?? e.choice}</span>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            <div className="action-row">
              <button onClick={reset}>重新开始（尝试不同结局）</button>
            </div>
          </section>
        )}

        <AnnotationBook />
      </main>
    </div>
  );
}