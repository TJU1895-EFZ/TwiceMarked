import { useEffect, useState } from 'react';
import { useGameStore } from './store/gameStore';
import { validateContent } from './engine/content';
import { saveGame, loadGame, hasSave, deleteSave } from './persistence/save';
import { NodeView } from './components/NodeView';
import { EndingView } from './components/EndingView';
import { GuideModal, hasSeenGuide } from './components/GuideModal';

export default function App() {
  const s = useGameStore((st) => st.state);
  const loadState = useGameStore((st) => st.loadState);
  const reset = useGameStore((st) => st.reset);
  const [showGuide, setShowGuide] = useState(false);

  // 加载期内容校验
  useEffect(() => {
    const errors = validateContent();
    if (errors.length > 0) {
      console.error('内容校验失败：', errors);
    }
  }, []);

  // 开局首次进入显示新手指引
  useEffect(() => {
    if (!hasSeenGuide()) setShowGuide(true);
  }, []);

  // 自动存档：状态变化即写入
  useEffect(() => {
    saveGame(s);
  }, [s]);

  const inEnding = s.phase !== 'map';

  return (
    <div className="app">
      <header className="app-header">
        <h1>双痕 <small>TwiceMarked — Twice to Live, Twice to Die</small></h1>
        <div className="header-actions">
          <button onClick={() => setShowGuide(true)}>新手指引</button>
          {hasSave() && (
            <button onClick={() => { const g = loadGame(); if (g) loadState(g); }}>读档</button>
          )}
          <button onClick={() => { if (confirm('放弃当前进度并重新开始？')) { deleteSave(); reset(); } }}>
            新游戏
          </button>
        </div>
      </header>
      {inEnding ? <EndingView /> : <NodeView />}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}
    </div>
  );
}