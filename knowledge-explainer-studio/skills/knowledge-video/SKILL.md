---
name: knowledge-video
description: 端到端制作 1080p60「手账剪纸定格风」知识讲解视频（Codex / DeepSeek-Harness / Claude Code 通用 SOP），覆盖选题拆解、去AI味口播脚本、MiniMax 海螺真人感配音、时间轴锁定、Remotion 组件化动画、抽帧质检与成片验收。
---

# Knowledge Video Skill — 6 步标准生产流水线

## 目录约定
每期视频独立存放在 `projects/<slug>/`（如 `projects/what-is-mcp/`）：
- `brief.md`：选题卡、视觉隐喻、事实核查与出处
- `script.json`：分章分句口播脚本与镜头规划
- `pronunciations.json`：英文/多音字读音纠偏词典
- `timeline.json`：由 TTS 脚本生成的唯一时间轴真源（同步复制到 `studio/src/projects/<slug>/timeline.json`）
- `build/narration.wav`：最终配音成品（同步复制到 `studio/public/projects/<slug>/narration.wav`）
- `preview/qa/*.png`：抽帧质检图
- `output/<slug>.mp4`：1080p60 正式成片

---

## Step 1：选题拆解与事实核查（输出 `brief.md`）
1. 明确 **1 个核心问题**（如“什么是 MCP？”）和 **1 个直观实物隐喻**（如“USB-C 统一接口”）。
2. 设计 **4~6 个顶部章节标签**（每个标签 2~5 字，例如：`开场`、`痛点`、`是什么`、`怎么工作`、`总结`）。
3. 列出所有关键技术事实和出处（填写到 `sourceNote`，无出处不编造数据）。

---

## Step 2：编写去 AI 味口播脚本（输出 `script.json` + `pronunciations.json`）
`script.json` 结构示例：
```json
{
  "slug": "what-is-mcp",
  "title": "60秒讲透什么是 MCP",
  "theme": "paper-collage",
  "fps": 60,
  "width": 1920,
  "height": 1080,
  "leadInSec": 0.35,
  "tailOutSec": 1.2,
  "sourceNote": "参考：modelcontextprotocol.io 官方规范",
  "chapters": [
    {"id": "ch1", "label": "痛点", "paperTone": 0},
    {"id": "ch2", "label": "是什么", "paperTone": 1}
  ],
  "lines": [
    {
      "id": "L01",
      "chapterId": "ch1",
      "text": "想让 AI 助手连数据库、发邮件",
      "pauseAfterMs": 320,
      "sceneKey": "pain_intro",
      "mascotMood": "thinking"
    }
  ]
}
```
写稿硬约束：
- 每条 `text` 控制在 **8~18 个汉字**（最多 20 字），保证底部手撕纸条单行清晰展示。
- 60 秒精炼版总字数控制在 **200~260 字**（约 14~20 句）。
- 句间 `pauseAfterMs` 默认 `320~380`，跨章切换默认 `1050~1300`。
- 若遇到容易读怪的英文缩写，在 `pronunciations.json` 里写替换规则，例如 `{"rules": [{"match": "RAG", "replace": "R A G"}]}`。

---

## Step 3：MiniMax 真人感配音与时间轴锁定
1. 先跑试听样片（可选，确认音色与语速自然无机械感）：
   ```bash
   python3 scripts/tts_minimax.py --project projects/<slug> --sample 2
   ```
2. 确认无误后生成完整配音并锁定 `timeline.json`：
   ```bash
   python3 scripts/tts_minimax.py --project projects/<slug>
   ```
   脚本会自动按句缓存、去除多余死静音、插入精准句间/章间呼吸停顿、施加广播级人声 EQ+压缩+响度均衡（`-14 LUFS`），输出 `timeline.json` 与 `build/chapters_bilibili.txt`。

---

## Step 4：基于 `timeline.json` 组装 Remotion 场景
1. 在 `studio/src/projects/<slug>/Video.tsx` 创建主组件，外层包裹 `<PaperTimelineStage manifest={timeline} renderScene={...} />`。
2. 在 `studio/src/projects/registry.ts` 中注册该 Composition（ID 使用 PascalCase，如 `WhatIsMcp`）。
3. **动画设计原则**（参考 `reference_videos/`）：
   - **没念到不露面**：每个视觉元素（卡片、箭头、勾选、高亮）的 `enterFrame` 严格对齐到念到该概念的那一句 `line.startFrame`。
   - **最长静止 ≤ 3 秒**：画面内始终有递进展开、角色位置平滑过渡（`interpolate` 驱动 `MascotRobot` 的 `x` 坐标）或状态切换。
   - **克制留白**：同屏主卡片不超过 5 张，核心文字 ≥ 26px，避免把整句旁白抄进卡片里——卡片只放关键词、图标、流程与隐喻！
4. 运行类型检查：
   ```bash
   cd studio && npm run typecheck
   ```

---

## Step 5：抽帧视觉质检（QA Gate）
运行抽帧脚本，为每一章抽取起始/中点/末尾关键帧：
```bash
node scripts/qa_frames.mjs --project projects/<slug> --composition <CompositionId>
```
逐张检查 `projects/<slug>/preview/qa/*.png`：
- 顶部章节条、主舞台卡片、角落 AI 小人、底部字幕纸条四者完全无遮挡。
- 无文字溢出卡片、无生硬空白页、每章视觉焦点明确。
发现任何构图问题立即修改 `Video.tsx` 并重抽验证。

---

## Step 6：渲染 1080p60 正式成片与验收
1. 渲染视频流并用原生 `narration.wav` 无损重封装音轨（确保样本级音画同步 `corr = 1.0`）：
   ```bash
   cd studio && npx remotion render src/index.ts <CompositionId> ../projects/<slug>/output/<slug>.render.mp4
   cd .. && ffmpeg -v error -y -i projects/<slug>/output/<slug>.render.mp4 -i projects/<slug>/build/narration.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 -ac 2 -movflags +faststart projects/<slug>/output/<slug>.mp4 && rm -f projects/<slug>/output/<slug>.render.mp4
   ```
2. 自动化成片验收（校验 1080p、60fps、零解码错误、音画波形相关性 > 0.90）：
   ```bash
   python3 scripts/verify_export.py --project projects/<slug> --video projects/<slug>/output/<slug>.mp4
   ```
3. 汇报产出路径、`build/chapters_bilibili.txt` 时间戳列表与验收 JSON。
