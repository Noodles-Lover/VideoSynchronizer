# VideoSynchronizer 开发文档

这是一个基于 Vue 3 和 Vite 开发的网页工具，旨在让使用者能够同步观看两个视频（如动漫与反应视频）。本文件旨在介绍项目的结构、各文件的职责以及核心逻辑。

## 目录结构

```text
VideoSynchronizer/
├── .github/workflows/      # GitHub Actions 自动部署配置
├── public/                 # 静态资源
├── src/
│   ├── assets/             # SVG 图标资源
│   ├── components/         # Vue 组件
│   │   ├── SettingsPanel.vue # 全局设置面板
│   │   ├── VideoPane.vue     # 视频窗口容器
│   │   └── SideToolbar.vue   # 视频窗侧边快捷工具栏
│   ├── utils/              # 逻辑与工具函数
│   │   ├── store.js            # 全局状态管理 (Reactive Store)
│   │   ├── VideoPlayer.js      # 视频播放器 OOP 逻辑
│   │   ├── videoPlayers/       # 视频播放器子类实现
│   │   │   ├── BaseVideoPlayer.js    # 视频播放器基类
│   │   │   ├── YouTubeVideo.js       # YouTube 视频播放器
│   │   │   ├── BilibiliVideo.js      # B站视频播放器
│   │   │   ├── LocalVideo.js         # 本地视频播放器
│   │   │   └── DirectLinkVideo.js    # 直链视频播放器
│   │   ├── eventBus.js         # 全局事件总线
│   │   ├── useYouTube.js       # YouTube 解析与 Embed 构建工具
│   │   ├── useBilibili.js      # B站解析与 Embed 构建工具
│   │   └── useWindowManagement.js # 窗口拖拽、缩放管理逻辑
│   ├── App.vue             # 根组件
│   └── main.js             # 入口文件
├── index.html
├── package.json
└── vite.config.js
```

### 核心文件说明

- **src/utils/VideoPlayer.js**
  - 视频播放器的工厂函数、统一导出与来源更新逻辑。
  - `createPlayer`: 工厂函数，根据输入自动识别类型（YouTube、Bilibili、直链、本地）并创建对应实例。
  - `updatePlayerSource`: 依据新来源更新播放器；同类型复用实例并保留开始时间，类型变化时重建。
  - `getNextEpisodeUrl`: 递增 B站分集 `p`；YouTube 分支只改 `index` 参数，嵌入播放器的视频 ID 不变，不产生切换效果。
  - 导出所有播放器类：`VideoPlayer`, `YouTubeVideo`, `BilibiliVideo`, `LocalVideo`, `DirectLinkVideo`。

- **src/utils/videoPlayers/BaseVideoPlayer.js**
  - 视频播放器抽象基类，定义了 `displayText`, `rawUrl`, `embedUrl`, `startTime`, `type` 等属性。
  - 提供默认的 `load()`, `play()`, `seekAndPlay()` 方法实现。

- **src/utils/videoPlayers/YouTubeVideo.js**
  - 继承自 `VideoPlayer`，实现 YouTube 特有的加载（ID 提取、时间戳处理）和播放逻辑。

- **src/utils/videoPlayers/BilibiliVideo.js**
  - 继承自 `VideoPlayer`，实现 B 站视频特有的加载（BV 号提取、时间戳处理）和播放逻辑。
  - 支持极简界面模式，可切换播放器样式。

- **src/utils/videoPlayers/LocalVideo.js**
  - 继承自 `VideoPlayer`，专门处理本地文件（Blob URL）的加载与播放。

- **src/utils/videoPlayers/DirectLinkVideo.js**
  - 继承自 `VideoPlayer`，处理网络视频直链（如 .mp4）的加载与播放。

- **src/utils/store.js**
  - 使用 Vue 3 `reactive` 管理全局状态。
  - 存储 `viewer` (视听方) 和 `anime` (动漫方) 的 `VideoPlayer` 实例。
  - 存储 UI 配置：`forcedTop` (强制置顶), `fullScreen` (全屏状态), `settingsPosition` (面板位置), `settingsOpacity` (                                                                  ), `viewerOpacity/animeOpacity` (视频窗独立透明度), `bilibiliMinimalMode` / `youTubeMinimalMode` (极简模式开关), 前进时间。
  - `setPlayerSource` / `setPlayerFile` 是所有 UI 入口写入视频来源的统一通道。
  - watch 负责全屏置顶联动，以及播放器实例替换后重新应用极简模式。

- **src/components/SettingsPanel.vue**
  - 全局设置面板，负责视频 URL 输入、本地文件上传、同步播放控制等。
  - 通过 `eventBus` 发送 `sync-forward` 信号（带时间偏移）。

- **src/components/VideoPane.vue**
  - 视频展示窗口，负责渲染 `iframe` (YouTube、Bilibili) 或 `video` (本地/直链) 标签。
  - 监听 `eventBus` 的 `sync-forward` 事件执行播放。
  - **交互限制**：仅限顶部 `drag-handle` 区域触发窗口拖拽。
  - 集成了 `SideToolbar` 快捷工具。

- **src/components/SideToolbar.vue**
  - 视频窗右侧的快捷工具栏，具备 4 秒自动隐藏逻辑。
  - **功能**：独立置顶、全屏切换、不透明度滑块、快速设置弹窗（齿轮按钮）。
  - **视觉**：固定 0.85 不透明度，毛玻璃效果。

- **src/utils/eventBus.js**
  - 基于 Vue `reactive` 的简易事件总线，用于跨组件触发「同时播放」。

- **src/utils/useYouTube.js**: YouTube URL 解析、时间戳处理、嵌入链接构建，以及播放列表地址处理。

- **src/utils/useBilibili.js**: B站 URL 解析、时间戳处理、嵌入链接构建，支持完整分享文本、分集参数和极简模式，以及下一集地址生成。

- **src/utils/useWindowManagement.js**: 封装多窗口的拖拽、缩放、置顶等布局逻辑。

### 数据流向

1. **视频加载**：`SettingsPanel` 或 `SideToolbar` → `store.setPlayerSource` / `setPlayerFile` → `updatePlayerSource` 识别类型并更新实例 → `store` 变更驱动 `VideoPane` 渲染。两个入口共用同一条路径，不存在各自维护的实例状态。
2. **同步播放**：`SettingsPanel` → `eventBus.emit('sync-forward', offset)` → `VideoPane` 接收并调用 `player.seekAndPlay()`。
3. **窗口交互**：`App.vue` 监听鼠标/触摸事件 → `useWindowManagement` 更新 `windows` 坐标与层级 → `VideoPane` 响应渲染。仅顶部 `drag-handle` 区域触发拖拽，右下角区域触发缩放。
4. **配置分享**：导出链接把两个视频地址、开始时间和前进设置编码为 URL 参数（`v_url`、`v_t`、`a_url`、`a_t`、`f_m`、`f_s`）；启动时 `App.vue` 解析参数并用 `createPlayer` 恢复。本地文件不参与导出。
5. **下一集**：`getNextEpisodeUrl` 递增分集号并重建播放器实例，目前仅 B站分集有效。

### 路径别名

项目已配置 `@/` 作为 `src/` 目录的别名。

### 技术栈

- **Vue 3 (Composition API)**: 响应式核心。
- **Vite**: 构建工具，配置了路径别名。
- **HTML5 Video & Iframe API**: 视频播放核心。
- **OOP (面向对象编程)**: 封装视频处理逻辑。

## 开发建议
1. **逻辑分离**: 业务逻辑留在 `utils/`，组件仅负责 UI 与交互。
2. **状态共享**: 跨组件状态（如透明度、全屏）统一放入 `store.js`。
3. **多端适配**: 窗口拖拽与缩放已兼容触屏事件（`touchstart`, `touchmove`）。
