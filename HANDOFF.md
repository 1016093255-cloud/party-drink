# v244 大厅与斗牛

- 大厅按唯一游戏 ID 统计 25 款，4 分类。热门 4、扑克 14、竞技 4、经典 3。记分榜为工具。斗牛（牛牛）从经典移至扑克，入口 v244.html。
- 下架国王扑克牌、射龙门、手速之王、你画我猜、抢答王、你说我猜、记忆翻牌多人版（memorymulti）、谁最有可能，以及心动的匿名投票局、默契大考验、秘密任务、灵魂匹配、匿名信箱、今晚你选谁、心动温度计、恋爱红线、猜透你的心、午夜碰头。保留竞技 memory 与 memory241.js。
- bull244.js 负责房主发牌和结算，沿用 evalNiuNiu、chair236、credit101。

## v240 历史记录
- 移除整蛊标签及两真一假、终极二选一、谁是内鬼、国王下令、匿名爆料、心动连线（含心动入口），另下线幸运大逃杀、石头剪刀布、幸运拆弹。鳄鱼拔牙和气球爆炸仍在竞技。
- 入口 v240.html，联机层 stage226/room.js。hub.js 负责赛马选项同步、发起人洗牌与累计，race240.js、race240.css、race240/ 负责赛程和视觉。按完赛次序计整数口，冠军和跳过免喝，默认垫底 2 口，其余未中 1 口。测试见 tests/room240.cjs。

---
以下为 v226 历史记录，旧的待办和发布版本不适用于当前版本。

# 2026-12-31 18:00 +08:00 ｜ 鱼虾蟹交接
以下为写入时核对的状态。接手先复查分支、部署和线上资源，路径均相对本仓库根目录。

## 1. 正式预览与发布
- [v226 正式预览](https://1016093255-cloud.github.io/party-drink/v226.html) 已返回 200，`main` 与 `origin/main` 同为 `ded9002`。
- 新建下一版入口，同步根目录 `index.html`、`stage209.html`、`v221.html`、`v221b.html`、`v222.html` 至 `v226.html`。更新标题、JS/CSS 路径与 `?v=`、`sw.js?v=` 注册。
- `stage226/room.js` 同步 load、previewVersion、邀请链接和 partyFrame 的 `v226.html?v=226#table`。
- `stage226/vfx.js` 更新水印和图集参数，`stage226/gifts.js` 更新 WebP 参数。保留复用目录名，勿全局替换数字。
- `sw.js` 同步 CACHE_NAME、ASSETS 全清单（含动态脚本、素材及带参和无参入口）、离线导航回退。
- 提交后 `git push origin main`，等 GitHub Pages 完成部署。核对线上文件内容、iframe、水印及 SW 控制器，再测 390×844 和桌面。

## 2. 龙门锄大地锁定边界
- 用户已验收 v226。`stage225/longmen.js` 管出牌、炸数、burst 和中文 speak 动态报牌，`stage226/vfx.js` 管桌心分档出炸。
- 保留 `hub.css`、`stage211/motion.css`、`stage223/effects.css` 的龙门布局、动画及木框裁剪。
- `hub.js` 的 lmGift 单独分发后返回。所有礼物含炸弹只做互动，禁止改牌局、炸数，禁止触发牌型大字和出炸语音。
- 保留 2×4 弹窗、角标、命中文字及音效。回归参考 `tests/room226.cjs`、`tests/impact226.cjs`。

## 3. 可复用资产
- `stage225/assets/` 下每款为 `名称.webp` 和 `名称-hit.webp`，256×256 透明图。以下为图标/命中大小（字节）。
- tomato 29330/37312，beer 31670/46232，bomb 27638/41310，rose 26780/40044。
- cow 27852/25954，sheep 32004/60004，fish 26750/31008，poop 18380/29804。
- 金手点赞已移除。啤酒和玫瑰共用 `glint.webp` 6068 B，17 张共 538140 B。
- `stage223/impact.webp` 328610 B，Explosion_1、Explosion_2 各取第 5–10 帧，3 列×4 行，每格 384×384。
- 白金描边字用 `stage225/gifts.css`（2524 B）.giftWords225 及 :after，牌型字见 `stage226/vfx.js` 的 strokeText。
- `stage226/gifts.js`（11454 B）负责预解码及 hitSound，Web Audio 实时合成，无独立音频文件。
- iOS 解锁见 `stage226/room.js` 的 prime 点击创建/恢复 lmRoomAudio，`stage225/longmen.js` 的 unlock 在手势中复用父页上下文。

## 4. 下一轮只优化鱼虾蟹
- `hub.js` 注册 yuxiexie，`poker97.js` 分发至 `bank110.js` 的 makeBank105。鱼虾蟹与买大、三公共用模块。`fish99.js` 是广西水鱼。
- 必保留原图及索引：鸡 `fishdice/face0.jpg`、鱼 `fishdice/face1.jpg`、蟹 `fishdice/face2.jpg`。
- 虾 `fishdice/face3.jpg`、铜钱 `fishdice/face4.jpg`、葫芦 `fishdice/face5.jpg`。
- 开局生成三骰，闲家锁图案，庄家摇盅、开盅并结算。待改木桶式骰盅、平面骰子，查 `bank110.js` 的 die/table 及 `hub.css` 的 .diceTable105、.diceCupReal105、.bankDice105。
- 复现竖屏截断和聊天栏遮挡，查 `hub.js`、`hub.css` 的 #chatDock128，限定鱼虾蟹样式作用域。
- “本局累计”由 finishFish 每局清零后逐家汇总到 p.drinks。命中几颗庄家记几口，未中闲家记 1 口。待确认是否跨局累计及何时重置。

## 5. 已知未收尾事项
- EMQX 公共中转偶发入房重试。右上角 .lmVersionStamp 暂留，全部游戏改完后统一移除。
