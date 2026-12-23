// 新手指引弹窗：开局首次进入自动显示，可跳过；之后可从顶栏重新打开。
const GUIDE_KEY = 'twice_marked_guide_seen_v1';

export function hasSeenGuide(): boolean {
  return localStorage.getItem(GUIDE_KEY) === '1';
}

export function markGuideSeen(): void {
  localStorage.setItem(GUIDE_KEY, '1');
}

export function GuideModal({ onClose }: { onClose: () => void }) {
  const skip = () => {
    markGuideSeen();
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={skip}>
      <div className="modal guide-modal" onClick={(e) => e.stopPropagation()}>
        <h3>《双痕》三分钟上手</h3>
        <p className="guide-lead">
          <strong>你拿到的不是一段故事，是一份合同。</strong>
          世上流传着关于你的预言。它们无法阻止、无法撕毁——你唯一能决定的是：
          <strong>怎么履行、谁来承担、付出什么代价</strong>。游戏结束时，所有选择统一结算成结局。
        </p>

        <h4>每个地方（节点）你做四件事</h4>
        <p>你每到一个地方有 <strong>3 点行动点</strong>，花完或主动"结束节点"就前往下一站：</p>
        <ol className="guide-list">
          <li>
            <strong>调查</strong>（1 点）— 翻开事件牌，拿线索、同伴、变体残片，或者抵挡暗影诱惑。
          </li>
          <li>
            <strong>裁定预言</strong>（1 点）— 每张预言牌只能裁定<strong>一次</strong>，四选一，落子无悔：
            <ul>
              <li><strong>字面</strong>：照字面执行。稳妥，欠下"预言之债"。</li>
              <li><strong>隐喻</strong>：花 1 点解释权，换个理解方式。解锁新路线，但世界会裂开一道缝。</li>
              <li><strong>文化变体</strong>：需要持有对应的异族残片。开启另一文明版本的命运。</li>
              <li><strong>拒绝履行</strong>：硬抗。暗影缠身；如果是<strong>核心条款</strong>（金框牌），代价翻倍。</li>
            </ul>
          </li>
          <li>
            <strong>行动</strong>（1 点）— 顺从、反抗、或做当地专属的事（定路径、公开宣告、接受前世记忆……）。<strong>四次印记</strong>都在这里落下。
          </li>
          <li>
            <strong>结束节点</strong>（不耗点）— 注意：<strong>没裁定的牌会自动按"字面"结算</strong>。拖延不是免费的。
          </li>
        </ol>

        <h4>你的目标：集齐四枚印记</h4>
        <ul className="guide-list">
          <li><strong>苍鹭 ×2</strong>：一次"定路径"，一次在海浪守望者"公开宣告"。</li>
          <li><strong>龙 ×2</strong>：一次在艾尔荒原"接受前世记忆"，一次在终局前付出代价（血/泪/爱/记忆）。</li>
        </ul>
        <p>
          集齐后 + 手握至少一张核心残片，才能走进终点<strong>沙约尔古尔</strong>，
          经历血染黑岩与两次黎明，迎来六种结局之一。
        </p>

        <h4>记住三句话</h4>
        <ol className="guide-list">
          <li><strong>预言不能违抗，只能选择如何履行。</strong></li>
          <li><strong>每次裁定都会写进你的轮回注释本，终局一页页翻账。</strong></li>
          <li><strong>先苍鹭后龙，你是合法的救世主；先龙后苍鹭，你是被记忆污染的真名。</strong>顺序本身就是玩法。</li>
        </ol>

        <div className="modal-actions">
          <button onClick={skip}>开始游戏</button>
          <button onClick={skip}>跳过</button>
        </div>
      </div>
    </div>
  );
}