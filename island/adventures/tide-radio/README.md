# 晚风潮汐电台 · Aki_L 的岛屿支线

一段独立的夜航冒险，而不是另一个住户房间。玩家要先在三处真实场景调谐信号，再通过会随潮位变化的双向航线找到两个中继，修复浮灯。完成后，拾潮湾获得一个真实可见的小浮灯，航海图的电台入口也会显示新的状态。

- 入口：公共航海图底部、客厅的电台来信。
- 信号：花房、海湾、阁楼。对照示波器的虚线和实线，调整密度、幅度与相位。无需声音。
- 航行：退潮与涨潮交替；可以随时等潮、暂停回家，两个中继均到访后才可抵达浮灯。航程位置、潮位、已收录信号与留言都保存在现有主存档的 `tideRadio` 对象下。旧 v1 存档没有这个对象时自动得到空白冒险，不破坏原来记录。
- 本地留言不会发往模型、服务器或别的岛主。原有客厅夜谈与退潮礁玩法不依赖此分支，也未被替换。

## 文件

- `radio.js`：状态机、交互与响应式海图。公共世界只通过入口、热点、装饰与 v1 存档四个接口接入。
- `radio.css`：作用域限定的电台界面和浮灯动画。
- `station.webp`：新生成的原创像素游戏场景，经缩放、WebP 编码。
- `lantern.svg`：手绘矢量浮灯（启用减少动态效果时静止）。
- `../../../workshop/check-tide-radio.cjs`：无依赖的状态机、旧存档、全部可达航行状态检查。

运行 `node workshop/check-tide-radio.cjs`，并通过原来的根目录 `index.html` 离线进入游玩。不要把浏览器截图、测试存档或临时制作文件放入真实存档。

## 场景创作手稿

内置 ImageGen 原创生成，提示词：

> Use case: illustration-story. Asset type: landscape-formatted game scene artwork for 回声屿, a cozy offline pixel-art seaside adventure. Create an original polished, richly detailed pixel-art game environment (not UI) of a tiny late-night tide radio station perched on a rocky blue-green islet, seen from the opposite shore at twilight. The small stone-and-wood station has warm amber-lit windows, an old bronze aerial, and a prominent gently glowing glass lantern on the pier. A little wooden boat on dark iridescent navy and turquoise tidewater, pale lavender moon and distant island silhouettes, wild white flowers and grasses framing bottom corners, thin clouds, reflections of gold and violet on the water. Magical quiet, cozy fantastical adventure, highly detailed authored pixel art akin to a beautiful 2D adventure game background, carefully controlled pixel clusters, jewel-tone cobalt/purple with warm salmon/gold accents. Wide 16:9 or wider landscape, focal station on right-of-center and an open moonlit horizon in left half, generous sky and unobstructed composition, no people, no logos, absolutely no text, no letters, no UI, no watermark. Create a brand new scene, not a reproduction of any existing artwork.
