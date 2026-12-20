# Knowledge Explainer Studio — Agent 工程总控规范

本工作流目录（`knowledge-explainer-studio/`）用于制作 `1920×1080 @ 60fps` 高质感知识讲解短视频（默认采用「手账剪纸定格风」Paper Collage Theme，复刻 `reference_videos/` 风格）。适用于 **Codex**、**DeepSeek-Harness**、**Claude Code** 等 Coding Agent。

## 执行入口
制作或修改任意一期视频前，**必须先完整阅读** `skills/knowledge-video/SKILL.md`。

## 铁律（Hard Rules）
1. **音频时间轴唯一真源**：绝对禁止凭空猜秒数！必须先通过 `scripts/tts_minimax.py` 生成真实配音和 `projects/<slug>/timeline.json`，所有动画入场、切换、进度全部绑定到 `timeline.json` 的真实 `startFrame` / `endFrame`。
2. **复用视觉母版库**：禁止从零手写背景纸张纹理、手撕卡片 CSS、底部字幕条和顶部章节条。所有手账风画面必须调用 `studio/src/themes/paper-collage/` 中的现成组件（`PaperTimelineStage`, `TornPaperCard`, `MascotRobot`, `FolderProp`, `RibbonBanner`, `StepPillRow`, `FlowCardsRow`, `CapacityTank`, `ColoredCardsRow`）。
3. **绝对禁止 CSS transition / 定时器**：在 Remotion 组件里只能用 `useCurrentFrame()` + `spring()` / `interpolate()` 驱动动画，保证 60fps 逐帧渲染确定性。
4. **严格安全区（防遮挡）**：
   - 顶部章节导航区：`y: 0 ~ 105px`（主舞台元素不得侵入）
   - 主舞台安全区：`x: 80 ~ 1840px`，`y: 120 ~ 720px`（主卡片与横幅保持在此区内，彼此留足间距）
   - `MascotRobot` 默认落地坐标为 `y: 785 ~ 795`（底座恰好贴合棕色大地地平线，不悬空也不撞主卡片）
   - 底部大地与字幕区：`y: 850 ~ 1080px`（`TornSubtitleBar` 位于底部居中）
5. **去 AI 味口播规范**：
   - 每条字幕 `text` 控制在 **8~18 个汉字**，严禁折行；严禁学术书面长句，必须口语短句、具体例子贯穿。
   - 英文技术术语/缩写若易读错，在 `projects/<slug>/pronunciations.json` 中显式配置读音规则（字幕保留原文，仅替换送入 TTS 的 `spokenText`）。
6. **先抽帧质检再渲染成片**：渲染完整 MP4 前，必须运行 `cd studio && npm run typecheck` 和 `node scripts/qa_frames.mjs`，查看 `preview/qa/*.png` 确认无重叠、无裁剪、无乱码后再执行 `remotion render` 与 `scripts/verify_export.py`。
7. **凭证安全**：`MINIMAX_API_KEY` 只从根目录 `.env` 或环境变量读取，绝不硬编码进任何代码、JSON 或日志。
