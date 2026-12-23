import { useGameStore } from '../store/gameStore';

function Bar({ label, value, min, max }: { label: string; value: number; min: number; max: number }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="res-row">
      <span className="res-label">{label}</span>
      <div className="res-bar">
        <div className="res-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="res-value">{value}</span>
    </div>
  );
}

export function ResourcePanel() {
  const s = useGameStore((st) => st.state);
  return (
    <aside className="resource-panel">
      <h3>资源</h3>
      <div className="res-row">
        <span className="res-label">行动点</span>
        <span className="res-value ap">{'◆'.repeat(s.actionPoints)}{'◇'.repeat(Math.max(0, 3 - s.actionPoints))}</span>
      </div>
      <Bar label="解释权" value={s.interpretationPoints} min={0} max={3} />
      <Bar label="预言之债" value={s.prophecyDebt} min={0} max={8} />
      <Bar label="暗影侵蚀" value={s.shadow} min={0} max={10} />
      <Bar label="世界裂痕" value={s.worldCrack} min={0} max={10} />
      <Bar label="真龙威名" value={s.fame} min={-5} max={5} />
      <Bar label="破晓/焚世" value={s.dawnBurnAxis} min={-5} max={5} />
      <Bar label="石心/火魂" value={s.stoneHeartAxis} min={-5} max={5} />
      <div className="res-row">
        <span className="res-label">苍鹭印记</span>
        <span className="res-value">{s.marks.heron}/2</span>
      </div>
      <div className="res-row">
        <span className="res-label">龙印记</span>
        <span className="res-value">{s.marks.dragon}/2</span>
      </div>
      <div className="res-row">
        <span className="res-label">关键标记</span>
        <span className="res-value">
          {(['blood', 'tears', 'love', 'memory'] as const)
            .map((k) => ({ blood: '血', tears: '泪', love: '爱', memory: '忆' })[k])
            .filter((_, i) => Object.values(s.keyFlags)[i])
            .join(' ') || '—'}
        </span>
      </div>
      <div className="res-row">
        <span className="res-label">否定核心</span>
        <span className="res-value">{s.deniedCoreCount}</span>
      </div>
      <div className="res-row">
        <span className="res-label">暗影残片</span>
        <span className="res-value">{s.shadowShards}</span>
      </div>
      {s.ownedFragments.length > 0 && (
        <div className="fragments">
          <span className="res-label">持有残片</span>
          <ul>
            {s.ownedFragments.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}