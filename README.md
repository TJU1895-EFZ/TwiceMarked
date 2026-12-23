# 双痕 TwiceMarked

> Twice to Live, Twice to Die / 两次为生，两次为死

单人叙事策略 RPG 原型：预言博弈游戏。预言是合同，不能撕毁，只能决定如何履行。

## 运行

```bash
npm install
npm run dev        # 开发
npm run build      # 构建
node --experimental-strip-types src/engine/test.ts   # 引擎冒烟测试（33 项）
```

## 结构

- `content/` — 预言卡、节点、事件牌、结局（JSON 驱动）
- `data/balance.json` — 全部数值上下限与裁定基础数值
- `src/engine/` — 裁定引擎、效果应用器（唯一数值出口，统一 clamp）、结局判定、内容校验
- `src/store/gameStore.ts` — Zustand 状态机（节点流程 + 终局流程）
- `src/persistence/save.ts` — localStorage 存档/读档（带版本号）

## 硬规则

1. 每节点恰好 2 张预言条款牌，每张只能裁定一次，裁定即锁定。
2. 离开节点时未裁定牌自动按字面结算并写入轮回注释本。
3. "结束节点"不耗行动点并触发旅行；进新节点行动点重置 3、解释权 +1（上限 3）。
4. 四印记（2 苍鹭 + 2 龙）集齐 + 持核心残片后锁定终局。
5. 所有资源经 clamp，不越界、不负数（轴类资源下限 -5）。

## 版权

预言文本均为原创化改写摘要，非《时光之轮》原文。游戏机制与数据结构独立实现。